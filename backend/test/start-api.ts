// Vitest setup for the API tests: start the real FreshNest API (with its 5-second background job)
// inside the test process on port 4100, so coverage can see the server code the tests use.
process.env.PORT = process.env.TEST_PORT ?? "4100";
await import("../src/index.js");
for (let i = 0; i < 50; i++) {
  try { if ((await fetch(`http://localhost:${process.env.PORT}/api/health`)).ok) break; } catch { /* not listening yet */ }
  await new Promise((r) => setTimeout(r, 100));
}
