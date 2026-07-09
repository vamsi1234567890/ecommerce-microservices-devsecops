const Order = require('../models/order.model');
const checkout = require('../services/checkout.service');
const { resolveIdempotency, createMongooseIdempotencyStore, NotFoundError, ForbiddenError } = require('@ecommerce/shared');

async function createOrder(req, res, next) {
  try {
    const key = req.get('idempotency-key');
    if (!key) return res.status(400).json({ error: { code: 'IDEMPOTENCY_KEY_REQUIRED', message: 'Idempotency-Key header is required', correlationId: req.correlationId } });
    const result = await resolveIdempotency({
      store: createMongooseIdempotencyStore(),
      key,
      body: req.body,
      handler: async () => ({ statusCode: 201, body: { order: await checkout.createOrder({ userId: req.get('x-user-id'), currency: req.body.currency, correlationId: req.correlationId }) } }),
    });
    res.status(result.statusCode).json(result.response);
  } catch (error) {
    next(error);
  }
}

async function listOrders(req, res, next) {
  try {
    res.json({ orders: await Order.find({ userId: req.get('x-user-id') }).lean() });
  } catch (error) {
    next(error);
  }
}

async function getOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) throw new NotFoundError('Order not found');
    if (order.userId !== req.get('x-user-id')) throw new ForbiddenError('Cannot access another user order');
    res.json({ order });
  } catch (error) {
    next(error);
  }
}

async function cancelOrder(req, res, next) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) throw new NotFoundError('Order not found');
    if (order.userId !== req.get('x-user-id')) throw new ForbiddenError('Cannot cancel another user order');
    order.status = 'cancelled';
    await order.save();
    res.json({ order });
  } catch (error) {
    next(error);
  }
}

async function adminOrders(_req, res, next) {
  try {
    res.json({ orders: await Order.find().limit(100).lean() });
  } catch (error) {
    next(error);
  }
}

async function adminStatus(req, res, next) {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) throw new NotFoundError('Order not found');
    res.json({ order });
  } catch (error) {
    next(error);
  }
}

module.exports = { createOrder, listOrders, getOrder, cancelOrder, adminOrders, adminStatus };
