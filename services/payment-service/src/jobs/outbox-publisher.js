const { createEventQueue, createMongooseOutboxRepository, getOutboxModel, publishPendingOutboxEvents, publishEvent } = require('@ecommerce/shared');
const logger = require('../config/logger');
const queue = createEventQueue('domain-events');
const repository = createMongooseOutboxRepository(getOutboxModel('PaymentOutboxEvent'));

module.exports = () => publishPendingOutboxEvents({ repository, logger, publish: (event) => publishEvent({ queue, event, logger }) });
