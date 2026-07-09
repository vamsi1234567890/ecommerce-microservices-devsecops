const mongoose = require('mongoose');
const reservationSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    items: [{ productId: String, quantity: Number }],
    status: { type: String, enum: ['reserved', 'released', 'deducted', 'expired'], default: 'reserved' },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);
module.exports = mongoose.models.Reservation || mongoose.model('Reservation', reservationSchema);
