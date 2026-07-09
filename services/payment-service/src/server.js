const { startServer } = require('@ecommerce/shared');
const app = require('./app');
const connectDatabase = require('./config/database');
const env = require('./config/env');
const logger = require('./config/logger');
const publishOutbox = require('./jobs/outbox-publisher');
connectDatabase().then(() => {
  setInterval(() => publishOutbox().catch((err) => logger.error({ err }, 'payment outbox failed')), 5000);
  startServer({ app, port: env.PORT, logger });
}).catch((error) => {
  logger.fatal({ err: error }, 'failed to start payment-service');
  process.exit(1);
});
