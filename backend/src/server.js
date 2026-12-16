import { createApp } from './app.js';
import { assertDatabaseReady } from './config/checkDatabase.js';
import { pool } from './config/db.js';
import { config } from './config/env.js';

try {
  await assertDatabaseReady();
} catch (error) {
  console.error(`Database check failed for ${config.db.name} at ${config.db.host}:${config.db.port}: ${error.message}`);
  console.error('Check backend/.env and apply the database schema with the webshop startup script.');
  await pool.end();
  process.exit(1);
}

if (process.argv.includes('--check-db')) {
  console.log(`Database check passed for ${config.db.name}.`);
  await pool.end();
} else {
  const server = createApp().listen(config.port, () => {
    console.log(`Backend listening on port ${config.port} (${config.env})`);
  });

  // Stop accepting requests, finish in-flight requests and close the pool.
  function shutdown(signal) {
    console.log(`${signal} received - shutting down`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}
