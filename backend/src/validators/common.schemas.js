import { z } from 'zod';

// URL parameter ":id" - arrives as text, must be a positive whole number
export const idParamSchema = z.object({
  id: z.coerce.number().int().positive(),
});
