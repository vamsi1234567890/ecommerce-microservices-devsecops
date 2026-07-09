const mongoose = require('mongoose');

const processedEventSchema = new mongoose.Schema(
  {
    eventId: { type: String, required: true, unique: true },
    eventType: { type: String, required: true },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

function getProcessedEventModel(name = 'ProcessedEvent') {
  return mongoose.models[name] || mongoose.model(name, processedEventSchema);
}

async function processEventOnce({ model = getProcessedEventModel(), event, handler }) {
  try {
    await model.create({ eventId: event.eventId, eventType: event.eventType });
  } catch (error) {
    if (error.code === 11000) return { skipped: true };
    throw error;
  }
  await handler(event);
  return { skipped: false };
}

module.exports = { processedEventSchema, getProcessedEventModel, processEventOnce };
