process.env.SERVICE_NAME = 'auth-service';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-at-least-32-chars';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-at-least-32-chars';
process.env.INTERNAL_SERVICE_TOKEN = 'test-internal-token-at-least-16';

const { hashToken } = require('../../src/services/token.service');

test('hashToken never returns the raw token', () => {
  expect(hashToken('secret-token')).not.toBe('secret-token');
  expect(hashToken('secret-token')).toHaveLength(64);
});
