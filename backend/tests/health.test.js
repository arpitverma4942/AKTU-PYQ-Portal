import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';

test('health aur 404', async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}`;
  const ok = await fetch(`${base}/api/health`);
  assert.equal(ok.status, 200);
  const missing = await fetch(`${base}/api/nahi-hai`);
  assert.equal(missing.status, 404);
  server.close();
});
