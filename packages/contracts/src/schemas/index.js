const { z } = require('zod');

const idempotencyKeyHeaderSchema = z.string().min(8).max(256);
const correlationHeadersSchema = z.object({
  'x-request-id': z.string().optional(),
  'x-correlation-id': z.string().optional(),
});

module.exports = { idempotencyKeyHeaderSchema, correlationHeadersSchema };
