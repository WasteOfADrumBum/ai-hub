import { test } from 'node:test';
import assert from 'node:assert/strict';
import login from '../api/login.js';
import { COOKIE, isSignedIn } from '../lib/auth.js';

process.env.HUB_PASSCODE = 'test-passcode';

function fakeRes() {
  return { statusCode: 0, headers: {}, body: '', setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = b; } };
}

test('login with a null JSON body is a wrong passcode, not a crash', async () => {
  const res = fakeRes();
  await login({ method: 'POST', headers: {}, body: 'null' }, res);
  assert.equal(res.statusCode, 401);
  assert.deepEqual(JSON.parse(res.body), { error: 'wrong' });
});

test('a malformed session cookie counts as signed out', () => {
  assert.equal(isSignedIn({ headers: { cookie: `${COOKIE}=%E0` } }), false);
  assert.equal(isSignedIn({ headers: { cookie: `other=1; ${COOKIE}=%E0` } }), false);
});

import { clientId, MAX_PER_CLIENT, resetLimits } from '../lib/ratelimit.js';
import { sessionCookie } from '../lib/auth.js';

function req(ip, passcode) {
  return { method: 'POST', headers: { 'x-real-ip': ip }, body: { passcode } };
}

test('wrong passcodes are capped per address, with a Retry-After', async () => {
  resetLimits();
  for (let i = 0; i < MAX_PER_CLIENT; i++) {
    const res = fakeRes();
    await login(req('203.0.113.7', 'nope'), res);
    assert.equal(res.statusCode, 401);
  }
  const locked = fakeRes();
  await login(req('203.0.113.7', 'test-passcode'), locked);
  assert.equal(locked.statusCode, 429);
  assert.deepEqual(JSON.parse(locked.body), { error: 'busy' });
  assert.ok(Number(locked.headers['Retry-After']) > 0);

  const other = fakeRes();
  await login(req('198.51.100.9', 'test-passcode'), other);
  assert.equal(other.statusCode, 200, 'another address is not locked out');
  resetLimits();
});

test('a right passcode clears that address\'s count', async () => {
  resetLimits();
  for (let i = 0; i < MAX_PER_CLIENT - 1; i++) await login(req('203.0.113.8', 'nope'), fakeRes());
  const ok = fakeRes();
  await login(req('203.0.113.8', 'test-passcode'), ok);
  assert.equal(ok.statusCode, 200);
  const next = fakeRes();
  await login(req('203.0.113.8', 'nope'), next);
  assert.equal(next.statusCode, 401);
  resetLimits();
});

test('clientId prefers the platform header and takes the first address', () => {
  assert.equal(clientId({ headers: { 'x-vercel-forwarded-for': '192.0.2.1, 10.0.0.1', 'x-real-ip': '192.0.2.2' } }), '192.0.2.1');
  assert.equal(clientId({ headers: {}, socket: { remoteAddress: '127.0.0.1' } }), '127.0.0.1');
});

test('HUB_SESSION_SECRET changes the cookie key; short secrets are ignored', () => {
  const r = { headers: { host: 'localhost' } };
  const cookie = sessionCookie(r).split(';')[0];
  const signedIn = (c) => isSignedIn({ headers: { cookie: c } });
  assert.equal(signedIn(cookie), true);

  process.env.HUB_SESSION_SECRET = 'too-short';
  assert.equal(signedIn(cookie), true, 'a short secret falls back to the passcode key');

  process.env.HUB_SESSION_SECRET = 'x'.repeat(40);
  assert.equal(signedIn(cookie), false, 'old cookies stop working once the secret is set');
  const fresh = sessionCookie(r).split(';')[0];
  assert.equal(signedIn(fresh), true);
  delete process.env.HUB_SESSION_SECRET;
});

test('login without a passcode configured gives a generic error', async () => {
  const saved = process.env.HUB_PASSCODE;
  delete process.env.HUB_PASSCODE;
  const res = fakeRes();
  await login(req('203.0.113.9', 'x'), res);
  assert.equal(res.statusCode, 503);
  assert.deepEqual(JSON.parse(res.body), { error: 'unavailable' });
  process.env.HUB_PASSCODE = saved;
});
