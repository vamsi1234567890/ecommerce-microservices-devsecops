const { supportedEvents } = require('../../src/services/notification.service');

test('notification service consumes order confirmation events', () => {
  expect(supportedEvents.has('ORDER_CONFIRMED')).toBe(true);
});
