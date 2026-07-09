const mongoose = require('mongoose');
const paymentSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'USD' },
    status: { type: String, enum: ['pending', 'succeeded', 'failed', 'refunded'], default: 'pending', index: true },
    provider: { type: String, default: 'mock' },
    failureReason: String,
  },
  { timestamps: true },
);
module.exports = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
