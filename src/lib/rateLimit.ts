const ipHits = new Map<string, { count: number; resetAt: number }>();

let dailyLlmCount = 0;
let dailyResetAt = Date.now() + 24 * 60 * 60 * 1000;

export const DAILY_LLM_CALL_CAP = 500; // ~500 gpt-4o-mini calls << $0.50/day
export const INTAKE_MAX_USES_PER_IP = 3;
export const INTAKE_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

export function checkIpRateLimit(
  ip: string,
  limit = 10,
  windowMs = 60 * 60 * 1000 // 1 hour
): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = ipHits.get(ip);

  if (!entry || now > entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + windowMs });
    return { allowed: true };
  }

  if (entry.count >= limit) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true };
}

export function checkDailyLlmCap(): boolean {
  const now = Date.now();
  if (now > dailyResetAt) {
    dailyLlmCount = 0;
    dailyResetAt = now + 24 * 60 * 60 * 1000;
  }
  if (dailyLlmCount >= DAILY_LLM_CALL_CAP) return false;
  dailyLlmCount += 1;
  return true;
}
