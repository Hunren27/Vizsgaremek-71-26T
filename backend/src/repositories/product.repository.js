import { BaseRepository } from './base.repository.js';

// All CRUD comes from BaseRepository; product-specific queries (search, stock changes, ...)
// will be added here later.
class ProductRepository extends BaseRepository {
  constructor() {
    super('products', ['name', 'description', 'price', 'stock', 'image_url']);
  }
}

export const productRepository = new ProductRepository();
