const { randomUUID } = require('crypto');

function correlationMiddleware() {
  return (req, res, next) => {
    req.requestId = req.get('x-request-id') || `req_${randomUUID()}`;
    req.correlationId = req.get('x-correlation-id') || req.requestId;
    res.setHeader('x-request-id', req.requestId);
    res.setHeader('x-correlation-id', req.correlationId);
    return next();
  };
}

function requestLogger(logger) {
  return (req, res, next) => {
    const startedAt = process.hrtime.bigint();
    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      logger.info({
        msg: 'request completed',
        method: req.method,
        path: req.originalUrl || req.url,
        statusCode: res.statusCode,
        durationMs: Number(durationMs.toFixed(2)),
        correlationId: req.correlationId,
        requestId: req.requestId,
      });
    });
    return next();
  };
}

function createInMemoryMetrics() {
  const counters = new Map();

  return {
    increment(name, labels = {}) {
      const key = `${name}${JSON.stringify(labels)}`;
      counters.set(key, { name, labels, value: (counters.get(key)?.value || 0) + 1 });
    },
    snapshot() {
      return Array.from(counters.values());
    },
    prometheus() {
      return Array.from(counters.values())
        .map(({ name, labels, value }) => {
          const labelText = Object.entries(labels)
            .map(([key, val]) => `${key}="${String(val).replaceAll('"', '\\"')}"`)
            .join(',');
          return `${name}${labelText ? `{${labelText}}` : ''} ${value}`;
        })
        .join('\n');
    },
  };
}

module.exports = { correlationMiddleware, requestLogger, createInMemoryMetrics };
