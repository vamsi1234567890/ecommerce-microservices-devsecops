const { z } = require('@ecommerce/shared');
const item = z.object({ productId: z.string().min(1), quantity: z.number().int().positive() });
const reserveSchema = z.object({ orderId: z.string().min(1), items: z.array(item).min(1) });
const reservationSchema = z.object({ orderId: z.string().min(1) });
const stockSchema = z.object({ available: z.number().int().nonnegative(), lowStockThreshold: z.number().int().nonnegative().optional() });
module.exports = { reserveSchema, reservationSchema, stockSchema };
