const { startServer } = require('@ecommerce/shared');
const app = require('./app');
const env = require('./config/env');
const logger = require('./config/logger');

startServer({ app, port: env.PORT, logger });
