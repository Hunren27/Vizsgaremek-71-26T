import { productRepository } from '../repositories/product.repository.js';
import { ApiError } from '../utils/ApiError.js';

// Business logic for products. It knows nothing about HTTP (no req / res) and no SQL.
// The repository is passed in, so unit tests can give it a fake one.
export class ProductService {
  constructor(repository) {
    this.repository = repository;
  }

  list() {
    return this.repository.findAll();
  }

  async getById(id) {
    const product = await this.repository.findById(id);
    if (!product) {
      throw ApiError.notFound('Product');
    }
    return product;
  }

  async create(input) {
    const id = await this.repository.create(input);
    return this.repository.findById(id);
  }

  /** Used by PUT (full input) and PATCH (only some fields). */
  async update(id, input) {
    await this.getById(id);
    await this.repository.update(id, input);
    return this.repository.findById(id);
  }

  async getImage(id) {
    const image = await this.repository.findImage(id);
    if (!image) {
      throw ApiError.notFound('Product image');
    }
    return image;
  }

  async saveImage(id, image) {
    try {
      await this.repository.saveImage(id, image);
    } catch (error) {
      if (error.code === 'ER_NO_REFERENCED_ROW_2') {
        throw ApiError.notFound('Product');
      }
      throw error;
    }
  }

  async removeImage(id) {
    if (!(await this.repository.deleteImage(id))) {
      throw ApiError.notFound('Product image');
    }
  }

  // Skeleton: physical delete. The full version switches to a soft delete (is_active = 0),
  // because old orders will reference their products.
  async remove(id) {
    if (!(await this.repository.delete(id))) {
      throw ApiError.notFound('Product');
    }
  }
}

export const productService = new ProductService(productRepository);
