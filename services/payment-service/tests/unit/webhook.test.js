const { signWebhookPayload, verifyWebhookSignature } = require('@ecommerce/shared');

test('webhook signature rejects replay outside tolerance', () => {
  const payload = { providerEventId: 'evt', paymentId: 'pay', eventType: 'payment.succeeded' };
  const signed = signWebhookPayload(payload, 'secret', 1);
  expect(verifyWebhookSignature({ payload, secret: 'secret', ...signed, toleranceSeconds: 1 })).toBe(false);
});
