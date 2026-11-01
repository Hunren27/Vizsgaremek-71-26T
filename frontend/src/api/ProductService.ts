import type { Product, ProductInput } from '../models/Product';
import { CrudService } from './CrudService';
import type { HttpClient } from './http/HttpClient';

// Everything CRUD comes from CrudService; product-only calls (getFeatured, uploadImage, ...) go here later
export class ProductService extends CrudService<Product, ProductInput> {
  constructor(http: HttpClient) {
    super(http, '/products');
  }
}
