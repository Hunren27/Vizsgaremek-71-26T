import type { ApiErrorBody } from '../../models/api';
import { HttpError } from './HttpError';

export const AUTH_TOKEN_KEY = 'webshop_auth_token';

/**
 * Base of all communication with the backend: base URL, body encoding and one error type
 * for every failure. File uploads pass a Blob; normal requests use JSON.
 * A caller can supply headers for a client scoped to a single tool or session.
 */
export class HttpClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string, private readonly headers: Readonly<Record<string, string>> = {}) {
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
    const headers: Record<string, string> = { ...this.headers, Accept: 'application/json' };
    const hasBody = body !== undefined;
    const token = localStorage.getItem(AUTH_TOKEN_KEY);
    if (token && !headers.Authorization) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    const isFile = body instanceof Blob;
    let response: Response;

    try {
      response = await fetch(this.baseUrl + url, {
        method,
        headers: hasBody ? { ...headers, 'Content-Type': isFile ? body.type : 'application/json' } : headers,
        body: isFile ? body : JSON.stringify(body),
      });
    } catch {
      throw new HttpError(0, 'NETWORK_ERROR', 'Could not reach the server');
    }

    if (response.status === 204) {
      return undefined as T;
    }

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
