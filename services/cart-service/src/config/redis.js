const { createRedisConnection } = require('@ecommerce/shared');
module.exports = () => createRedisConnection();
