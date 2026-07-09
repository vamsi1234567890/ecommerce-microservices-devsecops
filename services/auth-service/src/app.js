const { createBaseApp, errorHandler, notFoundHandler } = require('@ecommerce/shared');
const env = require('./config/env');
const logger = require('./config/logger');
const authRoutes = require('./routes/auth.routes');

const { app } = createBaseApp({ serviceName: env.SERVICE_NAME, logger });
app.use('/auth', authRoutes);
app.use(notFoundHandler);
app.use(errorHandler(logger));

module.exports = app;
