const { EVENT_TYPES, validateEvent } = require('../src');

function baseEvent(eventType, data) {
  return {
    eventId: 'evt_123',
    eventType,
    version: 1,
    correlationId: 'req_123',
    causationId: 'evt_122',
    occurredAt: '2026-07-09T10:00:00.000Z',
    producer: 'payment-service',
    data,
  };
}

test('validates a payment succeeded event', () => {
  const event = validateEvent(
    baseEvent(EVENT_TYPES.PAYMENT_SUCCEEDED, {
      orderId: 'ord_123',
      paymentId: 'pay_123',
      amount: 4999,
    }),
  );

  expect(event.data.amount).toBe(4999);
});

test('rejects an event with an invalid payload for its type', () => {
  expect(() =>
    validateEvent(
      baseEvent(EVENT_TYPES.PAYMENT_SUCCEEDED, {
        orderId: 'ord_123',
        paymentId: 'pay_123',
        amount: -1,
      }),
    ),
  ).toThrow();
});

test('exports every required event type', () => {
  expect(Object.keys(EVENT_TYPES)).toEqual(
    expect.arrayContaining([
      'USER_REGISTERED',
      'ORDER_CREATED',
      'INVENTORY_RESERVED',
      'PAYMENT_SUCCEEDED',
      'ORDER_CONFIRMED',
      'NOTIFICATION_FAILED',
    ]),
  );
});
