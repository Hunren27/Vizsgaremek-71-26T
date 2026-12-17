import { pool } from '../config/db.js';
import { BaseRepository } from './base.repository.js';

class ProductRepository extends BaseRepository {
  constructor() {
    super('products', ['name', 'description', 'price', 'stock'], {
      readableColumns: [
        'id', 'name', 'description', 'price', 'stock', 'created_at', 'updated_at',
        '(SELECT media_type FROM product_images WHERE product_id = products.id) AS image_type',
      ],
    });
  }

  async findImage(id) {
    const [rows] = await pool.execute(
      'SELECT media_type AS mediaType, image_data AS imageData FROM product_images WHERE product_id = ?',
      [id],
    );
    return rows[0] ?? null;
  }

  async saveImage(id, { mediaType, imageData }) {
    await pool.execute(
      `INSERT INTO product_images (product_id, media_type, image_data) VALUES (?, ?, ?) AS incoming
       ON DUPLICATE KEY UPDATE media_type = incoming.media_type, image_data = incoming.image_data`,
      [id, mediaType, imageData],
    );
  }

  async deleteImage(id) {
    const [result] = await pool.execute('DELETE FROM product_images WHERE product_id = ?', [id]);
    return result.affectedRows;
  }
}

export const productRepository = new ProductRepository();
