import type { ApiResponse } from '../models/api';
import type { HttpClient } from './http/HttpClient';

/**
 * Generic CRUD for one REST resource. A concrete service only passes its URL and adds its
 * own extra methods. The methods map 1:1 to the REST endpoints and unwrap the { data } envelope.
 * (Once pagination exists, getAll will return { items, meta }.)
 */
export abstract class CrudService<T, TInput> {
  protected readonly http: HttpClient;
  protected readonly resourceUrl: string;

  protected constructor(http: HttpClient, resourceUrl: string) {
    this.http = http;
    this.resourceUrl = resourceUrl;
  }

  async getAll(): Promise<T[]> {
    return (await this.http.get<ApiResponse<T[]>>(this.resourceUrl)).data;
  }

  async getById(id: number): Promise<T> {
    return (await this.http.get<ApiResponse<T>>(this.itemUrl(id))).data;
  }

  async create(input: TInput): Promise<T> {
    return (await this.http.post<ApiResponse<T>>(this.resourceUrl, input)).data;
  }

  /** PUT - replaces every field */
  async update(id: number, input: TInput): Promise<T> {
    return (await this.http.put<ApiResponse<T>>(this.itemUrl(id), input)).data;
  }

  /** PATCH - changes only the given fields */
  async patch(id: number, input: Partial<TInput>): Promise<T> {
    return (await this.http.patch<ApiResponse<T>>(this.itemUrl(id), input)).data;
  }

  remove(id: number): Promise<void> {
    return this.http.delete(this.itemUrl(id));
  }

  protected itemUrl(id: number): string {
    return `${this.resourceUrl}/${id}`;
  }
}
