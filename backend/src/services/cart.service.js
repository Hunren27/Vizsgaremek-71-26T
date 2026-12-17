import { createHash } from 'node:crypto';
import { inTransaction, pool } from '../config/db.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { ApiError } from '../utils/ApiError.js';

const FREE_SHIPPING = 20000;
const SHIPPING_FEE = 1490;

function snapshot(userId, basketId, items) {
  const lines = items.map(({ product, quantity }) => [product.id, quantity, product.price]);
  const subtotal = items.reduce((sum, { product, quantity }) =>
    sum + Math.round(product.price * 100) * quantity, 0) / 100;
  const shipping = !items.length || subtotal >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  const total = Math.round((subtotal + shipping) * 100) / 100;
  const version = createHash('sha256')
    .update(JSON.stringify([userId, basketId, lines, shipping])).digest('hex');
  return { version, items, subtotal, shipping, total };
}

// Lock the owner even when no basket exists. Concurrent tabs cannot create two active carts.
async function load(db, userId, lock = false) {
  if (lock) await db.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [userId]);
  // Legacy fixtures can have several STARTED baskets. Never reopen one older than a checkout.
  const [baskets] = await db.execute(
    `SELECT id FROM baskets WHERE user_id = ? AND progress = 'STARTED'
       AND id > (SELECT COALESCE(MAX(c.basket_id), 0) FROM checkout_details c
                 JOIN baskets b ON b.id = c.basket_id WHERE b.user_id = ?)
     ORDER BY id DESC LIMIT 1`, [userId, userId],
  );
  const id = baskets[0]?.id ?? null;
  if (!id) return { id, cart: snapshot(userId, null, []) };
  const [rows] = await db.execute(
    `SELECT p.id, p.name, p.price, p.stock, bp.quantity,
            (SELECT media_type FROM product_images WHERE product_id = p.id) AS imageType
     FROM basket_products bp JOIN products p ON p.id = bp.product_id
     WHERE bp.basket_id = ? ORDER BY bp.product_id ${lock ? 'FOR UPDATE' : ''}`, [id],
  );
  const items = rows.map(({ quantity, ...product }) => ({ product, quantity }));
  return { id, cart: snapshot(userId, id, items) };
}

export function getCart(userId) {
  return inTransaction(async (db) => (await load(db, userId)).cart);
}

function conflict() {
  return new ApiError(409, ERROR_CODES.CART_CHANGED, 'Review the current cart before continuing');
}

function unavailable() {
  return new ApiError(409, ERROR_CODES.STOCK_UNAVAILABLE, 'Insufficient stock');
}

export function replaceCart(userId, { version, items }) {
  return inTransaction(async (db) => {
    const { id, cart } = await load(db, userId, true);
    if (version !== cart.version) throw conflict();
    if (!items.length && !id) return cart;

    if (items.length) {
      const [products] = await db.query(
        'SELECT id, stock FROM products WHERE id IN (?) ORDER BY id FOR UPDATE',
        [items.map((item) => item.productId)],
      );
      const stocks = new Map(products.map((p) => [p.id, p.stock]));
      for (const { productId, quantity } of items) {
        const previous = cart.items.find((item) => item.product.id === productId)?.quantity ?? 0;
        if (!stocks.has(productId) || quantity > Math.max(stocks.get(productId), previous)) throw unavailable();
      }
    }

    let basketId = id;
    if (!id) {
      const [result] = await db.execute('INSERT INTO baskets (user_id) VALUES (?)', [userId]);
      basketId = result.insertId;
    } else {
      await db.execute('DELETE FROM basket_products WHERE basket_id = ?', [id]);
    }
    if (items.length) {
      await db.query('INSERT INTO basket_products (basket_id, product_id, quantity) VALUES ?', [
        items.map(({ productId, quantity }) => [basketId, productId, quantity]),
      ]);
    }
    return (await load(db, userId, true)).cart;
  });
}

