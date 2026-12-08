import { productService } from '../services/product.service.js';
import { created, noContent, ok } from '../utils/response.js';
import { readProductImage } from '../validators/productImage.js';

// Thin layer: read the (already validated) request, call the service, send the response.
// No business logic, no SQL. Express 5 forwards errors of async handlers to the error handler.
export const productController = {
  async list(req, res) {
    ok(res, await productService.list());
  },

  async getById(req, res) {
    ok(res, await productService.getById(req.params.id));
  },

  async create(req, res) {
    created(res, await productService.create(req.body));
  },

  async update(req, res) {
    ok(res, await productService.update(req.params.id, req.body));
  },

  async remove(req, res) {
    await productService.remove(req.params.id);
    noContent(res);
  },

  async getImage(req, res) {
    const { mediaType, imageData } = await productService.getImage(req.params.id);
    res.set({ 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-cache' })
      .type(mediaType).send(imageData);
  },

  async saveImage(req, res) {
    const image = readProductImage(req.get('Content-Type'), req.body);
    await productService.saveImage(req.params.id, image);
    noContent(res);
  },

  async removeImage(req, res) {
    await productService.removeImage(req.params.id);
    noContent(res);
  },
};
