const mongoose = require('mongoose');
const orderEventSchema = new mongoose.Schema({ orderId: String, type: String, data: mongoose.Schema.Types.Mixed, correlationId: String }, { timestamps: true });
module.exports = mongoose.models.OrderEvent || mongoose.model('OrderEvent', orderEventSchema);
