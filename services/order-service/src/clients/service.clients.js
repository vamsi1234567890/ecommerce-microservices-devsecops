const { createServiceClient } = require('@ecommerce/shared');
const env = require('../config/env');

module.exports = {
  cart: createServiceClient({ baseURL: env.CART_SERVICE_URL, serviceName: 'order-service' }),
  product: createServiceClient({ baseURL: env.PRODUCT_SERVICE_URL, serviceName: 'order-service' }),
  inventory: createServiceClient({ baseURL: env.INVENTORY_SERVICE_URL, serviceName: 'order-service' }),
  payment: createServiceClient({ baseURL: env.PAYMENT_SERVICE_URL, serviceName: 'order-service' }),
};
