import dns from 'node:dns';
try { dns.setServers(['8.8.8.8', '1.1.1.1', ...dns.getServers()]); } catch {}

import { csrf } from './helpers.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { isPdf } from '../services/storage.js';

test('bina login ke admin actions band hain', async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  for (const [method, path] of [['POST', 'courses'], ['POST', 'pyq'], ['DELETE', 'pyq/abc']]) {
    assert.equal((await fetch(`${base}/${path}`, { method, headers: await csrf(server) })).status, 401);
  }
  server.close();
});

test('nakli PDF reject hoti hai', () => {
  assert.equal(isPdf({ mimetype: 'application/pdf', buffer: Buffer.from('hello') }), false);
  assert.equal(isPdf({ mimetype: 'application/pdf', buffer: Buffer.from('%PDF-1.7') }), true);
});
