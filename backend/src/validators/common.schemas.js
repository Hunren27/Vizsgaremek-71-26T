import { z } from 'zod';

export const password = z.string().min(8).refine(
  (value) => Buffer.byteLength(value, 'utf8') <= 72,
  'Password must be at most 72 UTF-8 bytes',
);

export const credentials = z.strictObject({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  password,
});
export const registration = credentials.extend({ name: z.string().trim().min(1).max(200) });

// URL parameter ":id" - arrives as text, must be a positive whole number
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
