import { Router } from 'express';
import { requireAdmin, requireUser, sameOrigin } from '../middlewares/session.js';
import { validate } from '../middlewares/validate.js';
import { createCustomer } from '../services/auth.service.js';
import { deleteCustomer, listCustomers } from '../services/customer.service.js';
import { created, noContent, ok } from '../utils/response.js';
import { idParamSchema, registration } from '../validators/common.schemas.js';

export const adminUserRouter = Router();
adminUserRouter.use(sameOrigin, requireUser, requireAdmin);

adminUserRouter.get('/', async (req, res) => ok(res, await listCustomers()));

adminUserRouter.post('/', validate({ body: registration }), async (req, res) => {
  const user = await createCustomer(req.body);
  created(res, { ...user, orderCount: 0 });
});

adminUserRouter.delete('/:id', validate({ params: idParamSchema }), async (req, res) => {
  await deleteCustomer(req.params.id);
  noContent(res);
});
