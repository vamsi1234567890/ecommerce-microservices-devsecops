const { z } = require('@ecommerce/shared');

const registerSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(12).max(128),
});

const loginSchema = registerSchema;
const refreshSchema = z.object({ refreshToken: z.string().min(20) });
const verifySchema = z.object({ token: z.string().min(20) });

module.exports = { registerSchema, loginSchema, refreshSchema, verifySchema };
