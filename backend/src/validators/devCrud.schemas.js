import { z } from 'zod';

const MAX_UNSIGNED_INT = 4_294_967_295;
const positiveInt = z.number().int().positive().max(MAX_UNSIGNED_INT);
const idParam = z.string().regex(/^[1-9]\d*$/).transform(Number).pipe(positiveInt);
const code = z.string().regex(/^[A-Z][A-Z0-9_]{0,15}$/, 'Use 1–16 uppercase letters, digits or underscores');
const money = z.number().min(0).max(99_999_999.99).refine(
  (value) => Number(value.toFixed(2)) === value,
  'Use at most two decimal places',
);
const paidAt = z.iso.datetime({ offset: true }).transform((value) => new Date(value)).refine(
  (date) => date.getUTCFullYear() >= 1000 && date.getUTCFullYear() <= 9999,
  'Use a timestamp within the MySQL DATETIME range',
).nullable().optional();
const password = z.string().min(8).refine(
  (value) => Buffer.byteLength(value, 'utf8') <= 72,
  'Password must be at most 72 UTF-8 bytes',
);

function patchOf(schema) {
  return schema.partial().refine((value) => Object.keys(value).length > 0, 'At least one field is required');
}

export const devIdParams = z.object({ id: idParam });
export const codeParams = z.object({ code });
export const basketProductParams = z.object({ basketId: idParam, productId: idParam });

export function editableLookupCode(reservedCodes) {
  return z.object({
    code: code.refine((value) => !reservedCodes.includes(value), 'This code is reserved by the webshop'),
  });
}

const userFields = {
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().max(254).pipe(z.email()),
  accountType: code.refine((value) => value !== 'ADMIN', 'Admin roles are assigned in the database').optional(),
};
export const userCreateSchema = z.object({ ...userFields, password });
export const userUpdateSchema = z.object({ ...userFields, password: password.optional() });
export const userPatchSchema = patchOf(userUpdateSchema);

export const basketSchema = z.object({
  userId: positiveInt,
  progress: code.optional(),
  paidAt,
});
export const basketPatchSchema = patchOf(basketSchema);

export const basketProductSchema = z.object({
  quantity: positiveInt,
  unitPrice: money.nullable().optional(),
});
export const basketProductCreateSchema = basketProductSchema.extend({
  basketId: positiveInt,
  productId: positiveInt,
});
export const basketProductPatchSchema = patchOf(basketProductSchema);
