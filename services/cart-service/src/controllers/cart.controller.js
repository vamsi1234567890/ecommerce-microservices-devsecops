const Cart = require('../models/cart.model');
const { getProduct } = require('../clients/product.client');
const { NotFoundError } = require('@ecommerce/shared');

function userId(req) {
  return req.get('x-user-id');
}

async function findOrCreateCart(req) {
  return Cart.findOneAndUpdate(
    { userId: userId(req) },
    { $setOnInsert: { userId: userId(req), expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) } },
    { new: true, upsert: true },
  );
}

async function getCart(req, res, next) {
  try {
    res.json({ cart: await findOrCreateCart(req) });
  } catch (error) {
    next(error);
  }
}

async function addItem(req, res, next) {
  try {
    const product = await getProduct(req.body.productId, req.correlationId);
    const cart = await findOrCreateCart(req);
    const existing = cart.items.find((item) => item.productId === req.body.productId);
    if (existing) existing.quantity += req.body.quantity;
    else cart.items.push({ productId: product._id || product.id, sku: product.sku, name: product.name, quantity: req.body.quantity, priceSnapshot: product.price });
    await cart.save();
    res.status(201).json({ cart });
  } catch (error) {
    next(error);
  }
}

async function updateItem(req, res, next) {
  try {
    const cart = await findOrCreateCart(req);
    const item = cart.items.find((entry) => entry.productId === req.params.productId);
    if (!item) throw new NotFoundError('Cart item not found');
    item.quantity = req.body.quantity;
    await cart.save();
    res.json({ cart });
  } catch (error) {
    next(error);
  }
}

async function removeItem(req, res, next) {
  try {
    const cart = await findOrCreateCart(req);
    cart.items = cart.items.filter((entry) => entry.productId !== req.params.productId);
    await cart.save();
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

async function clearCart(req, res, next) {
  try {
    await Cart.updateOne({ userId: userId(req) }, { $set: { items: [] } });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
