const jwt = require('jsonwebtoken');
const { UnauthorizedError, ForbiddenError } = require('@ecommerce/shared');
const env = require('../config/env');

function authenticate(req, _res, next) {
  const header = req.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new UnauthorizedError('Missing bearer token'));
  try {
    req.user = jwt.verify(token, env.JWT_ACCESS_SECRET);
    return next();
  } catch {
    return next(new UnauthorizedError('Invalid bearer token'));
  }
}

function requireRole(role) {
  return (req, _res, next) => {
    if (!req.user?.roles?.includes(role)) return next(new ForbiddenError('Insufficient role'));
    return next();
  };
}

module.exports = { authenticate, requireRole };
