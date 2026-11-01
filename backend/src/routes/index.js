import { Router } from 'express';
import { productRouter } from './product.routes.js';

// Every business endpoint lives under /api/v1 - new routers are added here
export const apiRouter = Router();

apiRouter.use('/products', productRouter);
