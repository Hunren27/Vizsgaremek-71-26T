import type { Product, ProductInput } from '../models/Product';
import { CrudService } from './CrudService';
import type { HttpClient } from './http/HttpClient';
import { API_BASE_URL } from '../config';

export class ProductService extends CrudService<Product, ProductInput> {
  constructor(http: HttpClient) {
    super(http, '/products');
  }

  imageUrl(id: number) {
    return `${API_BASE_URL}${this.itemUrl(id)}/image`;
  }

  uploadImage(id: number, file: File) {
    return this.http.put<void>(`${this.itemUrl(id)}/image`, file);
  }

  removeImage(id: number) {
    return this.http.delete(`${this.itemUrl(id)}/image`);
  }
}
