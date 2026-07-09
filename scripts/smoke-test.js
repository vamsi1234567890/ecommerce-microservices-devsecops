const baseUrl = process.env.GATEWAY_URL || 'http://localhost:8080';

async function main() {
  const response = await fetch(`${baseUrl}/health`);
  if (!response.ok) throw new Error(`Gateway health failed with ${response.status}`);
  console.log(`Smoke test passed against ${baseUrl}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
