import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { csrf } from './helpers.js';

test('CSRF aur nested input', async () => {
  const server = app.listen(0);
  const url = `http://localhost:${server.address().port}/api/contact`;
  assert.equal((await fetch(url, { method: 'POST' })).status, 403);
  const forged = { cookie: 'XSRF-TOKEN=a.b', 'x-xsrf-token': 'a.b' };
  assert.equal((await fetch(url, { method: 'POST', headers: forged })).status, 403);
  const headers = { ...(await csrf(server)), 'content-type': 'application/json' };
  const nested = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ email: { $ne: null } }) });
  assert.equal(nested.status, 400);
  server.close();
});
