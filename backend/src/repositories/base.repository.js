import { pool } from '../config/db.js';
import { toCamelCase, toSnakeCase } from '../utils/caseMapper.js';

/**
 * Generic CRUD for one table. A subclass passes the table name and the whitelist of
 * columns that may be written.
 *
 * Values always travel as ? placeholders (protection against SQL injection).
 * Table and column names cannot be placeholders, so they only ever come from this
 * whitelist - never from user input.
 *
 * Every method accepts an optional connection, so a service can run several calls
 * inside one transaction; otherwise the shared pool is used.
 */
export class BaseRepository {
  constructor(table, writableColumns) {
    this.table = table;
    this.writableColumns = writableColumns;
  }

  async findAll(conn = pool) {
    const [rows] = await conn.query(`SELECT * FROM ${this.table} ORDER BY id DESC`);
    return rows.map(toCamelCase);
  }

  async findById(id, conn = pool) {
    const [rows] = await conn.query(`SELECT * FROM ${this.table} WHERE id = ?`, [id]);
    return rows.length > 0 ? toCamelCase(rows[0]) : null;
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

  async update(id, data, conn = pool) {
    const row = this.pickWritable(data);
    const assignments = Object.keys(row)
      .map((column) => `${column} = ?`)
      .join(', ');
    await conn.query(`UPDATE ${this.table} SET ${assignments} WHERE id = ?`, [...Object.values(row), id]);
  }

  async delete(id, conn = pool) {
    await conn.query(`DELETE FROM ${this.table} WHERE id = ?`, [id]);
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
