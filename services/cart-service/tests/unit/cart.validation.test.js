const { addItemSchema } = require('../../src/validations/cart.validation');

test('rejects zero quantity', () => {
  expect(() => addItemSchema.parse({ productId: 'p1', quantity: 0 })).toThrow();
});
