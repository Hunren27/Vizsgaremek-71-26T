import type { ApiErrorBody } from '../../models/api';
import { HttpError } from './HttpError';

/**
 * Base of all communication with the backend: base URL, JSON in / out and one error type
 * for every failure. Components never call fetch directly - they use the services built on this.
 * The token header, timeout and request cancelling will be added here later.
 */
export class HttpClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  get<T>(url: string): Promise<T> {
    return this.request<T>('GET', url);
  }

  post<T>(url: string, body: unknown): Promise<T> {
    return this.request<T>('POST', url, body);
  }

  put<T>(url: string, body: unknown): Promise<T> {
    return this.request<T>('PUT', url, body);
  }

  patch<T>(url: string, body: unknown): Promise<T> {
    return this.request<T>('PATCH', url, body);
  }

  delete(url: string): Promise<void> {
    return this.request<void>('DELETE', url);
  }

  private async request<T>(method: string, url: string, body?: unknown): Promise<T> {
    const hasBody = body !== undefined;
    let response: Response;

    try {
      response = await fetch(this.baseUrl + url, {
        method,
        headers: hasBody
          ? { Accept: 'application/json', 'Content-Type': 'application/json' }
          : { Accept: 'application/json' },
        body: hasBody ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new HttpError(0, 'NETWORK_ERROR', 'Could not reach the server');
    }

    if (response.status === 204) {
      return undefined as T;
    }

    // An error page from Nginx (e.g. 502) is HTML, not JSON - that must not crash the parsing
    const payload: unknown = await response.json().catch(() => null);

    if (!response.ok) {
      const error = (payload as ApiErrorBody | null)?.error;
      throw new HttpError(
        response.status,
        error?.code ?? 'HTTP_ERROR',
        error?.message ?? response.statusText,
        error?.details ?? [],
      );
    }

    return payload as T;
  }
}
