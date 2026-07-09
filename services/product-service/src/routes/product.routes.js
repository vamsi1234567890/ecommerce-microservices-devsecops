const express = require('express');
const { validate, requireInternalServiceToken } = require('@ecommerce/shared');
const { productInput, productPatchInput, categoryInput } = require('../validations/product.validation');
const controller = require('../controllers/product.controller');

const router = express.Router();
router.get('/products', controller.listProducts);
router.get('/products/slug/:slug', controller.getBySlug);
router.get('/products/:id', controller.getProduct);
router.get('/categories', controller.listCategories);
router.post('/admin/products', requireInternalServiceToken(), validate(productInput), controller.createProduct);
router.patch('/admin/products/:id', requireInternalServiceToken(), validate(productPatchInput), controller.updateProduct);
router.delete('/admin/products/:id', requireInternalServiceToken(), controller.deleteProduct);
router.post('/admin/categories', requireInternalServiceToken(), validate(categoryInput), controller.createCategory);
module.exports = router;
