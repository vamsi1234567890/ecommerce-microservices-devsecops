const { createEventQueue } = require('@ecommerce/shared');
module.exports = () => createEventQueue('domain-events');
