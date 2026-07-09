const { createEventWorker } = require('@ecommerce/shared');
module.exports = (handler, logger) => createEventWorker({ queueName: 'domain-events', handler, logger });
