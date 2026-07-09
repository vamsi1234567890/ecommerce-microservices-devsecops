const { ConflictError } = require('../errors');
const { stableRequestHash } = require('../security');

async function resolveIdempotency({ store, key, body, ttlSeconds = 86400, handler }) {
  const requestHash = stableRequestHash(body);
  const existing = await store.findByKey(key);

  if (existing) {
    if (existing.requestHash !== requestHash) {
      throw new ConflictError('Idempotency key was reused with a different request body');
    }
    return { replayed: true, response: existing.response, statusCode: existing.statusCode };
  }

  const response = await handler();
  await store.save({
    key,
    requestHash,
    response: response.body,
    statusCode: response.statusCode || 200,
    expiresAt: new Date(Date.now() + ttlSeconds * 1000),
  });

  return { replayed: false, response: response.body, statusCode: response.statusCode || 200 };
}

module.exports = { resolveIdempotency };
Object.assign(module.exports, require('./mongoose'));
