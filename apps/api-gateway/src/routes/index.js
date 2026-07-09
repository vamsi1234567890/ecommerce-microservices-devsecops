const express = require('express');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');
const env = require('../config/env');
const { forward } = require('../clients/proxy');
const { authenticate, requireRole } = require('../middlewares/auth');

const router = express.Router();
const openapi = YAML.load(path.join(__dirname, '../../openapi.yaml'));

router.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

router.post('/api/v1/auth/register', (req, res, next) => forward(req, res, next, { baseURL: env.AUTH_SERVICE_URL, path: '/auth/register' }));
router.post('/api/v1/auth/login', (req, res, next) => forward(req, res, next, { baseURL: env.AUTH_SERVICE_URL, path: '/auth/login' }));
router.post('/api/v1/auth/refresh-token', (req, res, next) => forward(req, res, next, { baseURL: env.AUTH_SERVICE_URL, path: '/auth/refresh-token' }));

router.get('/api/v1/products', (req, res, next) => forward(req, res, next, { baseURL: env.PRODUCT_SERVICE_URL, path: '/products' }));
router.get('/api/v1/products/slug/:slug', (req, res, next) => forward(req, res, next, { baseURL: env.PRODUCT_SERVICE_URL, path: `/products/slug/${req.params.slug}` }));
router.get('/api/v1/products/:id', (req, res, next) => forward(req, res, next, { baseURL: env.PRODUCT_SERVICE_URL, path: `/products/${req.params.id}` }));
router.get('/api/v1/categories', (req, res, next) => forward(req, res, next, { baseURL: env.PRODUCT_SERVICE_URL, path: '/categories' }));
router.get('/api/v1/inventory/:productId', (req, res, next) => forward(req, res, next, { baseURL: env.INVENTORY_SERVICE_URL, path: `/inventory/${req.params.productId}` }));

router.use('/api/v1/cart', authenticate);
router.get('/api/v1/cart', (req, res, next) => forward(req, res, next, { baseURL: env.CART_SERVICE_URL, path: '/cart' }));
router.post('/api/v1/cart/items', (req, res, next) => forward(req, res, next, { baseURL: env.CART_SERVICE_URL, path: '/cart/items' }));
router.patch('/api/v1/cart/items/:productId', (req, res, next) => forward(req, res, next, { baseURL: env.CART_SERVICE_URL, path: `/cart/items/${req.params.productId}` }));
router.delete('/api/v1/cart/items/:productId', (req, res, next) => forward(req, res, next, { baseURL: env.CART_SERVICE_URL, path: `/cart/items/${req.params.productId}` }));
router.delete('/api/v1/cart', (req, res, next) => forward(req, res, next, { baseURL: env.CART_SERVICE_URL, path: '/cart' }));

router.use('/api/v1/orders', authenticate);
router.post('/api/v1/orders', (req, res, next) => forward(req, res, next, { baseURL: env.ORDER_SERVICE_URL, path: '/orders' }));
router.get('/api/v1/orders', (req, res, next) => forward(req, res, next, { baseURL: env.ORDER_SERVICE_URL, path: '/orders' }));
router.get('/api/v1/orders/:id', (req, res, next) => forward(req, res, next, { baseURL: env.ORDER_SERVICE_URL, path: `/orders/${req.params.id}` }));
router.post('/api/v1/orders/:id/cancel', (req, res, next) => forward(req, res, next, { baseURL: env.ORDER_SERVICE_URL, path: `/orders/${req.params.id}/cancel` }));

router.post('/api/v1/payments/mock/success', authenticate, (req, res, next) => forward(req, res, next, { baseURL: env.PAYMENT_SERVICE_URL, path: '/payments/mock/success' }));
router.post('/api/v1/payments/mock/fail', authenticate, (req, res, next) => forward(req, res, next, { baseURL: env.PAYMENT_SERVICE_URL, path: '/payments/mock/fail' }));
router.post('/api/v1/payments/webhook', (req, res, next) => forward(req, res, next, { baseURL: env.PAYMENT_SERVICE_URL, path: '/payments/webhook' }));
router.post('/api/v1/payments/:id/refund', authenticate, (req, res, next) => forward(req, res, next, { baseURL: env.PAYMENT_SERVICE_URL, path: `/payments/${req.params.id}/refund` }));

router.use('/api/v1/admin', authenticate, requireRole('admin'));
router.all('/api/v1/admin/products*', (req, res, next) => forward(req, res, next, { baseURL: env.PRODUCT_SERVICE_URL, path: req.originalUrl.replace('/api/v1', '') }));
router.all('/api/v1/admin/categories*', (req, res, next) => forward(req, res, next, { baseURL: env.PRODUCT_SERVICE_URL, path: req.originalUrl.replace('/api/v1', '') }));
router.all('/api/v1/admin/inventory*', (req, res, next) => forward(req, res, next, { baseURL: env.INVENTORY_SERVICE_URL, path: req.originalUrl.replace('/api/v1', '') }));
router.all('/api/v1/admin/orders*', (req, res, next) => forward(req, res, next, { baseURL: env.ORDER_SERVICE_URL, path: req.originalUrl.replace('/api/v1', '') }));
router.all('/api/v1/admin/payments*', (req, res, next) => forward(req, res, next, { baseURL: env.PAYMENT_SERVICE_URL, path: req.originalUrl.replace('/api/v1', '') }));
router.all('/api/v1/admin/users*', (req, res, next) => forward(req, res, next, { baseURL: env.AUTH_SERVICE_URL, path: req.originalUrl.replace('/api/v1/admin', '/auth/admin') }));
router.all('/api/v1/admin/notifications*', (req, res, next) => forward(req, res, next, { baseURL: env.NOTIFICATION_SERVICE_URL, path: req.originalUrl.replace('/api/v1', '') }));
router.all('/api/v1/notifications*', authenticate, requireRole('admin'), (req, res, next) => forward(req, res, next, { baseURL: env.NOTIFICATION_SERVICE_URL, path: req.originalUrl.replace('/api/v1', '') }));

module.exports = router;
