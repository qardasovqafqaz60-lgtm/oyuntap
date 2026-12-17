const baseUrl = String(process.argv[2] || "http://localhost:3000").replace(/\/$/, "");

async function check(path, expectedStatus) {
  const response = await fetch(`${baseUrl}${path}`);
  const body = await response.text();
  if (response.status !== expectedStatus) {
    throw new Error(`${path} returned ${response.status}; expected ${expectedStatus}`);
  }
  return body;
}

(async () => {
  await check("/health", 200);
  await check("/api/store", 200);
  await check("/az", 200);
  await check("/robots.txt", 200);
  await check("/sitemap.xml", 200);
  console.log(`Smoke check passed: ${baseUrl}`);
})().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
