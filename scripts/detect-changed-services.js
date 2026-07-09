const { execSync } = require('child_process');

const serviceRoots = [
  'apps/api-gateway',
  'services/auth-service',
  'services/product-service',
  'services/cart-service',
  'services/inventory-service',
  'services/order-service',
  'services/payment-service',
  'services/notification-service',
];

function changedFiles() {
  try {
    return execSync('git diff --name-only origin/main...HEAD', { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
  } catch {
    return serviceRoots;
  }
}

const files = changedFiles();
const sharedChanged = files.some((file) => file.startsWith('packages/shared') || file.startsWith('packages/contracts') || file === 'package.json');
const changed = sharedChanged ? serviceRoots : serviceRoots.filter((root) => files.some((file) => file.startsWith(root)));
console.log(JSON.stringify({ changed, all: serviceRoots }, null, 2));
