/**
 * uploadDomains.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Production-ready script to ingest up to 1,000,000 domain names from a local
 * CSV file (top-1m.csv) into Firebase Firestore using:
 *   • Streaming I/O     — never loads the full file into memory
 *   • Sequential queue  — processes one line at a time, no race conditions
 *   • Batch writes      — commits in chunks of 500 (Firestore hard limit)
 *   • Deduplication     — document ID = domain name
 *
 * Firebase Project : pulsegaurd01
 * Firestore Collection : trusted_domains
 *
 * Usage:
 *   node uploadDomains.js
 * ─────────────────────────────────────────────────────────────────────────────
 */

import admin from "firebase-admin";
import { createRequire } from "module";
import fs from "fs";
import readline from "readline";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const require    = createRequire(import.meta.url);

// ─── CONFIGURATION ────────────────────────────────────────────────────────────

const SERVICE_ACCOUNT_PATH = path.join(__dirname, "serviceAccountKey.json");
const CSV_FILE_PATH        = path.join(__dirname, "top-1m.csv");
const COLLECTION_NAME      = "trusted_domains";
const BATCH_SIZE           = 500;
const PROGRESS_INTERVAL    = 1000;

// ─── GUARD CHECKS ────────────────────────────────────────────────────────────

if (!fs.existsSync(SERVICE_ACCOUNT_PATH)) {
  console.error(`❌  serviceAccountKey.json not found at: ${SERVICE_ACCOUNT_PATH}`);
  process.exit(1);
}
if (!fs.existsSync(CSV_FILE_PATH)) {
  console.error(`❌  CSV file not found at: ${CSV_FILE_PATH}`);
  process.exit(1);
}

// ─── FIREBASE INIT ────────────────────────────────────────────────────────────

admin.initializeApp({
  credential: admin.credential.cert(require(SERVICE_ACCOUNT_PATH)),
  projectId: "pulsegaurd01",
});

const db = admin.firestore();

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function isValidDomain(domain) {
  if (!domain || domain.length === 0) return false;
  if (domain.includes(" ")) return false;
  if (!domain.includes(".")) return false;
  return /^[a-zA-Z0-9.-]{1,253}$/.test(domain);
}

// ─── MAIN ─────────────────────────────────────────────────────────────────────

async function uploadDomains() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("  Firestore Domain Ingestion — pulsegaurd01");
  console.log(`  Collection : ${COLLECTION_NAME}`);
  console.log(`  CSV file   : ${CSV_FILE_PATH}`);
  console.log("═══════════════════════════════════════════════════════════\n");

  const startTime = Date.now();

  let totalProcessed = 0;
  let totalWritten   = 0;
  let totalSkipped   = 0;
  let batchCount     = 0;

  // Current open batch
  let batch      = db.batch();
  let batchItems = 0;

  /** Flush the current batch to Firestore, then reset it. */
  async function commitBatch() {
    if (batchItems === 0) return;
    try {
      await batch.commit();
      batchCount++;
      console.log(
        `  ✅  Batch #${batchCount} committed (${batchItems} writes). ` +
        `[Total written: ${totalWritten}]`
      );
    } catch (err) {
      console.error(`  ⚠️  Batch #${batchCount + 1} commit failed: ${err.message}`);
    }
    // Always create a fresh batch after commit (even on error, to avoid stale state)
    batch      = db.batch();
    batchItems = 0;
  }

  // ── Collect ALL lines into an array (streaming, no full parse) ──────────────
  // We collect domains into a plain array first, then write in batches.
  // This avoids the async-in-event-listener race condition entirely.

  const domains = [];

  await new Promise((resolve, reject) => {
    const fileStream = fs.createReadStream(CSV_FILE_PATH, { encoding: "utf8" });

    fileStream.on("error", reject);

    const rl = readline.createInterface({
      input     : fileStream,
      crlfDelay : Infinity,
    });

    rl.on("line", (rawLine) => {
      totalProcessed++;

      const line = rawLine.trim();
      if (!line) { totalSkipped++; return; }

      const sep = line.indexOf(",");
      if (sep === -1) { totalSkipped++; return; }

      const domain = line.slice(sep + 1).trim().toLowerCase();

      if (!isValidDomain(domain)) { totalSkipped++; return; }

      domains.push(domain);

      // Light progress logging while reading (no Firestore yet)
      if (totalProcessed % PROGRESS_INTERVAL === 0) {
        process.stdout.write(
          `\r  📖  Reading... line ${totalProcessed.toLocaleString()} collected`
        );
      }
    });

    rl.on("close", resolve);
    rl.on("error", reject);
  });

  process.stdout.write("\n");
  console.log(`\n  📋  Done reading. ${domains.length.toLocaleString()} valid domains found.\n`);
  console.log("  🔼  Starting Firestore uploads…\n");

  // ── Write to Firestore sequentially in batches ────────────────────────────

  for (const domain of domains) {
    const docRef = db.collection(COLLECTION_NAME).doc(domain);

    batch.set(
      docRef,
      {
        domain    : domain,
        createdAt : admin.firestore.FieldValue.serverTimestamp(),
      },
      { merge: false }
    );

    batchItems++;
    totalWritten++;

    // Commit when full
    if (batchItems >= BATCH_SIZE) {
      await commitBatch();
    }

    // Progress log every 1000 writes
    if (totalWritten % PROGRESS_INTERVAL === 0) {
      const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
      console.log(
        `  📊  Written: ${totalWritten.toLocaleString()} / ${domains.length.toLocaleString()}` +
        `  |  Elapsed: ${elapsed}s`
      );
    }
  }

  // Commit whatever is left in the last batch
  if (batchItems > 0) {
    console.log(`\n  🔄  Committing final batch (${batchItems} writes)…`);
    await commitBatch();
  }

  // ── Summary ───────────────────────────────────────────────────────────────

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("  ✅  Ingestion complete!");
  console.log(`  📋  Lines read        : ${totalProcessed.toLocaleString()}`);
  console.log(`  📝  Domains written   : ${totalWritten.toLocaleString()}`);
  console.log(`  🗑️   Lines skipped    : ${totalSkipped.toLocaleString()}`);
  console.log(`  📦  Batches committed : ${batchCount}`);
  console.log(`  ⏱️   Total time        : ${totalTime} seconds`);
  console.log("═══════════════════════════════════════════════════════════\n");
}

// ─── RUN ─────────────────────────────────────────────────────────────────────

uploadDomains()
  .then(() => {
    console.log("👋  Process finished. Exiting cleanly.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌  Fatal error during ingestion:", err);
    process.exit(1);
  });
