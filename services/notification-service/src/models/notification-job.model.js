const mongoose = require('mongoose');
const notificationJobSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    eventType: { type: String, required: true },
    recipientUserId: String,
    template: String,
    payload: mongoose.Schema.Types.Mixed,
    status: { type: String, enum: ['pending', 'sent', 'failed'], default: 'pending' },
    attempts: { type: Number, default: 0 },
    lastError: String,
  },
  { timestamps: true },
);
module.exports = mongoose.models.NotificationJob || mongoose.model('NotificationJob', notificationJobSchema);
