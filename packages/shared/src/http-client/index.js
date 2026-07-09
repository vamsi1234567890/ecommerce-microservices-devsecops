const axios = require('axios');

function createServiceClient({ baseURL, serviceName, timeoutMs = 5000, getInternalToken } = {}) {
  const client = axios.create({ baseURL, timeout: timeoutMs });

  client.interceptors.request.use((config) => {
    config.headers = config.headers || {};
    if (serviceName) config.headers['x-caller-service'] = serviceName;
    if (config.correlationId) config.headers['x-correlation-id'] = config.correlationId;
    if (config.requestId) config.headers['x-request-id'] = config.requestId;
    const token = getInternalToken?.() || process.env.INTERNAL_SERVICE_TOKEN;
    if (token) config.headers['x-internal-service-token'] = token;
    return config;
  });

  return client;
}

module.exports = { createServiceClient };
