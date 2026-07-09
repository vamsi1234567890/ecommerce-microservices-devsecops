const Order = require('../models/order.model');
const OrderEvent = require('../models/order-event.model');
const clients = require('../clients/service.clients');
const { ConflictError, createEvent, getOutboxModel } = require('@ecommerce/shared');
const { EVENT_TYPES } = require('@ecommerce/contracts');

const Outbox = getOutboxModel('OrderOutboxEvent');

async function addOutbox(event) {
  await Outbox.create({ eventId: event.eventId, eventType: event.eventType, payload: event });
}

async function recalculateItems(cart, correlationId) {
  const items = [];
  for (const item of cart.items) {
    const response = await clients.product.get(`/products/${item.productId}`, { correlationId });
    const product = response.data.product;
    items.push({ productId: item.productId, sku: product.sku, name: product.name, quantity: item.quantity, unitPrice: product.price });
  }
  return items;
}

async function createOrder({ userId, currency, correlationId }) {
  const cartResponse = await clients.cart.get('/cart', { correlationId, headers: { 'x-user-id': userId } });
  const cart = cartResponse.data.cart;
  if (!cart.items?.length) throw new ConflictError('Cart is empty');
  const items = await recalculateItems(cart, correlationId);
  const totalAmount = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const order = await Order.create({ userId, items, totalAmount, currency, status: 'pending' });
  await OrderEvent.create({ orderId: order.id, type: 'ORDER_CREATED', data: { totalAmount }, correlationId });
  await addOutbox(createEvent({ eventType: EVENT_TYPES.ORDER_CREATED, producer: 'order-service', correlationId, data: { orderId: order.id, userId, items, totalAmount } }));
  try {
    const reservationResponse = await clients.inventory.post('/inventory/reserve', { orderId: order.id, items: items.map(({ productId, quantity }) => ({ productId, quantity })) }, { correlationId });
    order.status = 'pending_payment';
    order.reservationId = reservationResponse.data.reservation._id || reservationResponse.data.reservation.id;
    await order.save();
    await addOutbox(createEvent({ eventType: EVENT_TYPES.ORDER_PENDING_PAYMENT, producer: 'order-service', correlationId, data: { orderId: order.id, reservationId: order.reservationId, totalAmount } }));
    const paymentResponse = await clients.payment.post('/payments/create', { orderId: order.id, amount: totalAmount, currency }, { correlationId, headers: { 'idempotency-key': `${order.id}:payment` } });
    order.paymentId = paymentResponse.data.payment._id || paymentResponse.data.payment.id;
    await order.save();
    return order;
  } catch (error) {
    order.status = 'failed';
    order.failureReason = error.message;
    await order.save();
    await addOutbox(createEvent({ eventType: EVENT_TYPES.ORDER_FAILED, producer: 'order-service', correlationId, data: { orderId: order.id, reason: error.message } }));
    throw error;
  }
}

async function handlePaymentSucceeded(event) {
  const order = await Order.findById(event.data.orderId);
  if (!order || order.status === 'confirmed') return order;
  order.status = 'confirmed';
  order.paymentId = event.data.paymentId;
  await clients.inventory.post('/inventory/deduct', { orderId: order.id }, { correlationId: event.correlationId });
  await order.save();
  await addOutbox(createEvent({ eventType: EVENT_TYPES.ORDER_CONFIRMED, producer: 'order-service', correlationId: event.correlationId, causationId: event.eventId, data: { orderId: order.id, userId: order.userId, paymentId: order.paymentId } }));
  return order;
}

async function handlePaymentFailed(event) {
  const order = await Order.findById(event.data.orderId);
  if (!order || order.status === 'failed') return order;
  order.status = 'failed';
  order.failureReason = event.data.reason;
  await clients.inventory.post('/inventory/release', { orderId: order.id }, { correlationId: event.correlationId });
  await order.save();
  await addOutbox(createEvent({ eventType: EVENT_TYPES.ORDER_FAILED, producer: 'order-service', correlationId: event.correlationId, causationId: event.eventId, data: { orderId: order.id, reason: event.data.reason } }));
  return order;
}

module.exports = { createOrder, handlePaymentSucceeded, handlePaymentFailed };
