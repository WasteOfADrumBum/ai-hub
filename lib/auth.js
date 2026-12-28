// Passcode session: a signed, httpOnly cookie. The signing key comes from
// HUB_SESSION_SECRET (32+ characters) mixed with HUB_PASSCODE, so a stolen
// cookie can't be used to guess the passcode offline, and changing either
// value signs everyone out. Without HUB_SESSION_SECRET the key falls back to
// the passcode alone, so the site keeps working until the secret is set.
import crypto from 'node:crypto';

export const COOKIE = 'hub_session';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function sessionSecretConfigured() {
  return String(process.env.HUB_SESSION_SECRET || '').length >= 32;
}

function key() {
  if (sessionSecretConfigured()) {
    return crypto.createHmac('sha256', process.env.HUB_SESSION_SECRET)
      .update('ai-hub-session:' + process.env.HUB_PASSCODE).digest();
  }
  return crypto.createHash('sha256').update('ai-hub-session:' + process.env.HUB_PASSCODE).digest();
}

function sign(value) {
  return crypto.createHmac('sha256', key()).update(value).digest('base64url');
}

function safeEqual(a, b) {
  const ab = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

export function passcodeConfigured() {
  return Boolean(process.env.HUB_PASSCODE);
}

export function checkPasscode(input) {
  if (!passcodeConfigured()) return false;
  const a = crypto.createHash('sha256').update(String(input || '')).digest();
  const b = crypto.createHash('sha256').update(process.env.HUB_PASSCODE).digest();
  return crypto.timingSafeEqual(a, b);
}

function readCookie(req, name) {
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k !== name) continue;
    try {
      return decodeURIComponent(v.join('='));
    } catch {
      return null; // a malformed cookie counts as signed out
    }
  }
  return null;
}

export function isSignedIn(req) {
  if (!passcodeConfigured()) return false;
  const token = readCookie(req, COOKIE);
  if (!token) return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || !safeEqual(sig, sign(exp))) return false;
  return Number(exp) > Date.now() / 1000;
}

function secureFlag(req) {
  const host = req.headers.host || '';
  return host.startsWith('localhost') || host.startsWith('127.0.0.1') ? '' : '; Secure';
}

export function sessionCookie(req) {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  return `${COOKIE}=${exp}.${sign(exp)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE}${secureFlag(req)}`;
}

export function clearCookie(req) {
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag(req)}`;
}
