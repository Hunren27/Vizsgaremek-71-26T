import { parse } from 'cookie';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { currentUser } from '../services/auth.service.js';
import { ApiError } from '../utils/ApiError.js';

export const COOKIE_NAME = 'webshop_session';

export function sessionToken(req) {
  return parse(req.headers.cookie ?? '')[COOKIE_NAME];
}

export function sameOrigin(req, res, next) {
  const site = req.get('Sec-Fetch-Site');
  if (site && site !== 'same-origin' && site !== 'none') {
    throw new ApiError(403, ERROR_CODES.FORBIDDEN, 'Cross-origin request rejected');
  }
  next();
}

export async function requireUser(req, res, next) {
  const user = await currentUser(sessionToken(req));
  if (!user) throw new ApiError(401, ERROR_CODES.UNAUTHORIZED, 'Sign in required');
  req.user = user;
  res.set('Cache-Control', 'no-store');
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== 'ADMIN') throw new ApiError(403, ERROR_CODES.FORBIDDEN, 'Admin access required');
  next();
}
