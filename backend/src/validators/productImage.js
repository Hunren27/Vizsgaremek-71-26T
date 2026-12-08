import { ERROR_CODES } from '../constants/errorCodes.js';
import { ApiError } from '../utils/ApiError.js';

const signatures = new Map([
  ['image/jpeg', (bytes) => bytes.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex'))],
  ['image/png', (bytes) => bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))],
  ['image/webp', (bytes) => bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP'],
]);

export const PRODUCT_IMAGE_MEDIA_TYPES = [...signatures.keys()];

export function readProductImage(contentType, imageData) {
  const mediaType = contentType?.split(';', 1)[0].trim().toLowerCase();
  const matches = signatures.get(mediaType);
  if (!matches) {
    throw new ApiError(415, ERROR_CODES.UNSUPPORTED_MEDIA_TYPE, 'Use a JPEG, PNG or WebP image');
  }
  if (!Buffer.isBuffer(imageData) || !matches(imageData)) {
    throw ApiError.validation([{ field: 'image', message: 'The file does not match the declared image type' }]);
  }
  return { mediaType, imageData };
}
