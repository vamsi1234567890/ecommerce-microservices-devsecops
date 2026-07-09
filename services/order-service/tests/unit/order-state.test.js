const { canTransition } = require('../../src/services/order-state.service');

test('order state machine permits happy path and blocks reopening confirmed orders', () => {
  expect(canTransition('pending', 'pending_payment')).toBe(true);
  expect(canTransition('pending_payment', 'confirmed')).toBe(true);
  expect(canTransition('confirmed', 'failed')).toBe(false);
});
