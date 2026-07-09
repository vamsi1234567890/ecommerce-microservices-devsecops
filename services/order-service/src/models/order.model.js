const mongoose = require('mongoose');
const orderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    items: [{ productId: String, sku: String, name: String, quantity: Number, unitPrice: Number }],
    totalAmount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    status: { type: String, enum: ['pending', 'pending_payment', 'confirmed', 'failed', 'cancelled'], default: 'pending', index: true },
    reservationId: String,
    paymentId: String,
    failureReason: String,
  },
  { timestamps: true },
);
module.exports = mongoose.models.Order || mongoose.model('Order', orderSchema);
