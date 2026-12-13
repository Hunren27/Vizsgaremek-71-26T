import type { ApiErrorBody } from '../../models/api';
import { HttpError } from './HttpError';

export const AUTH_TOKEN_KEY = 'webshop_auth_token';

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
    const token = localStorage.getItem(AUTH_TOKEN_KEY);

    const headers: Record<string, string> = {
      Accept: 'application/json',
    };

    if (hasBody) {
      headers['Content-Type'] = 'application/json';
    }

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    let response: Response;

    try {
      response = await fetch(this.baseUrl + url, {
        method,
        headers,
        body: hasBody ? JSON.stringify(body) : undefined,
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
