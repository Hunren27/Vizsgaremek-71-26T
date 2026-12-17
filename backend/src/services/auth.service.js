import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { inTransaction, pool } from '../config/db.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { ApiError } from '../utils/ApiError.js';

export const SESSION_MS = 8 * 60 * 60 * 1000;
const HASH_COST = 10;
// Spend the same bcrypt work for unknown addresses as for incorrect passwords.
const dummyHash = bcrypt.hashSync(randomBytes(32).toString('hex'), HASH_COST);

function digest(token) {
  return createHash('sha256').update(token).digest();
}

function publicUser({ id, name, email, account_type }) {
  return { id, name, email, role: account_type === 'ADMIN' ? 'ADMIN' : 'CUSTOMER' };
}

async function startSession(connection, user, previousToken) {
  const token = randomBytes(32).toString('hex');
  await connection.execute('DELETE FROM auth_sessions WHERE expires_at <= UTC_TIMESTAMP() LIMIT 100');
  if (previousToken) await endSession(previousToken, connection);
  await connection.execute(
    'INSERT INTO auth_sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)',
    [digest(token), user.id, new Date(Date.now() + SESSION_MS)],
  );
  return { token, user: publicUser(user) };
}

async function insertCustomer(connection, { name, email }, hash) {
  const [result] = await connection.execute(
    "INSERT INTO users (name, email, password_hash, account_type) VALUES (?, ?, ?, 'USER')",
    [name, email, hash],
  );
  return { id: result.insertId, name, email, account_type: 'USER' };
}

export async function createCustomer(input) {
  const hash = await bcrypt.hash(input.password, HASH_COST);
  return publicUser(await insertCustomer(pool, input, hash));
}

export async function register(input, previousToken) {
  const hash = await bcrypt.hash(input.password, HASH_COST);
  return inTransaction(async (connection) => {
    const user = await insertCustomer(connection, input, hash);
    return startSession(connection, user, previousToken);
  });
}

export async function login({ email, password }, previousToken) {
  const [rows] = await pool.execute(
    'SELECT id, name, email, account_type, password_hash FROM users WHERE email = ?', [email],
  );
  const user = rows[0];
  const matches = await bcrypt.compare(password, user?.password_hash ?? dummyHash);
  if (!matches || !user) {
    throw new ApiError(401, ERROR_CODES.INVALID_CREDENTIALS, 'Incorrect email or password');
  }
  return inTransaction((connection) => startSession(connection, user, previousToken));
}

export async function currentUser(token) {
  if (!token) return null;
  const [rows] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.account_type
     FROM auth_sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > UTC_TIMESTAMP()`, [digest(token)],
  );
  return rows.length ? publicUser(rows[0]) : null;
}

export async function endSession(token, connection = pool) {
  if (token) await connection.execute('DELETE FROM auth_sessions WHERE token_hash = ?', [digest(token)]);
}
