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
    return { status: res.status, data: json.data, code: json.error?.code, cookie: res.headers.get('set-cookie')?.split(';')[0] };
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

  const adminLogin = await request('', 'POST', '/auth/login', {
    email: 'admin@webshop.local', password: 'Admin123!',
  }, 200);
  const admin = adminLogin.cookie;
  const users = '/admin/users';
  const remove = (cookie, id, status) => request(cookie, 'DELETE', `${users}/${id}`, undefined, status);
  await t.test('admins create login accounts and can remove customers with only an open cart', async () => {
    const email = `${randomUUID()}@example.com`;
    emails.push(email);
    const input = { name: 'New Customer', email, password: 'Customer-pass-123' };
    await request('', 'GET', users, undefined, 401);
    await request(first, 'GET', users, undefined, 403);
    await request(first, 'POST', users, input, 403);
    await request(admin, 'POST', users, { ...input, role: 'ADMIN' }, 400);
    await request(admin, 'POST', users, { ...input, password: 'short' }, 400);
    const { data: customer } = await request(admin, 'POST', users, input, 201);
    assert.deepEqual(customer, { id: customer.id, name: input.name, email, role: 'CUSTOMER', orderCount: 0 });
    await request(admin, 'POST', users, { ...input, email: email.toUpperCase() }, 409);
    assert.equal((await get(admin, '/auth/me')).user.id, adminLogin.data.user.id);
    await remove(admin, adminLogin.data.user.id, 404);
    await remove(first, customer.id, 403);
    const { cookie } = await request('', 'POST', '/auth/login', { email, password: input.password }, 200);
    await save(cookie, await get(cookie), 1);
    const list = await get(admin, users);
    assert.deepEqual(list.find((row) => row.id === customer.id), customer);
    assert.ok(list.every((row) => row.role === 'CUSTOMER' && row.id !== adminLogin.data.user.id));
    await remove(admin, customer.id, 204);
    await request(cookie, 'GET', '/cart', undefined, 401);
    await request('', 'POST', '/auth/login', { email, password: input.password }, 401);
    await remove(admin, customer.id, 404);
  });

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
  const imagePath = `${base}/products/${productId}/image`;
  const image = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    'base64',
  );
  const upload = (cookie, body) => fetch(imagePath, {
    method: 'PUT', headers: { cookie, 'Content-Type': 'image/png' }, body,
  });
  await t.test('image availability follows admin uploads without changing the cart version', async () => {
    assert.equal(two.items[0].product.imageType, null);
    assert.equal((await upload(first, image)).status, 403);
    assert.equal((await upload(admin, Buffer.from('not a PNG'))).status, 400);
    assert.equal((await upload(admin, image)).status, 204);
    const response = await fetch(imagePath);
    assert.equal(response.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), image);
    assert.equal((await get('', `/products/${productId}`)).imageType, 'image/png');
    assert.equal((await get('', '/products')).find((p) => p.id === productId).imageType, 'image/png');
    const current = await get(first);
    assert.equal(current.items[0].product.imageType, 'image/png');
    assert.equal(current.version, two.version);
  });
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
  assert.equal(orders[0].items[0].imageType, 'image/png');
  await request(first, 'DELETE', `/products/${productId}/image`, undefined, 403);
  await request(admin, 'DELETE', `/products/${productId}/image`, undefined, 204);
  assert.equal((await get(first, '/orders'))[0].items[0].imageType, null);
  assert.equal((await get('', `/products/${productId}`)).imageType, null);
  assert.equal(orders[0].totalAmount, 20000);

  await t.test('both unpaid and paid orders protect the owner, regardless of checkout email', async () => {
    const customers = await get(admin, users);
    for (const email of emails.slice(0, 2)) {
      const owner = customers.find((customer) => customer.email === email);
      assert.equal(owner.orderCount, 1);
      assert.equal((await remove(admin, owner.id, 409)).code, 'USER_HAS_ORDERS');
    }
  });

  await t.test('only admins can collect cash and fulfill paid orders once', async () => {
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
    assert.equal((await remove(admin, paidOrder.userId, 409)).code, 'USER_HAS_ORDERS');
    assert.equal((await get(first, '/orders'))[0].status, 'FULFILLED');
    assert.equal((await get(second, '/orders'))[0].status, 'FULFILLED');
    const [[cash]] = await pool.execute('SELECT paid_at FROM baskets WHERE id = ?', [Number(codId.slice(4))]);
    assert.ok(cash.paid_at);
    await request(admin, 'POST', '/auth/logout', {}, 204);
  });

  const [[row]] = await pool.execute('SELECT stock FROM products WHERE id = ?', [productId]);
  assert.equal(row.stock, 0);
});
