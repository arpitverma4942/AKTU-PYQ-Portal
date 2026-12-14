import dns from 'node:dns';
try { dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()]); } catch {}

import { csrf } from './helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { requirePermission } from '../middleware/auth.js';

test('admin APIs bina login band hain', async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api/admin`;
  for (const path of ['profile', 'stats', 'logs', 'users']) assert.equal((await fetch(`${base}/${path}`)).status, 401);
  server.close();
});

test('bina permission ke 403', () => {
  let status;
  const res = { status: (code) => ((status = code), { json() {} }) };
  requirePermission('delete')({ admin: { role: 'admin', permissions: ['upload'] } }, res, () => (status = 200));
  assert.equal(status, 403);
});

test('edit aur replace bina login band hain', async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  for (const [method, path] of [['PUT', 'pyq/abc'], ['PUT', 'pyq/abc/file'], ['PUT', 'courses/abc'], ['GET', 'admin/courses'], ['GET', 'pyq/admin/all']]) {
    assert.equal((await fetch(`${base}/${path}`, { method, headers: await csrf(server) })).status, 401);
  }
  server.close();
});
