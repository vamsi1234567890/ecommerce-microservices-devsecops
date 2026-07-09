const { z, loadEnv } = require('@ecommerce/shared');
module.exports = loadEnv(z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  SERVICE_NAME: z.string().default('cart-service'),
  PORT: z.coerce.number().int().positive().default(3003),
  LOG_LEVEL: z.string().default('info'),
  MONGODB_URI: z.string().url().default('mongodb://localhost:27017/cart_db'),
  PRODUCT_SERVICE_URL: z.string().url().default('http://localhost:3002'),
  INTERNAL_SERVICE_TOKEN: z.string().min(16),
}));
