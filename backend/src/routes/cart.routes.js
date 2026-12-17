import { Router } from 'express';
import { z } from 'zod';
import { requireAdmin, requireUser, sameOrigin } from '../middlewares/session.js';
import { validate } from '../middlewares/validate.js';
import { checkout, getCart, listAdminOrders, listOrders, replaceCart, updateOrderStatus } from '../services/cart.service.js';
import { created, ok } from '../utils/response.js';

const version = z.string().regex(/^[a-f0-9]{64}$/);
const line = z.strictObject({
  productId: z.int().positive().max(4294967295),
  quantity: z.int().positive().max(100000),
});
const cart = z.strictObject({
  version,
  items: z.array(line).max(500).refine(
    (items) => new Set(items.map((item) => item.productId)).size === items.length,
    'Duplicate product',
  ),
});
const order = z.strictObject({
  version,
  fullName: z.string().trim().min(3).max(200),
  email: z.string().trim().max(254).pipe(z.email()),
  phone: z.string().trim().max(32).regex(/^\+?[\d ()-]+$/).refine((value) => value.replace(/\D/g, '').length >= 7),
  postalCode: z.string().trim().regex(/^\d{4}$/),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(255),
  paymentMethod: z.enum(['card', 'cod']),
  note: z.string().trim().max(1000).default(''),
});

export const cartRouter = Router();
cartRouter.use(sameOrigin, requireUser);
cartRouter.get('/', async (req, res) => ok(res, await getCart(req.user.id)));
cartRouter.put('/', validate({ body: cart }), async (req, res) => {
  ok(res, await replaceCart(req.user.id, req.body));
});

export const orderRouter = Router();
orderRouter.use(sameOrigin, requireUser);
orderRouter.post('/', validate({ body: order }), async (req, res) => {
  created(res, await checkout(req.user.id, req.body));
});
orderRouter.get('/', async (req, res) => ok(res, await listOrders(req.user.id)));

const orderParams = z.object({
  id: z.string().regex(/^WSP-[1-9]\d*$/).transform((id) => Number(id.slice(4))).pipe(z.int().max(4294967295)),
});
const statusChange = z.strictObject({ status: z.enum(['PAID', 'FULFILLED']) });

export const adminOrderRouter = Router();
adminOrderRouter.use(sameOrigin, requireUser, requireAdmin);
adminOrderRouter.get('/', async (req, res) => ok(res, await listAdminOrders()));
adminOrderRouter.patch('/:id', validate({ params: orderParams, body: statusChange }), async (req, res) => {
  ok(res, await updateOrderStatus(req.params.id, req.body.status));
});
