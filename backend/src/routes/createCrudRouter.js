import { Router } from 'express';
import { inTransaction } from '../config/db.js';
import { validate } from '../middlewares/validate.js';
import { ApiError } from '../utils/ApiError.js';
import { created, noContent, ok } from '../utils/response.js';
import { devIdParams } from '../validators/devCrud.schemas.js';

export function createCrudRouter({
  repository,
  label,
  keyPath = '/:id',
  params = devIdParams,
  writeParams = params,
  createSchema,
  updateSchema = createSchema,
  patchSchema = updateSchema,
  prepareWrite = (body) => body,
}) {
  const router = Router();

  async function get(key, connection) {
    const record = await repository.findByKey(key, connection);
    if (!record) {
      throw ApiError.notFound(label);
    }
    return record;
  }

  async function update(req, res) {
    const data = await prepareWrite(req.body);
    const record = await inTransaction(async (connection) => {
      if (!(await repository.update(req.params, data, connection))) {
        throw ApiError.notFound(label);
      }
      return get({ ...req.params, ...data }, connection);
    });
    ok(res, record);
  }

  router.get('/', async (req, res) => {
    ok(res, await repository.findAll());
  });

  router.get(keyPath, validate({ params }), async (req, res) => {
    ok(res, await get(req.params));
  });

  router.post('/', validate({ body: createSchema }), async (req, res) => {
    const data = await prepareWrite(req.body);
    const record = await inTransaction(async (connection) => {
      const id = await repository.create(data, connection);
      return get({ id, ...data }, connection);
    });
    created(res, record);
  });

  router.put(keyPath, validate({ params: writeParams, body: updateSchema }), update);
  router.patch(keyPath, validate({ params: writeParams, body: patchSchema }), update);

  router.delete(keyPath, validate({ params: writeParams }), async (req, res) => {
    if (!(await repository.delete(req.params))) {
      throw ApiError.notFound(label);
    }
    noContent(res);
  });

  return router;
}
