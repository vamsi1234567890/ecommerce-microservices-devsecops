const { z } = require('@ecommerce/shared');
const createOrderSchema = z.object({ currency: z.string().length(3).default('USD') });
const orderStatusSchema = z.object({
  status: z.enum(['pending', 'pending_payment', 'confirmed', 'failed', 'cancelled']),
});
module.exports = { createOrderSchema, orderStatusSchema };
