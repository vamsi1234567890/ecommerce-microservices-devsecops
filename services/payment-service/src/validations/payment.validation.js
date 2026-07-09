const { z } = require('@ecommerce/shared');
const createPaymentSchema = z.object({ orderId: z.string().min(1), amount: z.number().int().nonnegative(), currency: z.string().length(3).default('USD') });
const mockPaymentSchema = z.object({ paymentId: z.string().min(1), reason: z.string().optional() });
const webhookSchema = z.object({ providerEventId: z.string().min(1), paymentId: z.string().min(1), eventType: z.enum(['payment.succeeded', 'payment.failed']), reason: z.string().optional() });
const refundSchema = z.object({ amount: z.number().int().positive().optional() });
module.exports = { createPaymentSchema, mockPaymentSchema, webhookSchema, refundSchema };
