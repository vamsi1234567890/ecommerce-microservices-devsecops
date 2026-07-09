const { startServer } = require('@ecommerce/shared');
const app = require('./app');
const connectDatabase = require('./config/database');
const env = require('./config/env');
const logger = require('./config/logger');
const publishOutbox = require('./jobs/outbox-publisher');
const { createWorker } = require('./config/redis');
const { handlePaymentEvent } = require('./events/payment.handler');
connectDatabase().then(() => {
  createWorker(handlePaymentEvent, logger);
  setInterval(() => publishOutbox().catch((err) => logger.error({ err }, 'order outbox failed')), 5000);
  startServer({ app, port: env.PORT, logger });
}).catch((error) => {
  logger.fatal({ err: error }, 'failed to start order-service');
  process.exit(1);
});
