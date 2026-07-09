const { startServer } = require('@ecommerce/shared');
const app = require('./app');
const connectDatabase = require('./config/database');
const env = require('./config/env');
const logger = require('./config/logger');

connectDatabase()
  .then(() => startServer({ app, port: env.PORT, logger }))
  .catch((error) => {
    logger.fatal({ err: error }, 'failed to start auth-service');
    process.exit(1);
  });
