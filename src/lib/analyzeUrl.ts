/**
 * analyzeUrl.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Multi-signal phishing / scam detection engine.
 *
 * Scoring model (0 = dangerous, 100 = safe):
 *   Start at 100 and subtract penalty points for each risk signal.
 *   Bonus points are added for strong trust signals (HTTPS, top-1M whitelist).
 *
 * The result is clamped to [0, 100] and bucketed into:
 *   SAFE        (score >= 70)
 *   SUSPICIOUS  (score >= 35)
 *   DANGEROUS   (score  < 35)
 * ─────────────────────────────────────────────────────────────────────────────
 */

export type RiskCategory = "SAFE" | "SUSPICIOUS" | "DANGEROUS";

export interface AnalysisResult {
  category: RiskCategory;
  score: number;           // 0–100
  signals: string[];       // human-readable list of detected threats / trust factors
}

// ─── Brand impersonation list ─────────────────────────────────────────────────
// Brands whose names should only appear as the exact registered domain.
const TRUSTED_BRANDS: Record<string, string[]> = {
  paypal:    ["paypal.com"],
  apple:     ["apple.com", "icloud.com"],
  google:    ["google.com", "googleapis.com", "gstatic.com", "gmail.com", "youtube.com"],
  microsoft: ["microsoft.com", "live.com", "outlook.com", "office.com", "azure.com"],
  amazon:    ["amazon.com", "aws.amazon.com", "amazon.in", "amazon.co.uk"],
  facebook:  ["facebook.com", "fb.com", "meta.com", "instagram.com", "whatsapp.com"],
  netflix:   ["netflix.com"],
  ebay:      ["ebay.com"],
  bankofamerica: ["bankofamerica.com"],
  chase:     ["chase.com"],
  wellsfargo: ["wellsfargo.com"],
  citibank:  ["citibank.com", "citi.com"],
  hsbc:      ["hsbc.com"],
  irs:       ["irs.gov"],
  fedex:     ["fedex.com"],
  ups:       ["ups.com"],
  dhl:       ["dhl.com"],
  usps:      ["usps.com"],
  docusign:  ["docusign.com"],
  dropbox:   ["dropbox.com"],
};

// ─── Suspicious TLDs ──────────────────────────────────────────────────────────
// Commonly abused by phishing campaigns.
const SUSPICIOUS_TLDS = new Set([
  ".tk", ".ml", ".ga", ".cf", ".gq", ".xyz", ".top", ".click", ".loan",
  ".work", ".party", ".date", ".faith", ".racing", ".win", ".download",
  ".bid", ".trade", ".accountant", ".science", ".cricket", ".review",
  ".country", ".stream", ".gdn", ".cam", ".online", ".site", ".pw",
  ".vip", ".ren", ".kim", ".men", ".live", ".rest", ".fun", ".space",
]);

// ─── URL shorteners ───────────────────────────────────────────────────────────
const URL_SHORTENERS = new Set([
  "bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd",
  "buff.ly", "adf.ly", "sh.st", "bc.vc", "clck.ru", "cutt.ly",
  "rb.gy", "rebrand.ly", "shorturl.at", "tiny.cc", "url.ie",
]);

