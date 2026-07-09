const { createBaseApp, errorHandler, notFoundHandler } = require('@ecommerce/shared');
const env = require('./config/env');
const logger = require('./config/logger');
const routes = require('./routes');

const { app } = createBaseApp({
  serviceName: env.SERVICE_NAME,
  logger,
  corsOrigins: env.CORS_ORIGINS.split(',').filter(Boolean),
});

app.use(routes);
app.use(notFoundHandler);
app.use(errorHandler(logger));

module.exports = app;
