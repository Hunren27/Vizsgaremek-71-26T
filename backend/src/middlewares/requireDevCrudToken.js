import { timingSafeEqual } from 'node:crypto';
import { config } from '../config/env.js';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { ApiError } from '../utils/ApiError.js';

export function requireDevCrudToken(req, res, next) {
  if (!config.devCrudToken) {
    throw ApiError.notFound('Route');
  }

  const match = /^Bearer ([A-Za-z0-9._~-]+)$/i.exec(req.get('Authorization') ?? '');
  const supplied = Buffer.from(match?.[1] ?? '');
  const expected = Buffer.from(config.devCrudToken);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    res.set('WWW-Authenticate', 'Bearer');
    throw new ApiError(401, ERROR_CODES.UNAUTHORIZED, 'A valid development CRUD token is required');
  }
  next();
}
