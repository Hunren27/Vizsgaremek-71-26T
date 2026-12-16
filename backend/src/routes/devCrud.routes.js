import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { requireDevCrudToken } from '../middlewares/requireDevCrudToken.js';
import { BaseRepository } from '../repositories/base.repository.js';
import {
  basketPatchSchema,
  basketProductCreateSchema,
  basketProductParams,
  basketProductPatchSchema,
  basketProductSchema,
  basketSchema,
  codeParams,
  editableLookupCode,
  userCreateSchema,
  userPatchSchema,
  userUpdateSchema,
} from '../validators/devCrud.schemas.js';
import { createCrudRouter } from './createCrudRouter.js';

const PASSWORD_HASH_COST = 10;

async function prepareUserWrite({ password, ...user }) {
  if (password !== undefined) {
    user.passwordHash = await bcrypt.hash(password, PASSWORD_HASH_COST);
  }
  return user;
}

function lookupRouter(table, label, reservedCodes) {
  const editableCode = editableLookupCode(reservedCodes);
  return createCrudRouter({
    repository: new BaseRepository(table, ['code'], { keyColumns: ['code'] }),
    label,
    keyPath: '/:code',
    params: codeParams,
    writeParams: editableCode,
    createSchema: editableCode,
  });
}

export const devCrudRouter = Router();
devCrudRouter.use('/account-types', requireDevCrudToken, lookupRouter('account_types', 'Account type', ['ADMIN', 'USER']));
devCrudRouter.use('/basket-progress', requireDevCrudToken,
  lookupRouter('basket_progress', 'Basket progress', ['STARTED', 'PLACED', 'PAID', 'FULFILLED']));

devCrudRouter.use('/users', requireDevCrudToken, createCrudRouter({
  repository: new BaseRepository('users', ['name', 'email', 'password_hash', 'account_type'], {
    readableColumns: ['id', 'name', 'email', 'account_type'],
  }),
  label: 'User',
  createSchema: userCreateSchema,
  updateSchema: userUpdateSchema,
  patchSchema: userPatchSchema,
  prepareWrite: prepareUserWrite,
}));

devCrudRouter.use('/baskets', requireDevCrudToken, createCrudRouter({
  repository: new BaseRepository('baskets', ['user_id', 'progress', 'paid_at']),
  label: 'Basket',
  createSchema: basketSchema,
  patchSchema: basketPatchSchema,
}));

devCrudRouter.use('/basket-products', requireDevCrudToken, createCrudRouter({
  repository: new BaseRepository('basket_products', ['basket_id', 'product_id', 'quantity', 'unit_price'], {
    keyColumns: ['basket_id', 'product_id'],
  }),
  label: 'Basket product',
  keyPath: '/:basketId/:productId',
  params: basketProductParams,
  createSchema: basketProductCreateSchema,
  updateSchema: basketProductSchema,
  patchSchema: basketProductPatchSchema,
}));
