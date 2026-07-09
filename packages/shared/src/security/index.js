const crypto = require('crypto');
const helmet = require('helmet');
const { ForbiddenError, UnauthorizedError } = require('../errors');

function secureHeaders() {
  return helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  });
}

function timingSafeEqual(a, b) {
  const left = Buffer.from(String(a || ''));
  const right = Buffer.from(String(b || ''));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function requireInternalServiceToken(expectedToken = process.env.INTERNAL_SERVICE_TOKEN) {
  return (req, _res, next) => {
    const supplied = req.get('x-internal-service-token');
    if (!expectedToken) return next(new ForbiddenError('Internal service token is not configured'));
    if (!supplied) return next(new UnauthorizedError('Missing internal service token'));
    if (!timingSafeEqual(supplied, expectedToken)) {
      return next(new ForbiddenError('Invalid internal service token'));
    }
    return next();
  };
}

function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

function stableRequestHash(body) {
  return crypto.createHash('sha256').update(canonicalJson(body || {})).digest('hex');
}

function signWebhookPayload(payload, secret, timestamp = Math.floor(Date.now() / 1000)) {
  const body = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const signature = crypto.createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
  return { timestamp, signature };
}

function verifyWebhookSignature({ payload, secret, timestamp, signature, toleranceSeconds = 300 }) {
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - Number(timestamp)) > toleranceSeconds) return false;
  const expected = signWebhookPayload(payload, secret, timestamp).signature;
  return timingSafeEqual(expected, signature);
}

module.exports = {
  secureHeaders,
  timingSafeEqual,
  requireInternalServiceToken,
  canonicalJson,
  stableRequestHash,
  signWebhookPayload,
  verifyWebhookSignature,
};
