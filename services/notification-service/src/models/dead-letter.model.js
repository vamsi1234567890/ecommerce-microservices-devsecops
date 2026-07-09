const mongoose = require('mongoose');
const deadLetterSchema = new mongoose.Schema({ eventId: String, eventType: String, payload: mongoose.Schema.Types.Mixed, reason: String }, { timestamps: true });
module.exports = mongoose.models.NotificationDeadLetter || mongoose.model('NotificationDeadLetter', deadLetterSchema);
