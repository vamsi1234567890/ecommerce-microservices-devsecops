const pino = require('pino');

const REDACT_PATHS = [
  'req.headers.authorization',
  'req.headers.cookie',
  'password',
  'token',
  'accessToken',
  'refreshToken',
  '*.password',
  '*.token',
  '*.accessToken',
  '*.refreshToken',
];

function createLogger({ serviceName, level = process.env.LOG_LEVEL || 'info' } = {}) {
  return pino({
    name: serviceName || process.env.SERVICE_NAME || 'unknown-service',
    level,
    redact: {
      paths: REDACT_PATHS,
      censor: '[REDACTED]',
    },
    base: {
      service: serviceName || process.env.SERVICE_NAME || 'unknown-service',
    },
    timestamp: pino.stdTimeFunctions.isoTime,
  });
}

module.exports = { createLogger, REDACT_PATHS };