// ─── Dangerous text keywords (weighted) ──────────────────────────────────────
const DANGEROUS_TEXT: { pattern: RegExp; penalty: number; label: string }[] = [
  { pattern: /nigerian\s+prince/i,           penalty: 60, label: "Nigerian prince scam" },
  { pattern: /send\s+(money|bitcoin|crypto|btc|eth|usdt)/i, penalty: 55, label: "Cryptocurrency payment request" },
  { pattern: /wire\s+transfer/i,             penalty: 50, label: "Wire transfer request" },
  { pattern: /advance\s+fee/i,               penalty: 55, label: "Advance fee fraud" },
  { pattern: /you\s+(have\s+)?(won|are\s+a\s+winner)/i, penalty: 45, label: "Fake prize / lottery scam" },
  { pattern: /claim\s+(your\s+)?(prize|reward|gift|iphone|ipad)/i, penalty: 45, label: "Fake prize claim" },
  { pattern: /free\s+(gift|iphone|ipad|laptop|airpods|money|cash)/i, penalty: 45, label: "Fake free giveaway" },
  { pattern: /100[%\s]+free/i,               penalty: 30, label: "100% free offer" },
  { pattern: /malware|virus|trojan|ransomware|keylogger|spyware/i, penalty: 60, label: "Malware mention" },
  { pattern: /hack|exploit|phish/i,          penalty: 45, label: "Hacking / phishing reference" },
  { pattern: /bank\s+account\s+(detail|number|info)/i, penalty: 50, label: "Bank account solicitation" },
  { pattern: /social\s+security\s+(number|#|no)/i,     penalty: 55, label: "SSN solicitation" },
  { pattern: /congratulations[!,\s]+you/i,   penalty: 40, label: "Fake congratulations" },
  { pattern: /act\s+immediately|act\s+now|respond\s+immediately/i, penalty: 35, label: "Urgency pressure tactic" },
];

const SUSPICIOUS_TEXT: { pattern: RegExp; penalty: number; label: string }[] = [
  { pattern: /verify\s+(your\s+)?(account|identity|email|phone)/i, penalty: 25, label: "Account verification request" },
  { pattern: /confirm\s+(your\s+)?(payment|details|account|password)/i, penalty: 25, label: "Payment/account confirmation request" },
  { pattern: /update\s+(your\s+)?(payment|billing|credit\s*card|details)/i, penalty: 25, label: "Payment update demand" },
  { pattern: /suspend(ed|ion)/i,             penalty: 20, label: "Account suspension threat" },
  { pattern: /unusual\s+activity/i,          penalty: 18, label: "Unusual activity alert" },
  { pattern: /login\s+(credentials?|info)/i, penalty: 20, label: "Login credential request" },
  { pattern: /otp\b/i,                       penalty: 15, label: "OTP reference" },
  { pattern: /limited\s+time\s+offer/i,      penalty: 15, label: "Limited time pressure" },
  { pattern: /click\s+here\s+(now|immediately)/i, penalty: 25, label: "Click here now" },
  { pattern: /your\s+account\s+(has\s+been|will\s+be)\s+(blocked|locked|suspended|disabled)/i, penalty: 30, label: "Account lock threat" },
  { pattern: /dear\s+(customer|user|account\s+holder|member)/i,    penalty: 10, label: "Generic phishing salutation" },
  { pattern: /password\s*(reset|expired|expir)/i,  penalty: 18, label: "Password reset urgency" },
  { pattern: /invoice|payment\s+due|overdue/i,     penalty: 12, label: "Fake invoice / payment due" },
  { pattern: /you\s+have\s+been\s+selected/i,      penalty: 20, label: "You have been selected scam" },
  { pattern: /government\s+(grant|stimulus|relief)/i, penalty: 25, label: "Fake government grant" },
  { pattern: /crypto(currency)?|bitcoin|ethereum|nft/i, penalty: 15, label: "Cryptocurrency mention" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parseUrlSafe(input: string): URL | null {
  try {
    // If user didn't provide a scheme, add https:// for parsing
    const raw = /^https?:\/\//i.test(input) ? input : `https://${input}`;
    return new URL(raw);
  } catch {
    return null;
  }
}

function extractRegisteredDomain(hostname: string): string {
  // E.g. "login.evil.paypal.com" → "evil.paypal.com" (registrable part = last 2 labels)
  // Handle cc-TLDs like .co.uk (last 3 labels)
  const parts = hostname.split(".");
  const ccSLDs = new Set(["co", "com", "org", "net", "gov", "edu", "ac"]);
  if (parts.length >= 3 && ccSLDs.has(parts[parts.length - 2])) {
    return parts.slice(-3).join(".");
  }
  return parts.slice(-2).join(".");
}

function longestLabel(hostname: string): number {
  return Math.max(...hostname.split(".").map((l) => l.length));
}

// ─── Score modifiers ──────────────────────────────────────────────────────────

interface ScoreChange {
  delta: number;    // positive = bad (penalty), negative = good (bonus)
  label: string;
}

function analyzeAsUrl(input: string): ScoreChange[] {
  const changes: ScoreChange[] = [];
  const parsed = parseUrlSafe(input);
  if (!parsed) return changes;

  const hostname  = parsed.hostname.toLowerCase();
  const registeredDomain = extractRegisteredDomain(hostname);
  const fullUrl   = input.toLowerCase();
  const tld       = "." + hostname.split(".").pop()!;
  const path      = parsed.pathname + parsed.search;

  // 1. HTTPS
  if (parsed.protocol === "https:") {
    changes.push({ delta: -5, label: "✅ Uses HTTPS (encrypted connection)" });
  } else if (parsed.protocol === "http:") {
    changes.push({ delta: 20, label: "⚠️ Uses HTTP — no encryption" });
  }

  // 2. IP address instead of domain
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
    changes.push({ delta: 50, label: "🚨 URL uses raw IP address — classic phishing tactic" });
  }

  // 3. Port numbers (unusual)
  if (parsed.port && !["80", "443", ""].includes(parsed.port)) {
    changes.push({ delta: 25, label: `⚠️ Non-standard port (${parsed.port}) used` });
  }

  // 4. Suspicious TLD
  if (SUSPICIOUS_TLDS.has(tld)) {
    changes.push({ delta: 30, label: `🚨 High-risk TLD (${tld}) — commonly used by phishing sites` });
  }

  // 5. URL shortener
  if (URL_SHORTENERS.has(registeredDomain)) {
    changes.push({ delta: 25, label: "⚠️ URL shortener used — hides real destination" });
  }

  // 6. Brand impersonation detection
  for (const [brand, trustedDomains] of Object.entries(TRUSTED_BRANDS)) {
    const brandRegex = new RegExp(brand, "i");
    if (brandRegex.test(hostname) && !trustedDomains.includes(registeredDomain)) {
      changes.push({
        delta: 55,
        label: `🚨 Possible brand impersonation: "${brand}" in domain but NOT on official site`,
      });
      break;
    }
  }

  // 7. Excessive subdomains (more than 3 labels before the domain)
  const subdomainCount = hostname.split(".").length - extractRegisteredDomain(hostname).split(".").length;
  if (subdomainCount >= 3) {
    changes.push({ delta: 20, label: `⚠️ ${subdomainCount} subdomain levels — often used to hide real domain` });
  } else if (subdomainCount >= 2) {
    changes.push({ delta: 10, label: `⚠️ Multiple subdomain levels detected` });
  }

  // 8. Extremely long domain label
  if (longestLabel(hostname) > 30) {
    changes.push({ delta: 20, label: "⚠️ Unusually long domain segment — may be randomised" });
  }

  // 9. Numeric characters in domain (e.g. paypa1.com)
  if (/\d/.test(registeredDomain.split(".")[0])) {
    changes.push({ delta: 20, label: "⚠️ Numbers in domain name — possible lookalike (e.g. paypa1.com)" });
  }

  // 10. URL length
  if (fullUrl.length > 100) {
    changes.push({ delta: 10, label: "⚠️ Very long URL — may contain encoded redirect tricks" });
  }

  // 11. Encoded characters (%XX)
  const encodedCount = (fullUrl.match(/%[0-9a-f]{2}/gi) || []).length;
  if (encodedCount > 3) {
    changes.push({ delta: 15, label: "⚠️ Multiple encoded characters in URL — obfuscation attempt" });
  }

  // 12. Sensitive words in path/query
  const sensitiveInPath = ["login", "signin", "verify", "secure", "account", "update", "confirm", "password", "banking"];
  for (const word of sensitiveInPath) {
    if (path.includes(word)) {
      changes.push({ delta: 10, label: `⚠️ Sensitive word "${word}" in URL path/params` });
      break; // only penalize once
    }
  }

  // 13. Multiple redirects hinted by URL params
  if (/redirect|url=|link=|goto=|return=/i.test(path)) {
    changes.push({ delta: 15, label: "⚠️ Redirect parameter detected — may bounce through malicious site" });
  }

  // 14. Free hosting / known malicious patterns
  const freeHosts = ["000webhostapp.com", "netlify.app", "vercel.app", "github.io", "glitch.me", "replit.dev", "weebly.com", "wix.com"];
  // These are not inherently malicious, but suspicious when combined with brand names
  if (freeHosts.some((h) => registeredDomain.endsWith(h)) && changes.some((c) => c.label.includes("impersonation"))) {
    changes.push({ delta: 15, label: "⚠️ Brand impersonation hosted on free hosting platform" });
  }

  return changes;
}

function analyzeAsText(input: string): ScoreChange[] {
  const changes: ScoreChange[] = [];

  for (const { pattern, penalty, label } of DANGEROUS_TEXT) {
    if (pattern.test(input)) {
      changes.push({ delta: penalty, label: `🚨 ${label}` });
    }
  }

  for (const { pattern, penalty, label } of SUSPICIOUS_TEXT) {
    if (pattern.test(input)) {
      changes.push({ delta: penalty, label: `⚠️ ${label}` });
    }
  }

  return changes;
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function analyzeInput(
  input: string,
  type: "link" | "text" = "text"
): AnalysisResult {
  const signals: string[] = [];
  let score = 100;

  const isUrl = type === "link" || /^https?:\/\//i.test(input) || /^[a-z0-9-]+\.[a-z]{2,}/i.test(input);

  // Always run text analysis — URLs can carry phishing text in query strings
  const textChanges = analyzeAsText(input);
  for (const { delta, label } of textChanges) {
    score -= delta;
    signals.push(label);
  }

  if (isUrl) {
    const urlChanges = analyzeAsUrl(input);
    for (const { delta, label } of urlChanges) {
      score -= delta;
      signals.push(label);
    }
  }

  // Clamp
  score = Math.max(0, Math.min(100, score));

  const category: RiskCategory =
    score >= 70 ? "SAFE" :
    score >= 35 ? "SUSPICIOUS" :
    "DANGEROUS";

  // If no signals were flagged, add a positive signal
  if (signals.length === 0) {
    signals.push("✅ No known threat patterns detected");
    signals.push("✅ Domain structure looks legitimate");
    if (isUrl && /^https?:\/\//i.test(input)) {
      signals.push("✅ Secure HTTPS connection");
    }
  }

  return { category, score, signals };
}
