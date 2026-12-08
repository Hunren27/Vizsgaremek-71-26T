import { pool } from '../config/db.js';
import { toCamelCase, toSnakeCase } from '../utils/caseMapper.js';

/**
 * Generic CRUD for one table. Table names, keys and columns come from server code.
 *
 * Values always travel as ? placeholders (protection against SQL injection).
 * Table and column names cannot be placeholders, so they only ever come from this
 * whitelist - never from user input.
 *
 * Every method accepts an optional connection, so a service can run several calls
 * inside one transaction; otherwise the shared pool is used.
 */
export class BaseRepository {
  constructor(table, writableColumns, { keyColumns = ['id'], readableColumns = ['*'] } = {}) {
    this.table = table;
    this.writableColumns = writableColumns;
    this.keyColumns = keyColumns;
    this.selectColumns = readableColumns.join(', ');
    this.keyCondition = keyColumns.map((column) => `${column} = ?`).join(' AND ');
  }

  async findAll(conn = pool) {
    const order = this.keyColumns.map((column) => `${column} DESC`).join(', ');
    const [rows] = await conn.query(`SELECT ${this.selectColumns} FROM ${this.table} ORDER BY ${order}`);
    return rows.map(toCamelCase);
  }

  async findByKey(key, conn = pool) {
    const [rows] = await conn.query(
      `SELECT ${this.selectColumns} FROM ${this.table} WHERE ${this.keyCondition}`,
      this.keyValues(key),
    );
    return rows.length > 0 ? toCamelCase(rows[0]) : null;
  }

  findById(id, conn = pool) {
    return this.findByKey({ id }, conn);
  }

  /** @returns {Promise<number>} the id of the new row */
  async create(data, conn = pool) {
    const row = this.pickWritable(data);
    const columns = Object.keys(row);
    const placeholders = columns.map(() => '?').join(', ');
    const [result] = await conn.query(
      `INSERT INTO ${this.table} (${columns.join(', ')}) VALUES (${placeholders})`,
      Object.values(row),
    );
    return result.insertId;
  }

  async update(key, data, conn = pool) {
    const row = this.pickWritable(data);
    const assignments = Object.keys(row)
      .map((column) => `${column} = ?`)
      .join(', ');
    const [result] = await conn.query(`UPDATE ${this.table} SET ${assignments} WHERE ${this.keyCondition}`, [
      ...Object.values(row),
      ...this.keyValues(key),
    ]);
    return result.affectedRows;
  }

  async delete(key, conn = pool) {
    const [result] = await conn.query(`DELETE FROM ${this.table} WHERE ${this.keyCondition}`, this.keyValues(key));
    return result.affectedRows;
  }

  keyValues(key) {
    const fields = toSnakeCase(typeof key === 'number' ? { id: key } : key);
    return this.keyColumns.map((column) => fields[column]);
  }

  /** Converts camelCase input to snake_case columns and keeps only the whitelisted ones. */
  pickWritable(data) {
    const row = Object.fromEntries(
      Object.entries(toSnakeCase(data)).filter(([column]) => this.writableColumns.includes(column)),
    );
    if (Object.keys(row).length === 0) {
      throw new Error(`No writable column given for table ${this.table}`);
    }
    return row;
  }
}
