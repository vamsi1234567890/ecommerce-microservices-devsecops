const { requireInternalServiceToken } = require('../../packages/shared/src/security');

test('internal service token middleware rejects missing token', (done) => {
  const middleware = requireInternalServiceToken('expected-token-value');
  const req = { get: () => undefined };
  middleware(req, {}, (error) => {
    expect(error.statusCode).toBe(401);
    done();
  });
});
