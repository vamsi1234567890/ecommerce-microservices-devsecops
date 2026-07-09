const Stock = require('../models/stock.model');
const service = require('../services/inventory.service');
const { NotFoundError } = require('@ecommerce/shared');

async function getStock(req, res, next) {
  try {
    const stock = await Stock.findOne({ productId: req.params.productId }).lean();
    if (!stock) throw new NotFoundError('Stock not found');
    res.json({ stock });
  } catch (error) {
    next(error);
  }
}

async function reserve(req, res, next) {
  try {
    res.status(201).json({ reservation: await service.reserve({ ...req.body, correlationId: req.correlationId }) });
  } catch (error) {
    next(error);
  }
}

async function release(req, res, next) {
  try {
    res.json({ reservation: await service.release({ orderId: req.body.orderId, correlationId: req.correlationId }) });
  } catch (error) {
    next(error);
  }
}

async function deduct(req, res, next) {
  try {
    res.json({ reservation: await service.deduct({ orderId: req.body.orderId, correlationId: req.correlationId }) });
  } catch (error) {
    next(error);
  }
}

async function upsertStock(req, res, next) {
  try {
    const stock = await Stock.findOneAndUpdate({ productId: req.params.productId }, req.body, { new: true, upsert: true, runValidators: true });
    res.json({ stock });
  } catch (error) {
    next(error);
  }
}

async function adminList(_req, res, next) {
  try {
    res.json({ stock: await Stock.find().limit(100).lean() });
  } catch (error) {
    next(error);
  }
}

module.exports = { getStock, reserve, release, deduct, upsertStock, adminList };
