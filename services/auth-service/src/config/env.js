const { z, loadEnv } = require('@ecommerce/shared');

module.exports = loadEnv(
  z.object({
    NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
    SERVICE_NAME: z.string().default('auth-service'),
    PORT: z.coerce.number().int().positive().default(3001),
    LOG_LEVEL: z.string().default('info'),
    MONGODB_URI: z.string().url().default('mongodb://localhost:27017/auth_db'),
    REDIS_URL: z.string().url().optional(),
    JWT_ACCESS_SECRET: z.string().min(16),
    JWT_REFRESH_SECRET: z.string().min(16),
    INTERNAL_SERVICE_TOKEN: z.string().min(16),
    ACCESS_TOKEN_TTL: z.string().default('15m'),
    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().positive().default(30),
    FIRST_USER_ADMIN: z.coerce.boolean().default(true),
  }),
);
