import dns from 'node:dns';
try { dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()]); } catch {}

import { csrf } from './helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { strongPassword } from '../validators/student.js';

test('password policy', () => {
  assert.equal(strongPassword('abc12345'), false);
  assert.equal(strongPassword('Abc@12345'), true);
});

test('galat register aur bina login profile reject', async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api/student`;
  const bad = await fetch(`${base}/register`, { method: 'POST', headers: { 'content-type': 'application/json', ...(await csrf(server)) }, body: '{}' });
  assert.equal(bad.status, 400);
  assert.equal((await fetch(`${base}/profile`)).status, 401);
  server.close();
});

test('dashboard routes bina login band hain', async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api/student`;
  for (const path of ['favorites', 'download-history', 'recent']) {
    assert.equal((await fetch(`${base}/${path}`)).status, 401);
  }
  server.close();
});
