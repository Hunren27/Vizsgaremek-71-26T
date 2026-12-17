import { HttpError } from '../api/http/HttpError';

// Backend error codes -> texts shown to the user (the UI is Hungarian)
const MESSAGES: Record<string, string> = {
  EMAIL_IN_USE: 'Ezzel az e-mail címmel már létezik felhasználó.',
  USER_HAS_ORDERS: 'A vásárló nem törölhető, mert már van rögzített rendelése.',
  ORDER_STATUS_CONFLICT: 'A rendelés állapota megváltozott, vagy a művelet nem engedélyezett. Frissítsd a listát!',
  CART_CHANGED: 'A kosár tartalma vagy az ár megváltozott. Ellenőrizd a frissített kosarat!',
  STOCK_UNAVAILABLE: 'Nincs elegendő készlet. Ellenőrizd a mennyiségeket a kosárban!',
  INVALID_CREDENTIALS: 'Hibás e-mail cím vagy jelszó.',
  UNAUTHORIZED: 'Jelentkezz be újra!',
  FORBIDDEN: 'Ehhez a művelethez nincs jogosultságod.',
  RATE_LIMITED: 'Túl sok próbálkozás. Próbáld újra később!',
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
