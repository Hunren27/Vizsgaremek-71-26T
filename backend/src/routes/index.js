import { Router } from 'express';
import { adminUserRouter } from './adminUser.routes.js';
import { authRouter } from './auth.routes.js';
import { adminOrderRouter, cartRouter, orderRouter } from './cart.routes.js';
import { devCrudRouter } from './devCrud.routes.js';
import { productRouter } from './product.routes.js';

// Every business endpoint lives under /api/v1 - new routers are added here
export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/cart', cartRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/admin/orders', adminOrderRouter);
apiRouter.use('/admin/users', adminUserRouter);
apiRouter.use('/products', productRouter);
apiRouter.use(devCrudRouter);
