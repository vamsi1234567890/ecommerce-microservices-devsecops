const mongoose = require('mongoose');
const webhookEventSchema = new mongoose.Schema(
  { providerEventId: { type: String, required: true, unique: true }, paymentId: String, eventType: String, processedAt: Date },
  { timestamps: true },
);
module.exports = mongoose.models.WebhookEvent || mongoose.model('WebhookEvent', webhookEventSchema);
