process.env.SERVICE_NAME = 'api-gateway';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-at-least-32-chars';
process.env.INTERNAL_SERVICE_TOKEN = 'test-internal-token-at-least-16';

const request = require('supertest');
const app = require('../src/app');

test('gateway exposes health', async () => {
  const res = await request(app).get('/health');
  expect(res.status).toBe(200);
  expect(res.body.service).toBe('api-gateway');
});

test('gateway rejects protected routes without JWT', async () => {
  const res = await request(app).get('/api/v1/cart');
  expect(res.status).toBe(401);
});
