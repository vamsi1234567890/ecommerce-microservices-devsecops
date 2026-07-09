const axios = require('axios');
const { AppError } = require('@ecommerce/shared');
const env = require('../config/env');

const downstream = axios.create({ timeout: 5000 });

async function forward(req, res, next, { baseURL, path }) {
  try {
    const response = await downstream.request({
      method: req.method,
      baseURL,
      url: path || req.originalUrl,
      data: req.body,
      params: req.query,
      headers: {
        'x-request-id': req.requestId,
        'x-correlation-id': req.correlationId,
        'x-internal-service-token': env.INTERNAL_SERVICE_TOKEN,
        ...(req.get('idempotency-key') ? { 'idempotency-key': req.get('idempotency-key') } : {}),
        ...(req.user ? { 'x-user-id': req.user.sub, 'x-user-roles': (req.user.roles || []).join(',') } : {}),
      },
      validateStatus: () => true,
    });
    return res.status(response.status).json(response.data);
  } catch (error) {
    if (error.code === 'ECONNABORTED') return next(new AppError('Downstream service timeout', { statusCode: 504, code: 'DOWNSTREAM_TIMEOUT' }));
    return next(new AppError('Downstream service unavailable', { statusCode: 503, code: 'DOWNSTREAM_UNAVAILABLE' }));
  }
}

module.exports = { forward };
