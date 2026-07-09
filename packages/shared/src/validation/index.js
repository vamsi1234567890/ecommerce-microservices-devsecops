const { z } = require('zod');
const { ValidationError } = require('../errors');

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid MongoDB ObjectId');
const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(new ValidationError('Validation failed', result.error.flatten()));
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = { z, objectIdSchema, paginationSchema, validate };
