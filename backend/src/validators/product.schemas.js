import { z } from 'zod';

const MAX_PRICE = 10_000_000;
const MAX_STOCK = 100_000;

const productFields = {
  name: z.string().trim().min(2).max(200),
  description: z.string().trim().max(2000).nullable(),
  price: z.number().min(0).max(MAX_PRICE),
  stock: z.number().int().min(0).max(MAX_STOCK),
  imageUrl: z.string().trim().max(500).refine(
    (value) => /^https?:\/\/\S+$/i.test(value) || /^\/(?![\\/])\S+$/.test(value),
    { message: 'Use an HTTP(S) URL or a root-relative path' },
  ).nullable().optional(),
};

// POST and PUT: every field; a missing description is stored as NULL. Unknown fields are removed.
export const productSchema = z.object({
  ...productFields,
  description: productFields.description.default(null),
});

// PATCH: any subset of the fields, but at least one. Built from the fields WITHOUT defaults,
// otherwise a field the client did not send would be overwritten with its default value.
export const productPatchSchema = z
  .object(productFields)
  .partial()
  .refine((input) => Object.keys(input).length > 0, { message: 'At least one field is required' });
