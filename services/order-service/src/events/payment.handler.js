const { EVENT_TYPES } = require('@ecommerce/contracts');
const { processEventOnce } = require('@ecommerce/shared');
const checkout = require('../services/checkout.service');

async function handlePaymentEvent(event) {
  if (event.eventType === EVENT_TYPES.PAYMENT_SUCCEEDED) return processEventOnce({ event, handler: checkout.handlePaymentSucceeded });
  if (event.eventType === EVENT_TYPES.PAYMENT_FAILED) return processEventOnce({ event, handler: checkout.handlePaymentFailed });
  return { skipped: true };
}

module.exports = { handlePaymentEvent };
