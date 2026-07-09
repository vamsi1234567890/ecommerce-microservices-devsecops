const { productInput } = require('../../src/validations/product.validation');

test('rejects negative prices', () => {
  expect(() => productInput.parse({ sku: 's', name: 'n', slug: 'n', price: -1, currency: 'USD' })).toThrow();
});
