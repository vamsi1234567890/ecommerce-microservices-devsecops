const mongoose = require('mongoose');

const outboxSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    eventType: { type: String, required: true, index: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    status: { type: String, enum: ['pending', 'published', 'failed'], default: 'pending', index: true },
    attempts: { type: Number, default: 0 },
    lastError: String,
    publishedAt: Date,
  },
  { timestamps: true },
);

function getOutboxModel(name = 'OutboxEvent') {
  return mongoose.models[name] || mongoose.model(name, outboxSchema);
}

function createMongooseOutboxRepository(model = getOutboxModel()) {
  return {
    findPending: (limit) => model.find({ status: { $in: ['pending', 'failed'] }, attempts: { $lt: 5 } }).sort({ createdAt: 1 }).limit(limit).lean(),
    markPublished: (eventId) => model.updateOne({ eventId }, { $set: { status: 'published', publishedAt: new Date() } }),
    markFailed: (eventId, { attempts, lastError, permanent }) =>
      model.updateOne({ eventId }, { $set: { attempts, lastError, status: permanent ? 'failed' : 'pending' } }),
  };
}

module.exports = { outboxSchema, getOutboxModel, createMongooseOutboxRepository };
