# Testing tools: Vitest, Selenium, Postman (agreed 2026-11-29)

**Requirement (user, 2026-11-29):** testing must use Vitest, Selenium and Postman. Before this the tests were 4 tsx scripts (node:assert + fetch, 61 cases) in `backend/test`.

**Decisions (all as recommended):**

1. **Vitest replaces the tsx scripts.**
   - The 61 cases move into Vitest: one `describe()` per phase, one `test()` per case, `expect()` instead of assert. They still hit the real local API and check the DB with Prisma.
   - New **unit tests** for pure functions (unit conversion, season warnings, bid winner, OTP/code checks, etc.) that need no API.
   - `npm test` runs Vitest; coverage report with `@vitest/coverage-v8`.
2. **Selenium** (`selenium-webdriver` + ChromeDriver, TypeScript, run through Vitest), 8 flows in real Chrome:
   login per role + wrong password; farmer creates listing; dealer filters Market and bids; dealer Buy Now creates deal; transporter sends offer; admin verifies pending dealer; English ↔ বাংলা switch; phone width (375 px) slide-in menu. Screenshot per step for the report. `npm run test:e2e`.
3. **Postman:** one collection (Auth, Farmer, Dealer, Transport, Admin folders) + environment file (`baseUrl`, demo phones), `pm.test` checks on each request. **Newman** runs it from the command line with an HTML report: `npm run test:postman`. **Local only** (no test data on the live database).
4. **Order:** Vitest → Postman → Selenium → rewrite report Chapter 3.

**Status:**
- **Step 1 Vitest DONE 2026-11-29.** `backend/test/phase2–5.test.ts` (61 API cases, converted from the tsx scripts, which were removed) + `backend/test/unit/units.test.ts`, `rules.test.ts` (20 unit cases). `backend/vitest.config.ts` has two projects: `unit` and `api`; files run one at a time in name order. `test/start-api.ts` starts the real API inside the test process on port 4100 (TEST_PORT) so coverage includes server code; only PostgreSQL with demo data is needed (the dev server need not run). Scripts: `npm test` (81 pass, ~1 min), `npm run test:unit -w backend`, `npm run test:coverage -w backend` (v8, HTML in `backend/coverage/`, git-ignored). First coverage: lines 78.4%, statements 68%, branches 60%, functions 57%; services 97% lines.
- Next: step 2 Postman + Newman.
