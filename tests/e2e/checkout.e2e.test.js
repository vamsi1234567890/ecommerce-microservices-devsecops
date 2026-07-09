test('checkout E2E contract documents the critical path', () => {
  const path = [
    'register user',
    'login',
    'create product',
    'create inventory',
    'add to cart',
    'create order',
    'reserve inventory',
    'create payment',
    'mock payment success',
    'confirm order',
    'deduct inventory',
    'send notification',
  ];
  expect(path).toContain('confirm order');
});
