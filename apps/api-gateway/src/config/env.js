const { z, loadEnv } = require('@ecommerce/shared');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  SERVICE_NAME: z.string().default('api-gateway'),
  PORT: z.coerce.number().int().positive().default(8080),
  LOG_LEVEL: z.string().default('info'),
  JWT_ACCESS_SECRET: z.string().min(16),
  INTERNAL_SERVICE_TOKEN: z.string().min(16),
  CORS_ORIGINS: z.string().default(''),
  AUTH_SERVICE_URL: z.string().url().default('http://localhost:3001'),
  PRODUCT_SERVICE_URL: z.string().url().default('http://localhost:3002'),
  CART_SERVICE_URL: z.string().url().default('http://localhost:3003'),
  INVENTORY_SERVICE_URL: z.string().url().default('http://localhost:3004'),
  ORDER_SERVICE_URL: z.string().url().default('http://localhost:3005'),
  PAYMENT_SERVICE_URL: z.string().url().default('http://localhost:3006'),
  NOTIFICATION_SERVICE_URL: z.string().url().default('http://localhost:3007'),
});

module.exports = loadEnv(envSchema);
