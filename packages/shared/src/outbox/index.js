async function publishPendingOutboxEvents({ repository, publish, logger, limit = 50, maxAttempts = 5 }) {
  const events = await repository.findPending(limit);
  const results = [];

  for (const event of events) {
    try {
      await publish(event.payload);
      await repository.markPublished(event.eventId);
      results.push({ eventId: event.eventId, status: 'published' });
    } catch (error) {
      const attempts = Number(event.attempts || 0) + 1;
      const failedPermanently = attempts >= maxAttempts;
      await repository.markFailed(event.eventId, {
        attempts,
        lastError: error.message,
        permanent: failedPermanently,
      });
      logger?.error({ err: error, eventId: event.eventId, attempts }, 'outbox publish failed');
      results.push({ eventId: event.eventId, status: failedPermanently ? 'failed' : 'pending' });
    }
  }

  return results;
}

module.exports = { publishPendingOutboxEvents };
Object.assign(module.exports, require('./mongoose'));
