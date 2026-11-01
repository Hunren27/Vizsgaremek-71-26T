// The database uses snake_case column names, the API uses camelCase JSON fields.

const snakeToCamel = (key) => key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
const camelToSnake = (key) => key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

const mapKeys = (object, mapKey) =>
  Object.fromEntries(Object.entries(object).map(([key, value]) => [mapKey(key), value]));

export const toCamelCase = (row) => mapKeys(row, snakeToCamel);

export const toSnakeCase = (object) => mapKeys(object, camelToSnake);
