const { z, loadEnv } = require('@ecommerce/shared');
module.exports = loadEnv(z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  SERVICE_NAME: z.string().default('order-service'),
  PORT: z.coerce.number().int().positive().default(3005),
  LOG_LEVEL: z.string().default('info'),
  MONGODB_URI: z.string().url().default('mongodb://localhost:27017/order_db'),
  REDIS_URL: z.string().url().optional(),
  INTERNAL_SERVICE_TOKEN: z.string().min(16),
  CART_SERVICE_URL: z.string().url().default('http://localhost:3003'),
  PRODUCT_SERVICE_URL: z.string().url().default('http://localhost:3002'),
  INVENTORY_SERVICE_URL: z.string().url().default('http://localhost:3004'),
  PAYMENT_SERVICE_URL: z.string().url().default('http://localhost:3006'),
}));
