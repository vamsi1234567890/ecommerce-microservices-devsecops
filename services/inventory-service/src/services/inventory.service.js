const Stock = require('../models/stock.model');
const Reservation = require('../models/reservation.model');
const InventoryLog = require('../models/inventory-log.model');
const { ConflictError, NotFoundError, createEvent, publishEvent } = require('@ecommerce/shared');
const { EVENT_TYPES } = require('@ecommerce/contracts');
const queue = require('../config/redis')();

async function reserve({ orderId, items, correlationId }) {
  const existing = await Reservation.findOne({ orderId });
  if (existing) return existing;
  const touched = [];
  for (const item of items) {
    const stock = await Stock.findOneAndUpdate(
      { productId: item.productId, available: { $gte: item.quantity } },
      { $inc: { available: -item.quantity, reserved: item.quantity } },
      { new: true },
    );
    if (!stock) {
      for (const rollback of touched) await Stock.updateOne({ productId: rollback.productId }, { $inc: { available: rollback.quantity, reserved: -rollback.quantity } });
      throw new ConflictError(`Insufficient stock for ${item.productId}`);
    }
    touched.push(item);
    await InventoryLog.create({ productId: item.productId, orderId, action: 'reserve', quantity: item.quantity, correlationId });
  }
  const reservation = await Reservation.create({ orderId, items, expiresAt: new Date(Date.now() + 15 * 60 * 1000) });
  if (queue) await publishEvent({ queue, event: createEvent({ eventType: EVENT_TYPES.INVENTORY_RESERVED, producer: 'inventory-service', correlationId, data: { orderId, reservationId: reservation.id, items } }) });
  return reservation;
}

async function release({ orderId, correlationId }) {
  const reservation = await Reservation.findOne({ orderId });
  if (!reservation) throw new NotFoundError('Reservation not found');
  if (reservation.status !== 'reserved') return reservation;
  for (const item of reservation.items) {
    await Stock.updateOne({ productId: item.productId }, { $inc: { available: item.quantity, reserved: -item.quantity } });
    await InventoryLog.create({ productId: item.productId, orderId, action: 'release', quantity: item.quantity, correlationId });
  }
  reservation.status = 'released';
  await reservation.save();
  if (queue) await publishEvent({ queue, event: createEvent({ eventType: EVENT_TYPES.INVENTORY_RELEASED, producer: 'inventory-service', correlationId, data: { orderId, reservationId: reservation.id } }) });
  return reservation;
}

async function deduct({ orderId, correlationId }) {
  const reservation = await Reservation.findOne({ orderId });
  if (!reservation) throw new NotFoundError('Reservation not found');
  if (reservation.status === 'deducted') return reservation;
  if (reservation.status !== 'reserved') throw new ConflictError('Reservation cannot be deducted');
  for (const item of reservation.items) {
    await Stock.updateOne({ productId: item.productId }, { $inc: { reserved: -item.quantity } });
    await InventoryLog.create({ productId: item.productId, orderId, action: 'deduct', quantity: item.quantity, correlationId });
  }
  reservation.status = 'deducted';
  await reservation.save();
  if (queue) await publishEvent({ queue, event: createEvent({ eventType: EVENT_TYPES.INVENTORY_DEDUCTED, producer: 'inventory-service', correlationId, data: { orderId, reservationId: reservation.id } }) });
  return reservation;
}

module.exports = { reserve, release, deduct };
