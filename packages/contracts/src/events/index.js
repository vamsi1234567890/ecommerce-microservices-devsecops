const { z } = require('zod');

const EVENT_TYPES = Object.freeze({
  USER_REGISTERED: 'USER_REGISTERED',
  PRODUCT_CREATED: 'PRODUCT_CREATED',
  PRODUCT_UPDATED: 'PRODUCT_UPDATED',
  CART_CHECKED_OUT: 'CART_CHECKED_OUT',
  ORDER_CREATED: 'ORDER_CREATED',
  ORDER_PENDING_PAYMENT: 'ORDER_PENDING_PAYMENT',
  INVENTORY_RESERVED: 'INVENTORY_RESERVED',
  INVENTORY_RESERVATION_FAILED: 'INVENTORY_RESERVATION_FAILED',
  INVENTORY_RELEASED: 'INVENTORY_RELEASED',
  INVENTORY_DEDUCTED: 'INVENTORY_DEDUCTED',
  LOW_STOCK_DETECTED: 'LOW_STOCK_DETECTED',
  PAYMENT_CREATED: 'PAYMENT_CREATED',
  PAYMENT_SUCCEEDED: 'PAYMENT_SUCCEEDED',
  PAYMENT_FAILED: 'PAYMENT_FAILED',
  PAYMENT_REFUNDED: 'PAYMENT_REFUNDED',
  ORDER_CONFIRMED: 'ORDER_CONFIRMED',
  ORDER_FAILED: 'ORDER_FAILED',
  ORDER_CANCELLED: 'ORDER_CANCELLED',
  NOTIFICATION_REQUESTED: 'NOTIFICATION_REQUESTED',
  NOTIFICATION_SENT: 'NOTIFICATION_SENT',
  NOTIFICATION_FAILED: 'NOTIFICATION_FAILED',
});

const baseEventSchema = z.object({
  eventId: z.string().regex(/^evt_[\w-]+$/),
  eventType: z.nativeEnum(EVENT_TYPES),
  version: z.number().int().positive(),
  correlationId: z.string().min(1),
  causationId: z.string().min(1).optional(),
  occurredAt: z.string().datetime(),
  producer: z.string().min(1),
  data: z.record(z.unknown()),
});

const moneyAmountSchema = z.number().int().nonnegative();
const orderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().positive(),
  unitPrice: moneyAmountSchema,
});

const payloadSchemas = {
  [EVENT_TYPES.USER_REGISTERED]: z.object({
    userId: z.string().min(1),
    email: z.string().email(),
  }),
  [EVENT_TYPES.PRODUCT_CREATED]: z.object({
    productId: z.string().min(1),
    sku: z.string().min(1),
    slug: z.string().min(1),
  }),
  [EVENT_TYPES.PRODUCT_UPDATED]: z.object({
    productId: z.string().min(1),
    changedFields: z.array(z.string()).default([]),
  }),
  [EVENT_TYPES.CART_CHECKED_OUT]: z.object({
    userId: z.string().min(1),
    cartId: z.string().min(1),
  }),
  [EVENT_TYPES.ORDER_CREATED]: z.object({
    orderId: z.string().min(1),
    userId: z.string().min(1),
    items: z.array(orderItemSchema).min(1),
    totalAmount: moneyAmountSchema,
  }),
  [EVENT_TYPES.ORDER_PENDING_PAYMENT]: z.object({
    orderId: z.string().min(1),
    reservationId: z.string().min(1),
    totalAmount: moneyAmountSchema,
  }),
  [EVENT_TYPES.INVENTORY_RESERVED]: z.object({
    orderId: z.string().min(1),
    reservationId: z.string().min(1),
    items: z.array(z.object({ productId: z.string().min(1), quantity: z.number().int().positive() })),
  }),
  [EVENT_TYPES.INVENTORY_RESERVATION_FAILED]: z.object({
    orderId: z.string().min(1),
    reason: z.string().min(1),
  }),
  [EVENT_TYPES.INVENTORY_RELEASED]: z.object({
    orderId: z.string().min(1),
    reservationId: z.string().min(1),
  }),
  [EVENT_TYPES.INVENTORY_DEDUCTED]: z.object({
    orderId: z.string().min(1),
    reservationId: z.string().min(1),
  }),
  [EVENT_TYPES.LOW_STOCK_DETECTED]: z.object({
    productId: z.string().min(1),
    available: z.number().int().nonnegative(),
    threshold: z.number().int().nonnegative(),
  }),
  [EVENT_TYPES.PAYMENT_CREATED]: z.object({
    orderId: z.string().min(1),
    paymentId: z.string().min(1),
    amount: moneyAmountSchema,
  }),
  [EVENT_TYPES.PAYMENT_SUCCEEDED]: z.object({
    orderId: z.string().min(1),
    paymentId: z.string().min(1),
    amount: moneyAmountSchema,
  }),
  [EVENT_TYPES.PAYMENT_FAILED]: z.object({
    orderId: z.string().min(1),
    paymentId: z.string().min(1),
    reason: z.string().min(1),
  }),
  [EVENT_TYPES.PAYMENT_REFUNDED]: z.object({
    orderId: z.string().min(1),
    paymentId: z.string().min(1),
    refundId: z.string().min(1),
    amount: moneyAmountSchema,
  }),
  [EVENT_TYPES.ORDER_CONFIRMED]: z.object({
    orderId: z.string().min(1),
    userId: z.string().min(1),
    paymentId: z.string().min(1),
  }),
  [EVENT_TYPES.ORDER_FAILED]: z.object({
    orderId: z.string().min(1),
    reason: z.string().min(1),
  }),
  [EVENT_TYPES.ORDER_CANCELLED]: z.object({
    orderId: z.string().min(1),
    reason: z.string().min(1),
  }),
  [EVENT_TYPES.NOTIFICATION_REQUESTED]: z.object({
    notificationId: z.string().min(1),
    recipientUserId: z.string().min(1),
    template: z.string().min(1),
  }),
  [EVENT_TYPES.NOTIFICATION_SENT]: z.object({
    notificationId: z.string().min(1),
    recipientUserId: z.string().min(1),
  }),
  [EVENT_TYPES.NOTIFICATION_FAILED]: z.object({
    notificationId: z.string().min(1),
    reason: z.string().min(1),
  }),
};

function validateEvent(event) {
  const envelope = baseEventSchema.parse(event);
  const payloadSchema = payloadSchemas[envelope.eventType];
  return {
    ...envelope,
    data: payloadSchema.parse(envelope.data),
  };
}

module.exports = {
  EVENT_TYPES,
  baseEventSchema,
  payloadSchemas,
  validateEvent,
};
