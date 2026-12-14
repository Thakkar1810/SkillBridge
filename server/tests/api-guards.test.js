import test from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../src/app.js';

async function withServer(fn) {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('API health & algorithmic public endpoints work without auth', async () => {
  await withServer(async (base) => {
    const health = await fetch(`${base}/api/health`);
    assert.equal(health.status, 200);
    const hJson = await health.json();
    assert.equal(hJson.ok, true);

    const est = await fetch(`${base}/api/price-suggestion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: 'Technology', complexity: 'medium', days: 10 }),
    });
    assert.equal(est.status, 200);
    const estJson = await est.json();
    assert.ok(estJson.min > 0 && estJson.max > estJson.min);

    const trans = await fetch(`${base}/api/need-translator`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Need GST return filing for my shop' }),
    });
    assert.equal(trans.status, 200);
    const transJson = await trans.json();
    assert.equal(transJson.category, 'Business & Finance');
  });
});

test('Protected routes reject unauthenticated calls with 401', async () => {
  await withServer(async (base) => {
    const protectedEndpoints = [
      ['GET', '/api/auth/me'],
      ['GET', '/api/bookings'],
      ['POST', '/api/projects'],
      ['GET', '/api/contracts'],
      ['GET', '/api/cancellations'],
      ['GET', '/api/payments/history'],
      ['GET', '/api/admin/stats'],
      ['GET', '/api/chats'],
      ['GET', '/api/complaints'],
      ['POST', '/api/auth/change-password'],
    ];

    for (const [method, path] of protectedEndpoints) {
      const res = await fetch(`${base}${path}`, { method });
      assert.equal(res.status, 401, `${method} ${path} should return 401`);
    }

    const weakReg = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'test@example.com', password: 'weak' }),
    });
    assert.equal(weakReg.status, 400);

    const badEmail = await fetch(`${base}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Test User', email: 'not-an-email', password: 'Strong@Password1' }),
    });
    assert.equal(badEmail.status, 400);
  });
});
