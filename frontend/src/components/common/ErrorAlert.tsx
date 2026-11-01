import { HttpError } from '../../api/http/HttpError';
import { getErrorMessage } from '../../utils/errorMessages';

interface ErrorAlertProps {
  error: unknown;
  onRetry?: () => void;
}

export function ErrorAlert({ error, onRetry }: ErrorAlertProps) {
  const details = error instanceof HttpError ? error.details : [];

  return (
    <div className="alert alert-danger" role="alert">
      <div className="d-flex justify-content-between align-items-start gap-3">
        <span>{getErrorMessage(error)}</span>
        {onRetry && (
          <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
            Újrapróbálás
          </button>
        )}
      </div>
      {details.length > 0 && (
        <ul className="mb-0 mt-2 small">
          {details.map((detail, index) => (
            <li key={index}>
              <strong>{detail.field}</strong>: {detail.message}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
