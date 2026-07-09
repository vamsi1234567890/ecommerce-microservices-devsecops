const Payment = require('../models/payment.model');
const service = require('../services/payment.service');
const { resolveIdempotency, createMongooseIdempotencyStore, verifyWebhookSignature, UnauthorizedError } = require('@ecommerce/shared');
const env = require('../config/env');

async function createPayment(req, res, next) {
  try {
    const key = req.get('idempotency-key') || `${req.body.orderId}:payment:create`;
    const result = await resolveIdempotency({
      store: createMongooseIdempotencyStore(),
      key,
      body: req.body,
      handler: async () => ({ statusCode: 201, body: { payment: await service.createPayment({ ...req.body, correlationId: req.correlationId }) } }),
    });
    res.status(result.statusCode).json(result.response);
  } catch (error) {
    next(error);
  }
}

async function mockSuccess(req, res, next) {
  try {
    res.json({ payment: await service.markPayment({ paymentId: req.body.paymentId, succeeded: true, correlationId: req.correlationId }) });
  } catch (error) {
    next(error);
  }
}

async function mockFail(req, res, next) {
  try {
    res.json({ payment: await service.markPayment({ paymentId: req.body.paymentId, succeeded: false, reason: req.body.reason, correlationId: req.correlationId }) });
  } catch (error) {
    next(error);
  }
}

async function webhook(req, res, next) {
  try {
    const valid = verifyWebhookSignature({
      payload: req.body,
      secret: env.WEBHOOK_SECRET,
      timestamp: req.get('x-webhook-timestamp'),
      signature: req.get('x-webhook-signature'),
    });
    if (!valid) throw new UnauthorizedError('Invalid webhook signature');
    const payment = await service.markPayment({
      paymentId: req.body.paymentId,
      succeeded: req.body.eventType === 'payment.succeeded',
      reason: req.body.reason,
      providerEventId: req.body.providerEventId,
      correlationId: req.correlationId,
    });
    res.json({ payment });
  } catch (error) {
    next(error);
  }
}

async function refund(req, res, next) {
  try {
    const key = req.get('idempotency-key') || `${req.params.id}:refund`;
    const result = await resolveIdempotency({
      store: createMongooseIdempotencyStore(),
      key,
      body: req.body,
      handler: async () => ({ statusCode: 200, body: { payment: await service.refund({ paymentId: req.params.id, amount: req.body.amount, correlationId: req.correlationId }) } }),
    });
    res.status(result.statusCode).json(result.response);
  } catch (error) {
    next(error);
  }
}

async function adminPayments(_req, res, next) {
  try {
    res.json({ payments: await Payment.find().limit(100).lean() });
  } catch (error) {
    next(error);
  }
}

module.exports = { createPayment, mockSuccess, mockFail, webhook, refund, adminPayments };
