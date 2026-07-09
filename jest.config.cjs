module.exports = {
  testEnvironment: 'node',
  collectCoverageFrom: [
    'packages/**/*.js',
    'apps/**/src/**/*.js',
    'services/**/src/**/*.js',
    '!**/node_modules/**',
  ],
  testMatch: ['**/tests/**/*.test.js'],
  clearMocks: true,
};
