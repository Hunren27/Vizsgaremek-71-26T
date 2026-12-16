import { pool } from './db.js';

const QUERY_TIMEOUT_MS = 5_000;

// Required MySQL columns. Extra columns are allowed so older volumes can keep legacy data.
const requiredColumns = {
  account_types: { code: 'varchar(16)' },
  basket_progress: { code: 'varchar(16)' },
  auth_sessions: { token_hash: 'binary(32)', user_id: 'int unsigned', expires_at: 'datetime' },
  users: {
    id: 'int unsigned',
    name: 'varchar(200)',
    email: 'varchar(254)',
    password_hash: 'varchar(255)',
    account_type: 'varchar(16)',
  },
  products: {
    id: 'int unsigned',
    name: 'varchar(200)',
    description: 'text',
    price: 'decimal(10,2)',
    stock: 'int unsigned',
    created_at: 'datetime',
    updated_at: 'datetime',
  },
  product_images: {
    product_id: 'int unsigned',
    media_type: 'varchar(16)',
    image_data: 'mediumblob',
  },
  baskets: {
    id: 'int unsigned',
    user_id: 'int unsigned',
    progress: 'varchar(16)',
    created_at: 'datetime',
    paid_at: 'datetime',
  },
  checkout_details: {
    basket_id: 'int unsigned', full_name: 'varchar(200)', email: 'varchar(254)',
    phone: 'varchar(32)', postal_code: 'char(4)', city: 'varchar(100)', address: 'varchar(255)',
    note: 'varchar(1000)', payment_method: 'varchar(8)', shipping_cost: 'decimal(10,2)',
    total_amount: 'decimal(18,2)', placed_at: 'datetime',
  },
  basket_products: {
    basket_id: 'int unsigned',
    product_id: 'int unsigned',
    quantity: 'int unsigned',
    unit_price: 'decimal(10,2)',
  },
};

const nullableColumns = new Set(['products.description', 'baskets.paid_at', 'basket_products.unit_price']);
const requiredCodes = {
  account_types: ['ADMIN', 'USER'],
  basket_progress: ['STARTED', 'PLACED', 'PAID', 'FULFILLED'],
};

async function findColumnIssues() {
  const [rows] = await pool.query({
    sql: `SELECT columns.TABLE_NAME AS tableName, columns.COLUMN_NAME AS columnName,
                 columns.COLUMN_TYPE AS columnType, columns.IS_NULLABLE AS isNullable
          FROM information_schema.COLUMNS AS columns
          JOIN information_schema.TABLES AS tables
            ON tables.TABLE_SCHEMA = columns.TABLE_SCHEMA AND tables.TABLE_NAME = columns.TABLE_NAME
          WHERE columns.TABLE_SCHEMA = DATABASE()
            AND tables.TABLE_TYPE = 'BASE TABLE'
            AND columns.TABLE_NAME IN (?)`,
    timeout: QUERY_TIMEOUT_MS,
  }, [Object.keys(requiredColumns)]);

  const tables = Map.groupBy(rows, (row) => row.tableName);
  const issues = [];

  for (const [table, columns] of Object.entries(requiredColumns)) {
    const tableRows = tables.get(table);
    if (!tableRows) {
      issues.push(`Missing or inaccessible table: ${table}`);
      continue;
    }

    const availableColumns = new Map(tableRows.map((row) => [row.columnName, row]));
    for (const [name, type] of Object.entries(columns)) {
      const field = `${table}.${name}`;
      const column = availableColumns.get(name);
      if (!column) {
        issues.push(`Missing or inaccessible column: ${field}`);
        continue;
      }

      const expected = `${type} ${nullableColumns.has(field) ? 'NULL' : 'NOT NULL'}`;
      const actual = `${column.columnType} ${column.isNullable === 'YES' ? 'NULL' : 'NOT NULL'}`;
      if (actual !== expected) {
        issues.push(`${field}: expected ${expected}, found ${actual}`);
      }
    }
  }
  return issues;
}

async function findLookupIssues() {
  const [rows] = await pool.query({
    sql: `SELECT 'account_types' AS tableName, code FROM account_types
          UNION ALL
          SELECT 'basket_progress', code FROM basket_progress`,
    timeout: QUERY_TIMEOUT_MS,
  });
  const availableCodes = new Set(rows.map(({ tableName, code }) => `${tableName}.${code}`));

  return Object.entries(requiredCodes).flatMap(([table, codes]) => codes
    .filter((code) => !availableCodes.has(`${table}.${code}`))
    .map((code) => `Missing lookup code: ${table}.${code}`));
}

export async function assertDatabaseReady() {
  const issues = await findColumnIssues();
  if (issues.length === 0) {
    issues.push(...await findLookupIssues());
  }

  if (issues.length > 0) {
    throw new Error(`Incompatible database schema:\n  ${issues.join('\n  ')}`);
  }
}
