const forbidden = [/password\s*=\s*['"][^'"]+['"]/i, /AKIA[0-9A-Z]{16}/, /-----BEGIN PRIVATE KEY-----/];
const { execSync } = require('child_process');

const files = execSync('find . -type f -not -path "./node_modules/*" -not -path "./.git/*"', { encoding: 'utf8' })
  .trim()
  .split('\n')
  .filter(Boolean);

let failed = false;
for (const file of files) {
  const content = execSync(`sed -n '1,240p' "${file}"`, { encoding: 'utf8' });
  for (const pattern of forbidden) {
    if (pattern.test(content)) {
      console.error(`Potential secret pattern found in ${file}`);
      failed = true;
    }
  }
}

process.exit(failed ? 1 : 0);
