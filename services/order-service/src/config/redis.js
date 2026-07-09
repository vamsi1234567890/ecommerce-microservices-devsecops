const { createEventQueue, createEventWorker } = require('@ecommerce/shared');
module.exports = { createQueue: () => createEventQueue('domain-events'), createWorker: (handler, logger) => createEventWorker({ queueName: 'domain-events', handler, logger }) };
