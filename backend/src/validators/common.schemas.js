import { z } from 'zod';

export const password = z.string().min(8).refine(
  (value) => Buffer.byteLength(value, 'utf8') <= 72,
  'Password must be at most 72 UTF-8 bytes',
);

// URL parameter ":id" - arrives as text, must be a positive whole number
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
