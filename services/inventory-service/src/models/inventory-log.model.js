const mongoose = require('mongoose');
const inventoryLogSchema = new mongoose.Schema(
  { productId: String, orderId: String, action: String, quantity: Number, correlationId: String, actor: String },
  { timestamps: true },
);
module.exports = mongoose.models.InventoryLog || mongoose.model('InventoryLog', inventoryLogSchema);
