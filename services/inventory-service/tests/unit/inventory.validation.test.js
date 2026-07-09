const { reserveSchema } = require('../../src/validations/inventory.validation');

test('reserve requires at least one item', () => {
  expect(() => reserveSchema.parse({ orderId: 'o1', items: [] })).toThrow();
});
