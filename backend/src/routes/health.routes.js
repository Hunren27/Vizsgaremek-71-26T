import { Router } from 'express';
import { pingDb } from '../config/db.js';

// GET /api/health - used by the Docker healthcheck. "ok" only when the database answers too.
export const healthRouter = Router();

healthRouter.get('/', async (req, res) => {
  try {
    await pingDb();
    res.json({ status: 'ok', db: 'up', uptime: Math.round(process.uptime()) });
  } catch {
    res.status(503).json({ status: 'error', db: 'down' });
  }
});
