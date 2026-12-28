import { checkPasscode, clearCookie, passcodeConfigured, sessionCookie } from '../lib/auth.js';
import { readJson, send } from '../lib/http.js';
import { clientId, recordFailure, recordSuccess, retryAfter } from '../lib/ratelimit.js';

export default async function handler(req, res) {
  if (req.method === 'DELETE') {
    return send(res, 200, { ok: true }, { 'Set-Cookie': clearCookie(req) });
  }
  if (req.method !== 'POST') return send(res, 405, { error: 'method' });
  if (!passcodeConfigured()) return send(res, 503, { error: 'unavailable' });

  const id = clientId(req);
  const wait = retryAfter(id);
  if (wait) return send(res, 429, { error: 'busy' }, { 'Retry-After': String(wait) });

  let body = {};
  try { body = await readJson(req); } catch { /* treated as a wrong passcode */ }
  if (!checkPasscode(body?.passcode)) {
    recordFailure(id);
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return send(res, 401, { error: 'wrong' });
  }
  recordSuccess(id);
  return send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req) });
}
