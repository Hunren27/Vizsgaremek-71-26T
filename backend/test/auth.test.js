import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { pool } from '../src/config/db.js';
import { config } from '../src/config/env.js';

test('customer and admin session lifecycle', async (t) => {
  assert.equal(config.env, 'test');
  assert.equal(config.db.name, 'webshop_test');
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;
  const email = `${randomUUID()}@example.com`;
  const credentials = { email, password: 'Test-customer-123' };
  const registration = { ...credentials, name: 'Example Customer' };
  t.after(async () => {
    server.close();
    try {
      await pool.execute('DELETE FROM users WHERE email = ?', [email]);
    } finally {
      await pool.end();
    }
  });

  async function request(path, status, body, cookie = '') {
    const res = await fetch(base + path, {
      method: body ? 'POST' : 'GET',
      headers: { 'Content-Type': 'application/json', cookie },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = status === 204 ? null : await res.json();
    assert.equal(res.status, status, `${path}: ${json?.error?.message}`);
    const header = res.headers.get('set-cookie');
    return { data: json?.data, header, cookie: header?.split(';')[0] };
  }

  await request('/auth/register', 400, { ...registration, role: 'ADMIN' });
  await request('/auth/register', 400, { ...registration, password: 'é'.repeat(37) });
  const created = await request('/auth/register', 201, registration);
  assert.match(created.header, /HttpOnly/);
  assert.match(created.header, /SameSite=Strict/);
  assert.deepEqual(created.data.user, {
    id: created.data.user.id, email, name: registration.name, role: 'CUSTOMER',
  });
  await request('/auth/register', 409, { ...registration, email: email.toUpperCase() });
  await request('/auth/login', 401, { ...credentials, password: 'wrong-password' });
  await request('/products', 401, {});
  await request('/products', 403, {}, created.cookie);
  await request('/auth/logout', 204, {}, created.cookie);
  assert.equal((await request('/auth/me', 200, null, created.cookie)).data.user, null);

  const login = await request('/auth/login', 200, { ...credentials, email: email.toUpperCase() });
  assert.notEqual(login.cookie, created.cookie);
  assert.deepEqual((await request('/auth/me', 200, null, login.cookie)).data, created.data);
  await pool.execute('UPDATE auth_sessions SET expires_at = UTC_TIMESTAMP() WHERE user_id = ?',
    [created.data.user.id]);
  await request('/products', 401, {}, login.cookie);

  const admin = await request('/auth/login', 200, { email: 'admin@webshop.local', password: 'Admin123!' });
  assert.equal(admin.data.user.role, 'ADMIN');
  // Only an authorized request reaches product validation.
  await request('/products', 400, {}, admin.cookie);
  await request('/auth/logout', 204, {}, admin.cookie);
  await request('/products', 401, {}, admin.cookie);
});
