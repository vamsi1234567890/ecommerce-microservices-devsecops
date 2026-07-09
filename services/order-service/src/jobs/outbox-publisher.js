const { createQueue } = require('../config/redis');
const { createMongooseOutboxRepository, getOutboxModel, publishPendingOutboxEvents, publishEvent } = require('@ecommerce/shared');
const logger = require('../config/logger');
const queue = createQueue();
const repository = createMongooseOutboxRepository(getOutboxModel('OrderOutboxEvent'));
module.exports = () => publishPendingOutboxEvents({ repository, logger, publish: (event) => publishEvent({ queue, event, logger }) });
