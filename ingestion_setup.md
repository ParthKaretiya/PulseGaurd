# Firestore Domain Ingestion — Setup Guide

Project: **pulsegaurd01**

---

## 📁 Folder Structure

```
safe-harbor-home/
├── uploadDomains.js        ← ingestion script (this is what you run)
├── serviceAccountKey.json  ← ⚠️ ADD TO .gitignore — DO NOT COMMIT
├── top-1m.csv              ← source CSV (rank,domain)
├── package.json
└── ...
```

---

## 1️⃣ Generate serviceAccountKey.json

1. Open [Firebase Console](https://console.firebase.google.com/)
2. Select project **pulsegaurd01**
3. Click the ⚙️ gear icon → **Project Settings**
4. Go to the **Service Accounts** tab
5. Click **Generate new private key** → **Generate Key**
6. Save the downloaded `.json` as `serviceAccountKey.json` in the project root
7. **Never commit this file** — add it to `.gitignore` immediately (see below)

---

## 2️⃣ Protect the Key — .gitignore

Open `.gitignore` and add:

```
serviceAccountKey.json
```

---

## 3️⃣ Install Dependencies

```bash
cd "C:\Users\harsh\OneDrive\Desktop\NEw P\safe-harbor-home"
npm install firebase-admin
```

`package.json` dependencies needed:

```json
{
  "dependencies": {
    "firebase-admin": "^12.0.0"
  }
}
```

> No other packages required — `fs` and `readline` are built into Node.js.

---

## 4️⃣ Run the Script

```bash
node uploadDomains.js
```

Expected output:

```
═══════════════════════════════════════════════════════════
  Firestore Domain Ingestion — pulsegaurd01
  Collection : trusted_domains
  CSV file   : /path/to/top-1m.csv
═══════════════════════════════════════════════════════════

  📊  Processed: 1,000 lines  |  Written: 998  |  Skipped: 2  |  Elapsed: 1.3s
  ✅  Batch #1 committed (500 writes).  [Total written: 500]
  ✅  Batch #2 committed (500 writes).  [Total written: 1000]
  ...
  ✅  Ingestion complete!
  📋  Lines processed : 1,000,000
  📝  Domains written  : 999,950
  🗑️   Lines skipped   : 50
  📦  Batches committed: 2000
  ⏱️   Total time       : 420.00 seconds
```

---

## 5️⃣ Firestore Document Structure

**Collection:** `trusted_domains`
**Document ID:** The domain name itself (e.g., `google.com`)

```json
{
  "domain": "google.com",
  "createdAt": <Firestore Server Timestamp>
}
```

Using the domain as the document ID **automatically prevents duplicates** — a
second write with the same domain simply overwrites the existing doc.

---

## 📖 Technical Explanations

### Why Streaming?

`fs.createReadStream + readline` reads the file **one line at a time**.
A 1-million-row CSV file is ~22 MB on disk. Loading it all with `readFileSync`
would spike RAM to 200–500 MB on parse. Streaming keeps RAM near **constant**
regardless of file size.

### How Batching Works

Firestore's `batch.set()` queues writes locally. `batch.commit()` sends them
all in a **single network round-trip**, making it ~500× more efficient than
individual `doc.set()` calls. The hard limit is **500 operations per batch**.
This script auto-commits every 500 lines and commits any remainder at the end.

### Duplicate Prevention

Because the **document ID = domain name**, writing `google.com` twice only ever
produces one document. No extra read query is needed.

---

## ⚡ Performance Considerations

| Factor          | Detail                                                       |
| --------------- | ------------------------------------------------------------ |
| Batch size      | 500 (max allowed) — minimises round-trips                    |
| Parallelism     | Single-stream, sequential commits — safe & predictable       |
| Memory          | O(1) — only current batch in memory at a time                |
| Firestore quota | Spark plan: 20k writes/day. Blaze plan: ~1M/day @ $0.18/100k |
| Estimated time  | ~7–15 min for 1M rows on Blaze plan (network dependent)      |

---

## 🔒 Security Best Practices

- **Never commit `serviceAccountKey.json`** to Git.
- Store it in a secrets manager (AWS Secrets Manager, GCP Secret Manager) in production.
- Restrict the service account's IAM role to `Cloud Datastore User` only.
- Rotate the key periodically.

---

## 📊 Firestore Write Quota

| Plan                  | Free writes/day | Cost beyond free  |
| --------------------- | --------------- | ----------------- |
| Spark (free)          | 20,000          | ❌ not available  |
| Blaze (pay-as-you-go) | 20,000          | $0.18 per 100,000 |

**1,000,000 domains ≈ $1.80 in write costs** on the Blaze plan.

Consider running the script during off-peak hours to avoid quota contention
with your app's regular traffic.
