import { ERROR_CODES } from '../constants/errorCodes.js';
import { ApiError } from '../utils/ApiError.js';

/**
 * Turns every error into the standard error JSON:
 *   { "error": { "code": "...", "message": "...", "details": [...] } }
 * Express recognises an error handler by its FOUR parameters - keep `next` even though it is unused.
 */
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const apiError = toApiError(err);

  if (apiError.status >= 500) {
    console.error(err); // the details go to the log, never to the client
  }

  res.status(apiError.status).json({
    error: { code: apiError.code, message: apiError.message, details: apiError.details },
  });
}

function toApiError(err) {
  if (err instanceof ApiError) {
    return err;
  }
  if (err.type === 'entity.parse.failed') {
    return new ApiError(400, ERROR_CODES.VALIDATION_ERROR, 'The request body is not valid JSON');
  }
  if (err.type === 'entity.too.large') {
    return new ApiError(413, ERROR_CODES.PAYLOAD_TOO_LARGE, 'The request body exceeds the allowed size');
  }
  if (err.type === 'encoding.unsupported') {
    return new ApiError(415, ERROR_CODES.UNSUPPORTED_MEDIA_TYPE, 'The request encoding is not supported');
  }
  if (err.code === 'ER_DUP_ENTRY') {
    return new ApiError(409, ERROR_CODES.CONFLICT, 'A record with the same unique value already exists');
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return new ApiError(409, ERROR_CODES.CONFLICT, 'Other records still reference this record');
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return new ApiError(409, ERROR_CODES.CONFLICT, 'A referenced record does not exist');
  }
  return new ApiError(500, ERROR_CODES.INTERNAL_ERROR, 'Unexpected server error');
}
