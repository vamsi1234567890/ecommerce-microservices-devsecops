const urls = (process.env.WAIT_URLS || 'http://localhost:8080/health').split(',');

async function wait(url) {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {
      // Service is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

Promise.all(urls.map(wait)).catch((error) => {
  console.error(error.message);
  process.exit(1);
});
