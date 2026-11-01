import { ApiError } from '../utils/ApiError.js';

/**
 * Validates parts of the request with zod schemas, e.g. validate({ params: idParamSchema, body: productSchema }).
 * On success the parsed values (trimmed, converted, unknown fields removed) replace the originals;
 * on failure the request ends with 400 VALIDATION_ERROR and the list of invalid fields.
 */
export function validate(schemas) {
  return (req, res, next) => {
    const details = [];

    for (const [part, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[part]);
      if (result.success) {
        // defineProperty instead of "=": in Express 5 req.query is a read-only getter
        Object.defineProperty(req, part, { value: result.data, writable: true, configurable: true, enumerable: true });
      } else {
        details.push(
          ...result.error.issues.map((issue) => ({ field: issue.path.join('.') || part, message: issue.message })),
        );
      }
    }

    if (details.length > 0) {
      throw ApiError.validation(details);
    }
    next();
  };
}
