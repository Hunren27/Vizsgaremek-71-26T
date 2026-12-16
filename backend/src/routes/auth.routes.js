import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { ERROR_CODES } from '../constants/errorCodes.js';
import { COOKIE_NAME, sameOrigin, sessionToken } from '../middlewares/session.js';
import { validate } from '../middlewares/validate.js';
import { currentUser, endSession, login, register, SESSION_MS } from '../services/auth.service.js';
import { ApiError } from '../utils/ApiError.js';
import { created, noContent, ok } from '../utils/response.js';
import { password } from '../validators/common.schemas.js';

const credentials = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password,
});
const registration = credentials.extend({ name: z.string().trim().min(1).max(200) });
const attempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: () => { throw new ApiError(429, ERROR_CODES.RATE_LIMITED, 'Too many attempts'); },
});
const cookie = { httpOnly: true, sameSite: 'strict', path: '/api/v1' };

export const authRouter = Router();
authRouter.use(sameOrigin, (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

function signIn(authenticate, respond) {
  return async (req, res) => {
    const { user, token } = await authenticate(req.body, sessionToken(req));
    res.cookie(COOKIE_NAME, token, { ...cookie, secure: req.secure, maxAge: SESSION_MS });
    respond(res, { user });
  };
}

authRouter.post('/register', attempts, validate({ body: registration }), signIn(register, created));
authRouter.post('/login', attempts, validate({ body: credentials }), signIn(login, ok));
authRouter.get('/me', async (req, res) => {
  ok(res, { user: await currentUser(sessionToken(req)) });
});
authRouter.post('/logout', async (req, res) => {
  await endSession(sessionToken(req));
  res.clearCookie(COOKIE_NAME, cookie);
  noContent(res);
});
