import { createApp } from './app.js';
import { pool } from './config/db.js';
import { config } from './config/env.js';

const server = createApp().listen(config.port, () => {
  console.log(`Backend listening on port ${config.port} (${config.env})`);
});

// Graceful shutdown: stop accepting requests, let running ones finish, close the DB pool.
// Docker sends SIGTERM on "docker stop"; Ctrl+C sends SIGINT.
function shutdown(signal) {
  console.log(`${signal} received - shutting down`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
