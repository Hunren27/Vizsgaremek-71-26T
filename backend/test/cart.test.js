import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { pool } from '../src/config/db.js';
import { config } from '../src/config/env.js';

test('cart ownership, stock checks, competing checkouts and order history', async (t) => {
  assert.equal(config.env, 'test');
  assert.equal(config.db.name, 'webshop_test');
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}/api/v1`;
  const emails = [1, 2].map(() => `${randomUUID()}@example.com`);
  const [product] = await pool.execute("INSERT INTO products (name, price, stock) VALUES ('Test', 10000, 3)");
  const productId = product.insertId;
  t.after(async () => {
    server.close();
    try {
      for (const table of ['checkout_details', 'basket_products']) {
        await pool.query(`DELETE line FROM ${table} line JOIN baskets b ON line.basket_id = b.id
          JOIN users u ON u.id = b.user_id WHERE u.email IN (?)`, [emails]);
      }
      await pool.query('DELETE b FROM baskets b JOIN users u ON u.id = b.user_id WHERE u.email IN (?)', [emails]);
      await pool.query('DELETE FROM users WHERE email IN (?)', [emails]);
      await pool.execute('DELETE FROM products WHERE id = ?', [productId]);
    } finally {
      await pool.end();
    }
  });

  async function request(cookie, method, path, body, expected) {
    const res = await fetch(base + path, {
      method, headers: { cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    });
    const json = res.status === 204 ? {} : await res.json();
    if (expected) assert.equal(res.status, expected, `${method} ${path}: ${json.error?.message}`);
    return { status: res.status, data: json.data, cookie: res.headers.get('set-cookie')?.split(';')[0] };
  }
  const get = async (cookie, path = '/cart') => (await request(cookie, 'GET', path, undefined, 200)).data;
  const save = async (cookie, cart, quantity, status = 200) =>
    (await request(cookie, 'PUT', '/cart', {
      version: cart.version, items: quantity ? [{ productId, quantity }] : [],
    }, status)).data;
  const details = {
    fullName: 'Test Customer', email: emails[1], phone: '+36 30 1234567', postalCode: '1111',
    city: 'Budapest', address: 'Test street 1', paymentMethod: 'card', note: 'Door 2',
  };
  await request('', 'GET', '/cart', undefined, 401);
  await request('', 'POST', '/orders', details, 401);
  const [first, second] = await Promise.all(emails.map(async (email) =>
    (await request('', 'POST', '/auth/register', { email, name: 'Test', password: 'Test-pass-123' }, 201)).cookie));

  const empty = await get(first);
  await save(first, empty, 4, 409);
  const one = await save(first, empty, 1);
  assert.equal(one.total, 11490);
  await save(first, empty, 2, 409);
  const cleared = await save(first, one, 0);
  assert.equal(cleared.items.length, 0);
  const two = await save(first, cleared, 2);
  assert.equal(two.total, 20000);
  assert.equal((await get(first)).version, two.version);
  const other = await save(second, await get(second), 2);
  await request(second, 'POST', '/orders', { ...details, version: two.version }, 409);
  const input = { ...details, version: two.version };
  await request(first, 'POST', '/orders', { ...input, total: 1 }, 400);
  await pool.execute('UPDATE products SET price = 9999 WHERE id = ?', [productId]);
  await request(first, 'POST', '/orders', input, 409);
  await pool.execute('UPDATE products SET price = 10000 WHERE id = ?', [productId]);
  const responses = await Promise.all([1, 2].map(() => request(first, 'POST', '/orders', input)));
  assert.deepEqual(responses.map((r) => r.status).sort(), [201, 409]);
  assert.equal((await get(first)).items.length, 0);
  assert.equal((await get(second, '/orders')).length, 0);
  await request(second, 'POST', '/orders', { ...details, version: other.version }, 409);
  assert.equal((await get(second)).items[0].quantity, 2);
  const last = await save(second, other, 1);
  const cod = await request(second, 'POST', '/orders', { ...details, version: last.version, paymentMethod: 'cod' }, 201);
  assert.equal(cod.data.status, 'PLACED');
  assert.equal(cod.data.finalTotal, 11490);
  await pool.execute('UPDATE products SET price = 1 WHERE id = ?', [productId]);
  const orders = await get(first, '/orders');
  assert.equal(orders.length, 1);
  assert.equal(orders[0].status, 'PAID');
  assert.equal(orders[0].items[0].unitPrice, 10000);
  assert.equal(orders[0].totalAmount, 20000);

  await t.test('only admins can collect cash and fulfill paid orders once', async () => {
    const admin = (await request('', 'POST', '/auth/login', {
      email: 'admin@webshop.local', password: 'Admin123!',
    }, 200)).cookie;
    const path = '/admin/orders';
    const change = (cookie, id, status, expected) =>
      request(cookie, 'PATCH', `${path}/${id}`, { status }, expected);
    const paidId = orders[0].id;
    const codId = cod.data.orderNumber;
    await request('', 'GET', path, undefined, 401);
    await request(first, 'GET', path, undefined, 403);
    await change(first, paidId, 'FULFILLED', 403);
    await change('', paidId, 'FULFILLED', 401);
    const all = await get(admin, path);
    const paidOrder = all.find((order) => order.id === paidId);
    const cashOrder = all.find((order) => order.id === codId);
    assert.notEqual(paidOrder.userId, cashOrder.userId);
    assert.equal(paidOrder.note, details.note);
    assert.equal(cashOrder.paymentMethod, 'cod');
    assert.equal(cashOrder.shippingCost, 1490);
    assert.equal(cashOrder.phone, details.phone);
    assert.ok(all.every((order) => order.status !== 'STARTED'));
    await change(admin, 'WSP-1', 'FULFILLED', 404); // seeded open cart
    await change(admin, paidId, 'STARTED', 400);
    await change(admin, codId, 'FULFILLED', 409);
    await change(admin, codId, 'PAID', 200);
    await change(admin, codId, 'PAID', 409);
    assert.equal((await get(second, '/orders'))[0].status, 'PAID');
    await change(admin, codId, 'FULFILLED', 200);
    const results = await Promise.all([1, 2].map(() => change(admin, paidId, 'FULFILLED')));
    assert.deepEqual(results.map((result) => result.status).sort(), [200, 409]);
    await change(admin, paidId, 'PAID', 409);
    assert.equal((await get(first, '/orders'))[0].status, 'FULFILLED');
    assert.equal((await get(second, '/orders'))[0].status, 'FULFILLED');
    const [[cash]] = await pool.execute('SELECT paid_at FROM baskets WHERE id = ?', [Number(codId.slice(4))]);
    assert.ok(cash.paid_at);
    await request(admin, 'POST', '/auth/logout', {}, 204);
  });

  const [[row]] = await pool.execute('SELECT stock FROM products WHERE id = ?', [productId]);
  assert.equal(row.stock, 0);
});
