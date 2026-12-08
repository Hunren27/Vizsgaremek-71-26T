import { raw, Router } from 'express';
import { productController } from '../controllers/product.controller.js';
import { validate } from '../middlewares/validate.js';
import { idParamSchema } from '../validators/common.schemas.js';
import { productPatchSchema, productSchema } from '../validators/product.schemas.js';
import { PRODUCT_IMAGE_MEDIA_TYPES } from '../validators/productImage.js';

// Mounted at /api/v1/products. Authentication / admin checks come later.
export const productRouter = Router();
const imageBody = raw({ type: PRODUCT_IMAGE_MEDIA_TYPES, limit: '2mb', inflate: false });

productRouter.get('/', productController.list);
productRouter.get('/:id/image', validate({ params: idParamSchema }), productController.getImage);
productRouter.put('/:id/image', validate({ params: idParamSchema }), imageBody, productController.saveImage);
productRouter.delete('/:id/image', validate({ params: idParamSchema }), productController.removeImage);
productRouter.get('/:id', validate({ params: idParamSchema }), productController.getById);
productRouter.post('/', validate({ body: productSchema }), productController.create);
productRouter.put('/:id', validate({ params: idParamSchema, body: productSchema }), productController.update);
productRouter.patch('/:id', validate({ params: idParamSchema, body: productPatchSchema }), productController.update);
productRouter.delete('/:id', validate({ params: idParamSchema }), productController.remove);
