import { inTransaction, pool } from '../config/db.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { ApiError } from '../utils/ApiError.js';

// A checkout snapshot also protects an order if its progress was edited by a development tool.
const orderCondition = "(b.progress <> 'STARTED' OR c.basket_id IS NOT NULL)";

export async function listCustomers() {
  const [rows] = await pool.query(
    `SELECT u.id, u.name, u.email, 'CUSTOMER' AS role,
            COUNT(CASE WHEN ${orderCondition} THEN 1 END) AS orderCount
     FROM users u LEFT JOIN baskets b ON b.user_id = u.id
     LEFT JOIN checkout_details c ON c.basket_id = b.id
     WHERE u.account_type = 'USER'
     GROUP BY u.id ORDER BY u.id DESC`,
  );
  return rows;
}

export function deleteCustomer(id) {
  return inTransaction(async (db) => {
    // Take the same owner lock as cart updates and checkout, then recheck the actual orders.
    const [customers] = await db.execute(
      "SELECT id FROM users WHERE id = ? AND account_type = 'USER' FOR UPDATE", [id],
    );
    if (!customers.length) throw ApiError.notFound('Customer');

    const [orders] = await db.execute(
      `SELECT b.id FROM baskets b LEFT JOIN checkout_details c ON c.basket_id = b.id
       WHERE b.user_id = ? AND ${orderCondition} LIMIT 1 FOR UPDATE`, [id],
    );
    if (orders.length) {
      throw new ApiError(409, ERROR_CODES.USER_HAS_ORDERS, 'Customers with orders cannot be deleted');
    }

    await db.execute(
      `DELETE bp FROM basket_products bp JOIN baskets b ON b.id = bp.basket_id
       WHERE b.user_id = ? AND b.progress = 'STARTED'`, [id],
    );
    await db.execute("DELETE FROM baskets WHERE user_id = ? AND progress = 'STARTED'", [id]);
    // auth_sessions are removed by the user foreign key.
    await db.execute('DELETE FROM users WHERE id = ?', [id]);
  });
}
