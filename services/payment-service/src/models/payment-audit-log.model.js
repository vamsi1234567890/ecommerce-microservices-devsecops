const mongoose = require('mongoose');
const paymentAuditLogSchema = new mongoose.Schema(
  { paymentId: String, orderId: String, action: String, status: String, correlationId: String },
  { timestamps: true },
);
module.exports = mongoose.models.PaymentAuditLog || mongoose.model('PaymentAuditLog', paymentAuditLogSchema);
