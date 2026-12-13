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
