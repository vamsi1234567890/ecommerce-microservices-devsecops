const { connectMongo } = require('@ecommerce/shared');
const env = require('./env');
const logger = require('./logger');
module.exports = () => connectMongo(env.MONGODB_URI, logger);
