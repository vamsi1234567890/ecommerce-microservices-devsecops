const { EVENT_TYPES, validateEvent } = require('../../packages/contracts/src');

test('notification consumers can validate order confirmed events', () => {
  expect(() =>
    validateEvent({
      eventId: 'evt_contract_order_confirmed',
      eventType: EVENT_TYPES.ORDER_CONFIRMED,
      version: 1,
      correlationId: 'req_contract',
      causationId: 'evt_payment',
      occurredAt: new Date().toISOString(),
      producer: 'order-service',
      data: { orderId: 'ord_1', userId: 'usr_1', paymentId: 'pay_1' },
    }),
  ).not.toThrow();
});
