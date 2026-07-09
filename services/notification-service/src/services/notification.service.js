const NotificationJob = require('../models/notification-job.model');
const DeadLetter = require('../models/dead-letter.model');
const { EVENT_TYPES } = require('@ecommerce/contracts');

const supportedEvents = new Set([
  EVENT_TYPES.USER_REGISTERED,
  EVENT_TYPES.ORDER_CREATED,
  EVENT_TYPES.PAYMENT_SUCCEEDED,
  EVENT_TYPES.PAYMENT_FAILED,
  EVENT_TYPES.ORDER_CONFIRMED,
  EVENT_TYPES.ORDER_CANCELLED,
  EVENT_TYPES.LOW_STOCK_DETECTED,
]);

function templateFor(eventType) {
  return eventType.toLowerCase();
}

async function handleEvent(event) {
  if (!supportedEvents.has(event.eventType)) return { skipped: true };
  try {
    const job = await NotificationJob.findOneAndUpdate(
      { eventId: event.eventId },
      {
        $setOnInsert: {
          eventId: event.eventId,
          eventType: event.eventType,
          recipientUserId: event.data.userId || event.data.recipientUserId,
          template: templateFor(event.eventType),
          payload: event.data,
        },
        $inc: { attempts: 1 },
      },
      { new: true, upsert: true },
    );
    // Mock delivery: production would call email/SMS/push providers from here.
    job.status = 'sent';
    await job.save();
    return { skipped: false, job };
  } catch (error) {
    await DeadLetter.create({ eventId: event.eventId, eventType: event.eventType, payload: event, reason: error.message });
    throw error;
  }
}

module.exports = { handleEvent, supportedEvents };
