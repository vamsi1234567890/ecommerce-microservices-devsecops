const mongoose = require('mongoose');
const stockSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true },
    available: { type: Number, required: true, min: 0, default: 0 },
    reserved: { type: Number, required: true, min: 0, default: 0 },
    lowStockThreshold: { type: Number, default: 5 },
  },
  { timestamps: true },
);
module.exports = mongoose.models.Stock || mongoose.model('Stock', stockSchema);
