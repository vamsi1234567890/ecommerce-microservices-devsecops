const Payment = require('../models/payment.model');
const WebhookEvent = require('../models/webhook-event.model');
const PaymentAuditLog = require('../models/payment-audit-log.model');
const { getOutboxModel, createEvent, ConflictError, NotFoundError } = require('@ecommerce/shared');
const { EVENT_TYPES } = require('@ecommerce/contracts');

const Outbox = getOutboxModel('PaymentOutboxEvent');

async function addOutbox(event) {
  await Outbox.create({ eventId: event.eventId, eventType: event.eventType, payload: event });
}

async function createPayment({ orderId, amount, currency, correlationId }) {
  const existing = await Payment.findOne({ orderId });
  if (existing) return existing;
  const payment = await Payment.create({ orderId, amount, currency });
  await PaymentAuditLog.create({ paymentId: payment.id, orderId, action: 'create', status: payment.status, correlationId });
  await addOutbox(createEvent({ eventType: EVENT_TYPES.PAYMENT_CREATED, producer: 'payment-service', correlationId, data: { orderId, paymentId: payment.id, amount } }));
  return payment;
}

async function markPayment({ paymentId, succeeded, reason, correlationId, providerEventId }) {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw new NotFoundError('Payment not found');
  if (providerEventId) {
    try {
      await WebhookEvent.create({ providerEventId, paymentId, eventType: succeeded ? 'payment.succeeded' : 'payment.failed', processedAt: new Date() });
    } catch (error) {
      if (error.code === 11000) return payment;
      throw error;
    }
  }
  if (payment.status === 'succeeded' || payment.status === 'failed') return payment;
  payment.status = succeeded ? 'succeeded' : 'failed';
  payment.failureReason = succeeded ? undefined : reason || 'mock failure';
  await payment.save();
  await PaymentAuditLog.create({ paymentId, orderId: payment.orderId, action: succeeded ? 'succeed' : 'fail', status: payment.status, correlationId });
  await addOutbox(createEvent({
    eventType: succeeded ? EVENT_TYPES.PAYMENT_SUCCEEDED : EVENT_TYPES.PAYMENT_FAILED,
    producer: 'payment-service',
    correlationId,
    data: succeeded
      ? { orderId: payment.orderId, paymentId: payment.id, amount: payment.amount }
      : { orderId: payment.orderId, paymentId: payment.id, reason: payment.failureReason },
  }));
  return payment;
}

async function refund({ paymentId, amount, correlationId }) {
  const payment = await Payment.findById(paymentId);
  if (!payment) throw new NotFoundError('Payment not found');
  if (payment.status !== 'succeeded') throw new ConflictError('Only succeeded payments can be refunded');
  payment.status = 'refunded';
  await payment.save();
  await PaymentAuditLog.create({ paymentId, orderId: payment.orderId, action: 'refund', status: payment.status, correlationId });
  await addOutbox(createEvent({ eventType: EVENT_TYPES.PAYMENT_REFUNDED, producer: 'payment-service', correlationId, data: { orderId: payment.orderId, paymentId: payment.id, refundId: `ref_${payment.id}`, amount: amount || payment.amount } }));
  return payment;
}

module.exports = { createPayment, markPayment, refund };
