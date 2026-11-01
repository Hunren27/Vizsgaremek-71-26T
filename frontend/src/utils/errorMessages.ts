import { HttpError } from '../api/http/HttpError';

// Backend error codes -> texts shown to the user (the UI is Hungarian)
const MESSAGES: Record<string, string> = {
  NETWORK_ERROR: 'Nem sikerült kapcsolódni a szerverhez. Próbáld újra!',
  VALIDATION_ERROR: 'Hibás adatok – ellenőrizd a mezőket.',
  NOT_FOUND: 'A keresett elem nem található.',
  CONFLICT: 'Ez az adat már létezik.',
};

const SERVER_UNAVAILABLE = 'A szerver jelenleg nem elérhető.';
const UNEXPECTED = 'Váratlan hiba történt.';

export function getErrorMessage(error: unknown): string {
  if (!(error instanceof HttpError)) {
    return UNEXPECTED;
  }
  if (error.code in MESSAGES) {
    return MESSAGES[error.code];
  }
  return error.status === 502 || error.status === 503 ? SERVER_UNAVAILABLE : UNEXPECTED;
}
