const mongoose = require('mongoose');
const templateSchema = new mongoose.Schema({ key: { type: String, unique: true }, subject: String, body: String }, { timestamps: true });
module.exports = mongoose.models.NotificationTemplate || mongoose.model('NotificationTemplate', templateSchema);
