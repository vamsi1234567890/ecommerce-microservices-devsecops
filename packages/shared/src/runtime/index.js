const compression = require('compression');
const cors = require('cors');
const express = require('express');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');
const { createLogger } = require('../logger');
const { secureHeaders } = require('../security');
const { correlationMiddleware, createInMemoryMetrics, requestLogger } = require('../observability');
const { toSafeErrorResponse } = require('../errors');

function createBaseApp({ serviceName, logger = createLogger({ serviceName }), corsOrigins = [] }) {
  const app = express();
  const metrics = createInMemoryMetrics();

  app.disable('x-powered-by');
  app.use(secureHeaders());
  app.use(cors({ origin: corsOrigins.length ? corsOrigins : true, credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));
  app.use(correlationMiddleware());
  app.use(requestLogger(logger));
  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: Number(process.env.RATE_LIMIT_PER_MINUTE || 300),
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  app.use((req, res, next) => {
    res.on('finish', () => {
      metrics.increment('http_requests_total', {
        service: serviceName,
        method: req.method,
        status: res.statusCode,
      });
      if (res.statusCode >= 500) metrics.increment('http_errors_total', { service: serviceName });
    });
    next();
  });

  app.get('/health', (_req, res) => res.json({ status: 'ok', service: serviceName }));
  app.get('/live', (_req, res) => res.json({ status: 'alive', service: serviceName }));
  app.get('/ready', (_req, res) => {
    const mongoReady = mongoose.connection.readyState === 1 || process.env.NODE_ENV === 'test';
    res.status(mongoReady ? 200 : 503).json({ status: mongoReady ? 'ready' : 'not_ready', service: serviceName });
  });
  app.get('/metrics', (_req, res) => res.type('text/plain').send(metrics.prometheus()));

  return { app, logger, metrics };
}

function notFoundHandler(req, res) {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: `Route ${req.method} ${req.path} not found`, correlationId: req.correlationId } });
}

function errorHandler(logger) {
  return (err, req, res, _next) => {
    const safe = toSafeErrorResponse(err, req.correlationId);
    logger.error({ err, correlationId: req.correlationId }, 'request failed');
    res.status(safe.statusCode).json(safe.body);
  };
}

async function connectMongo(uri, logger) {
  if (!uri || process.env.NODE_ENV === 'test') return null;
  mongoose.set('strictQuery', true);
  const connection = await mongoose.connect(uri);
  logger?.info({ uri: uri.replace(/\/\/.*@/, '//[REDACTED]@') }, 'mongodb connected');
  return connection;
}

function createRedisConnection(redisUrl = process.env.REDIS_URL) {
  if (!redisUrl) return null;
  return new Redis(redisUrl, { maxRetriesPerRequest: null });
}

function createEventQueue(name = 'domain-events', connection = createRedisConnection()) {
  if (!connection) return null;
  return new Queue(name, { connection });
}

function createEventWorker({ queueName = 'domain-events', connection = createRedisConnection(), handler, logger }) {
  if (!connection) return null;
  return new Worker(
    queueName,
    async (job) => handler(job.data, job),
    {
      connection,
      concurrency: Number(process.env.EVENT_WORKER_CONCURRENCY || 5),
    },
  ).on('failed', (job, err) => logger?.error({ err, jobId: job?.id }, 'event job failed'));
}

function startServer({ app, port, logger }) {
  return app.listen(port, () => logger.info({ port }, 'service started'));
}

module.exports = {
  createBaseApp,
  notFoundHandler,
  errorHandler,
  connectMongo,
  createRedisConnection,
  createEventQueue,
  createEventWorker,
  startServer,
};
