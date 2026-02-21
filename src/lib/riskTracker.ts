/**
 * riskTracker.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Tracks unsafe scan counts per user per day in localStorage.
 * Used to detect when a child is encountering too many dangerous links
 * and alert their parent.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const RISK_KEY = "pulseguard_risk_tracker";
const PARENT_ALERT_THRESHOLD = 15;      // Alert parent after this many unsafe scans/day

interface DayRecord {
  date: string;           // ISO date string "YYYY-MM-DD"
  unsafeCount: number;
  parentAlerted: boolean;
}

type RiskStore = Record<string, DayRecord>; // key = userId

function today(): string {
  return new Date().toISOString().split("T")[0];
}

function loadStore(): RiskStore {
  try {
    return JSON.parse(localStorage.getItem(RISK_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveStore(store: RiskStore): void {
  localStorage.setItem(RISK_KEY, JSON.stringify(store));
}

function getUserRecord(userId: string): DayRecord {
  const store = loadStore();
  const record = store[userId];
  const todayStr = today();

  // Reset if it's a new day
  if (!record || record.date !== todayStr) {
    return { date: todayStr, unsafeCount: 0, parentAlerted: false };
  }
  return record;
}

/**
 * Record an unsafe scan for a user. Returns the new daily count.
 */
export function recordUnsafeScan(userId: string): number {
  const store = loadStore();
  const record = getUserRecord(userId);
  record.unsafeCount += 1;
  store[userId] = record;
  saveStore(store);
  return record.unsafeCount;
}

/**
 * Get today's unsafe scan count for a user.
 */
export function getUnsafeCount(userId: string): number {
  return getUserRecord(userId).unsafeCount;
}

/**
 * Returns true if the user has exceeded the threshold and the parent
 * has not been alerted yet for today.
 */
export function shouldAlertParent(
  userId: string,
  threshold: number = PARENT_ALERT_THRESHOLD
): boolean {
  const record = getUserRecord(userId);
  return record.unsafeCount >= threshold && !record.parentAlerted;
}

/**
 * Mark that the parent has been alerted so we don't show the alert repeatedly.
 */
export function markParentAlerted(userId: string): void {
  const store = loadStore();
  const record = getUserRecord(userId);
  record.parentAlerted = true;
  store[userId] = record;
  saveStore(store);
}

/**
 * Get risk summary for all users (used by parent dashboard).
 * Returns userId → { unsafeCount, alertRequired }
 */
export function getFamilyRiskSummary(
  childIds: string[],
  threshold: number = PARENT_ALERT_THRESHOLD
): Record<string, { unsafeCount: number; alertRequired: boolean }> {
  const result: Record<string, { unsafeCount: number; alertRequired: boolean }> = {};
  for (const id of childIds) {
    const count = getUnsafeCount(id);
    result[id] = {
      unsafeCount: count,
      alertRequired: count >= threshold,
    };
  }
  return result;
}
