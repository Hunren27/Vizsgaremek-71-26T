import express from 'express';
import { errorHandler } from './middlewares/errorHandler.js';
import { notFound } from './middlewares/notFound.js';
import { healthRouter } from './routes/health.routes.js';
import { apiRouter } from './routes/index.js';

// Builds the Express app without starting it, so tests can use it without opening a port.
// Security middleware (helmet, cors, rate limits), logging and Swagger are added later.
export function createApp() {
  const app = express();

  app.set('trust proxy', 1); // the backend sits behind Nginx
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/health', healthRouter);
  app.use('/api/v1', apiRouter);

  app.use(notFound);
  app.use(errorHandler); // always last

  return app;
}
