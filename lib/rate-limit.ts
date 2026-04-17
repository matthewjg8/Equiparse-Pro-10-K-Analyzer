const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS = 20;

const store = new Map<string, number[]>();

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const windowStart = now - WINDOW_MS;

  const timestamps = (store.get(ip) ?? []).filter(t => t > windowStart);
  const remaining = Math.max(0, MAX_REQUESTS - timestamps.length);
  const resetAt = timestamps.length > 0 ? timestamps[0] + WINDOW_MS : now + WINDOW_MS;

  if (timestamps.length >= MAX_REQUESTS) {
    store.set(ip, timestamps);
    return { allowed: false, remaining: 0, resetAt };
  }

  timestamps.push(now);
  store.set(ip, timestamps);

  // Prune IPs that haven't made requests in over an hour to prevent unbounded growth
  if (store.size > 10_000) {
    for (const [key, val] of store) {
      if (val.every(t => t <= windowStart)) store.delete(key);
    }
  }

  return { allowed: true, remaining: remaining - 1, resetAt };
}
