const { startServer } = require('@ecommerce/shared');
const app = require('./app');
const connectDatabase = require('./config/database');
const env = require('./config/env');
const logger = require('./config/logger');
const createWorker = require('./config/redis');
const { handleEvent } = require('./services/notification.service');
connectDatabase().then(() => {
  createWorker(handleEvent, logger);
  startServer({ app, port: env.PORT, logger });
}).catch((error) => {
  logger.fatal({ err: error }, 'failed to start notification-service');
  process.exit(1);
});
