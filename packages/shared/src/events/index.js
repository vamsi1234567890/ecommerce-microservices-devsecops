const { randomUUID } = require('crypto');

function createEvent({ eventType, producer, data, correlationId, causationId, version = 1 }) {
  return {
    eventId: `evt_${randomUUID()}`,
    eventType,
    version,
    correlationId,
    causationId,
    occurredAt: new Date().toISOString(),
    producer,
    data,
  };
}

async function publishEvent({ queue, event, logger }) {
  await queue.add(event.eventType, event, {
    jobId: event.eventId,
    attempts: 5,
    backoff: { type: 'exponential', delay: 1000 },
    removeOnComplete: 1000,
    removeOnFail: false,
  });
  logger?.info({ eventId: event.eventId, eventType: event.eventType }, 'event published');
}

module.exports = { createEvent, publishEvent };
Object.assign(module.exports, require('./mongoose'));
