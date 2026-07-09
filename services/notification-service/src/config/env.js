const { z, loadEnv } = require('@ecommerce/shared');
module.exports = loadEnv(z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  SERVICE_NAME: z.string().default('notification-service'),
  PORT: z.coerce.number().int().positive().default(3007),
  LOG_LEVEL: z.string().default('info'),
  MONGODB_URI: z.string().url().default('mongodb://localhost:27017/notification_db'),
  REDIS_URL: z.string().url().optional(),
  INTERNAL_SERVICE_TOKEN: z.string().min(16),
}));
