const { z, loadEnv } = require('@ecommerce/shared');
module.exports = loadEnv(z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  SERVICE_NAME: z.string().default('inventory-service'),
  PORT: z.coerce.number().int().positive().default(3004),
  LOG_LEVEL: z.string().default('info'),
  MONGODB_URI: z.string().url().default('mongodb://localhost:27017/inventory_db'),
  REDIS_URL: z.string().url().optional(),
  INTERNAL_SERVICE_TOKEN: z.string().min(16),
  LOW_STOCK_THRESHOLD: z.coerce.number().int().nonnegative().default(5),
}));
