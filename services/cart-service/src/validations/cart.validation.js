const { z } = require('@ecommerce/shared');
const addItemSchema = z.object({ productId: z.string().min(1), quantity: z.number().int().positive().max(100) });
const updateItemSchema = z.object({ quantity: z.number().int().positive().max(100) });
module.exports = { addItemSchema, updateItemSchema };
