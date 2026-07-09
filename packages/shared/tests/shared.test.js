const {
  ConflictError,
  createEvent,
  resolveIdempotency,
  stableRequestHash,
  verifyWebhookSignature,
  signWebhookPayload,
} = require('../src');

test('createEvent creates a versioned event envelope', () => {
  const event = createEvent({
    eventType: 'ORDER_CREATED',
    producer: 'order-service',
    correlationId: 'req_123',
    data: { orderId: 'ord_123' },
  });

  expect(event).toMatchObject({
    eventType: 'ORDER_CREATED',
    version: 1,
    correlationId: 'req_123',
    producer: 'order-service',
    data: { orderId: 'ord_123' },
  });
  expect(event.eventId).toMatch(/^evt_/);
  expect(new Date(event.occurredAt).toString()).not.toBe('Invalid Date');
});

test('resolveIdempotency replays the same request and rejects changed bodies', async () => {
  const records = new Map();
  const store = {
    findByKey: async (key) => records.get(key),
    save: async (record) => records.set(record.key, record),
  };

  const first = await resolveIdempotency({
    store,
    key: 'idem_1',
    body: { productId: 'p1' },
    handler: async () => ({ statusCode: 201, body: { id: 'ord_1' } }),
  });
  const second = await resolveIdempotency({
    store,
    key: 'idem_1',
    body: { productId: 'p1' },
    handler: async () => ({ statusCode: 500, body: { wrong: true } }),
  });

  expect(first.replayed).toBe(false);
  expect(second).toMatchObject({ replayed: true, statusCode: 201, response: { id: 'ord_1' } });
  await expect(
    resolveIdempotency({
      store,
      key: 'idem_1',
      body: { productId: 'p2' },
      handler: async () => ({ statusCode: 201, body: {} }),
    }),
  ).rejects.toBeInstanceOf(ConflictError);
});

test('webhook signatures are timestamp-bound', () => {
  const payload = { paymentId: 'pay_123' };
  const signed = signWebhookPayload(payload, 'secret-value', Math.floor(Date.now() / 1000));

  expect(verifyWebhookSignature({ payload, secret: 'secret-value', ...signed })).toBe(true);
  expect(verifyWebhookSignature({ payload, secret: 'wrong-secret', ...signed })).toBe(false);
});

test('stableRequestHash is deterministic for equivalent JSON bodies', () => {
  expect(stableRequestHash({ a: 1, b: { c: 2 } })).toBe(stableRequestHash({ b: { c: 2 }, a: 1 }));
});