export function checkout(userId, input) {
  return inTransaction(async (db) => {
    const { id, cart } = await load(db, userId, true);
    if (!id || !cart.items.length || cart.version !== input.version) throw conflict();
    for (const { product, quantity } of cart.items) {
      if (quantity > product.stock) throw unavailable();
    }
    await db.execute(
      `UPDATE basket_products bp JOIN products p ON p.id = bp.product_id
       SET bp.unit_price = p.price, p.stock = p.stock - bp.quantity WHERE bp.basket_id = ?`, [id],
    );
    const status = input.paymentMethod === 'card' ? 'PAID' : 'PLACED';
    await db.execute(
      `UPDATE baskets SET progress = ?, paid_at = IF(? = 'PAID', UTC_TIMESTAMP(), NULL) WHERE id = ?`,
      [status, status, id],
    );
    await db.execute(
      `INSERT INTO checkout_details
        (basket_id, full_name, email, phone, postal_code, city, address, note, payment_method, shipping_cost, total_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, input.fullName, input.email, input.phone, input.postalCode, input.city, input.address,
        input.note, input.paymentMethod, cart.shipping, cart.total],
    );
    return {
      orderNumber: `WSP-${id}`, customerName: input.fullName, finalTotal: cart.total, status,
      cart: snapshot(userId, null, []),
    };
  });
}

export function listOrders(userId) {
  return readOrders('b.user_id = ?', [userId]);
}

export function listAdminOrders() {
  return readOrders('TRUE', []);
}

async function readOrders(scope, params) {
  const [rows] = await pool.execute(
    `SELECT b.id, b.user_id AS userId, b.progress, COALESCE(c.placed_at, b.paid_at, b.created_at) AS placedAt,
            c.phone, c.note, c.payment_method AS paymentMethod, c.shipping_cost AS shippingCost,
            COALESCE(c.full_name, u.name) AS customerName, COALESCE(c.email, u.email) AS customerEmail,
            CONCAT(c.postal_code, ' ', c.city, ', ', c.address) AS shippingAddress, c.total_amount AS total,
            bp.product_id AS productId, p.name AS productName, bp.unit_price AS unitPrice, bp.quantity,
            (SELECT media_type FROM product_images WHERE product_id = p.id) AS imageType
     FROM baskets b JOIN users u ON u.id = b.user_id
     JOIN basket_products bp ON bp.basket_id = b.id JOIN products p ON p.id = bp.product_id
     LEFT JOIN checkout_details c ON c.basket_id = b.id
     WHERE ${scope} AND b.progress IN ('PLACED', 'PAID', 'FULFILLED')
     ORDER BY placedAt DESC, b.id DESC, bp.product_id`, params,
  );
  return Array.from(Map.groupBy(rows, (row) => row.id).values(), (lines) => {
    const first = lines[0];
    return {
      id: `WSP-${first.id}`, userId: first.userId, customerName: first.customerName, customerEmail: first.customerEmail,
      phone: first.phone, note: first.note, paymentMethod: first.paymentMethod, shippingCost: first.shippingCost,
      shippingAddress: first.shippingAddress ?? '—', status: first.progress, createdAt: first.placedAt,
      totalAmount: first.total ?? lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
      items: lines.map(({ productId, productName, unitPrice, quantity, imageType }) =>
        ({ productId, productName, unitPrice, quantity, imageType })),
    };
  });
}

export async function updateOrderStatus(id, status) {
  // The condition is part of the write so only one admin can advance a given state.
  const [result] = status === 'PAID'
    ? await pool.execute(
      `UPDATE baskets b JOIN checkout_details c ON c.basket_id = b.id
       SET b.progress = 'PAID', b.paid_at = UTC_TIMESTAMP()
       WHERE b.id = ? AND b.progress = 'PLACED' AND c.payment_method = 'cod' AND b.paid_at IS NULL`, [id],
    )
    : await pool.execute(
      `UPDATE baskets SET progress = 'FULFILLED' WHERE id = ? AND progress = 'PAID'`, [id],
    );
  if (!result.affectedRows) {
    const [orders] = await pool.execute(
      "SELECT id FROM baskets WHERE id = ? AND progress IN ('PLACED', 'PAID', 'FULFILLED')", [id],
    );
    if (!orders.length) throw ApiError.notFound('Order');
    throw new ApiError(409, ERROR_CODES.ORDER_STATUS_CONFLICT, 'Order cannot advance to this status');
  }
  return { id: `WSP-${id}`, status };
}
