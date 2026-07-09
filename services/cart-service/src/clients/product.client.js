const { createServiceClient, NotFoundError } = require('@ecommerce/shared');
const env = require('../config/env');

const client = createServiceClient({ baseURL: env.PRODUCT_SERVICE_URL, serviceName: 'cart-service' });

async function getProduct(productId, correlationId) {
  const response = await client.get(`/products/${productId}`, { correlationId });
  if (response.status === 404) throw new NotFoundError('Product not found');
  return response.data.product;
}

module.exports = { getProduct };
