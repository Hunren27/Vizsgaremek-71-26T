import { ERROR_CODES } from '../constants/errorCodes.js';

// The only error type services throw. The error handler turns it into the standard error JSON.
export class ApiError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static validation(details) {
    return new ApiError(400, ERROR_CODES.VALIDATION_ERROR, 'Request validation failed', details);
  }

  static notFound(resource) {
    return new ApiError(404, ERROR_CODES.NOT_FOUND, `${resource} not found`);
  }
}
