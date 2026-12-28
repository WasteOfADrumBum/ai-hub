// Wrong-passcode limiter. Vercel functions keep no shared state, so this is
// counted per warm instance: it caps guessing speed from one address and in
// total, but a spread-out attack across many cold instances is not fully
// stopped. A long random HUB_PASSCODE is still the main defense.
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
export const MAX_PER_CLIENT = 5; // wrong tries per address per window
export const MAX_TOTAL = 50; // wrong tries per instance per window, all addresses

const failures = new Map(); // client -> [timestamps]
let total = []; // timestamps of every wrong try on this instance

function prune(list, now) {
  return list.filter((t) => now - t < WINDOW_MS);
}

// Vercel sets x-vercel-forwarded-for and x-real-ip itself; the local dev
// server falls back to the socket address.
export function clientId(req) {
  const h = req.headers || {};
  const raw = h['x-vercel-forwarded-for'] || h['x-real-ip'] || h['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
  return String(raw).split(',')[0].trim() || 'unknown';
}

// Seconds until this client may try again, or 0 if it is not locked.
export function retryAfter(id, now = Date.now()) {
  total = prune(total, now);
  const mine = prune(failures.get(id) || [], now);
  if (mine.length) failures.set(id, mine); else failures.delete(id);
  const waits = [];
  if (mine.length >= MAX_PER_CLIENT) waits.push(mine[0] + WINDOW_MS - now);
  if (total.length >= MAX_TOTAL) waits.push(total[0] + WINDOW_MS - now);
  return waits.length ? Math.max(1, Math.ceil(Math.max(...waits) / 1000)) : 0;
}

export function recordFailure(id, now = Date.now()) {
  const mine = prune(failures.get(id) || [], now);
  mine.push(now);
  failures.set(id, mine);
  total = prune(total, now);
  total.push(now);
  // Keep memory bounded if many addresses try once each.
  if (failures.size > 5000) failures.delete(failures.keys().next().value);
}

export function recordSuccess(id) {
  failures.delete(id);
}

// Tests only.
export function resetLimits() {
  failures.clear();
  total = [];
}
