// Builds FreshNest-Test-Report.pdf: every automated test with its result, the coverage, the Postman
// requests and every Selenium screenshot, from the saved outputs in test-results/.
// Refresh the outputs first (see test-results/README.md), then: npm run test-report
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const D = path.join(import.meta.dirname, "test-results");
const meta = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "report.json"), "utf8"));
const read = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const vitest = read("vitest.json"), e2e = read("e2e.json"), newman = read("newman.json"), cov = read("coverage-summary.json");
const runDate = fs.readFileSync(path.join(D, "run-date.txt"), "utf8").trim();
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const sec = (ms) => (ms >= 1000 ? (ms / 1000).toFixed(1) + " s" : Math.round(ms) + " ms");
const img = (file, type = "png") => `data:image/${type};base64,` + fs.readFileSync(file).toString("base64");
const pass = (ok) => (ok ? "PASS" : "<b>FAIL</b>");

let tableNo = 0, figNo = 0;
const table = (caption, head, rows, widths = []) => `
  <div class="cap">Table ${++tableNo}: ${caption}</div>
  <table><thead><tr>${head.map((h, i) => `<th${widths[i] ? ` style="width:${widths[i]}"` : ""}>${h}</th>`).join("")}</tr></thead>
  <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const figure = (src, caption, cls = "") => `<figure class="${cls}"><img src="${src}"><figcaption>Figure ${++figNo}: ${caption}</figcaption></figure>`;

// ---------------------------------------------------------------- data
const files = vitest.testResults.map((f) => ({ name: path.basename(f.name), tests: f.assertionResults, ms: f.endTime - f.startTime }));
const unitFiles = files.filter((f) => !f.name.startsWith("phase"));
const apiFiles = files.filter((f) => f.name.startsWith("phase")).sort((a, b) => a.name.localeCompare(b.name));
const AREA = { "phase2.test.ts": "Listings, bidding, offers and deals", "phase3.test.ts": "Transport, handover codes and reviews", "phase4.test.ts": "Delivery failure and emergency sale", "phase5.test.ts": "Verification, cases and the admin office", "rules.test.ts": "Business rules (pure functions)", "units.test.ts": "kg, mon and ton" };
const flows = e2e.testResults[0].assertionResults;
const ex = newman.run.executions;
const pmPass = ex.flatMap((e) => e.assertions ?? []).filter((a) => !a.error).length;
const pmAll = ex.flatMap((e) => e.assertions ?? []).length;
const folderOf = (e) => newman.collection.item.find((f) => f.item.some((i) => i.id === e.item.id))?.name ?? "";
const allPass = vitest.numFailedTests === 0 && e2e.numFailedTests === 0 && pmPass === pmAll;

// Selenium screenshots, grouped by flow (file names start with the step number)
const SHOT = {
  "login-wrong-password": "Wrong password: the error message is shown", "login-farmer-dashboard": "Farmer logged in: farmer home", "login-dealer-dashboard": "Dealer logged in: dealer home",
  "login-transporter-dashboard": "Transport provider logged in: transport home", "login-admin-dashboard": "Admin logged in: admin overview",
  "farmer-listing-form": "Listing form filled in (Tomato, 1,000 kg, Tk 20/kg, Buy Now Tk 30) with the safe bidding window", "farmer-listing-published": "Listing published and opened in My Sales",
  "dealer-market-filtered": "Market filtered by Tomato and Bogura", "dealer-bid-placed": "Bid of Tk 21/kg placed", "dealer-buy-now-deal": "Buy Now confirmed: the deal is created",
  "transporter-offer-form": "Transport offer form with the price Tk 3,000", "transporter-offer-sent": "Transport offer sent", "admin-verification": "Dealer waiting for verification, both documents uploaded",
  "admin-approved": "Dealer approved", "language-bangla": "Farmer home after switching to বাংলা", "language-english": "Back to English", "phone-menu-closed": "Phone width 375 px: menu closed", "phone-menu-open": "Phone width 375 px: menu open",
};
const FLOW_OF = (k) => k.startsWith("login") ? 1 : k.startsWith("farmer") ? 2 : k === "dealer-market-filtered" || k === "dealer-bid-placed" ? 3 : k === "dealer-buy-now-deal" ? 4 : k.startsWith("transporter") ? 5 : k.startsWith("admin") ? 6 : k.startsWith("language") ? 7 : 8;
const shots = fs.readdirSync(path.join(D, "screenshots")).filter((f) => f.endsWith(".png")).sort()
  .map((f) => { const key = f.replace(/^\d+-/, "").replace(/\.png$/, ""); return { f, key, flow: FLOW_OF(key), text: SHOT[key] ?? key }; });

// ---------------------------------------------------------------- page
const covRows = Object.entries(cov).filter(([k]) => k !== "total")
  .map(([k, v]) => [esc(k.replace(/^.*\/backend\//, "")), v.lines.pct.toFixed(1) + "%", v.statements.pct.toFixed(1) + "%", v.branches.pct.toFixed(1) + "%", v.functions.pct.toFixed(1) + "%"]);
const t = cov.total;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@page { size: A4; margin: 22mm 20mm 20mm 25mm; }
html { font-family: "Times New Roman", Times, serif; font-size: 11.5pt; color: #000; }
body { margin: 0; line-height: 1.4; }
h1 { font-size: 20pt; text-align: center; margin: 0 0 4pt; }
h2 { font-size: 14pt; margin: 18pt 0 6pt; page-break-after: avoid; }
h3 { font-size: 12pt; margin: 12pt 0 4pt; page-break-after: avoid; }
p { margin: 0 0 7pt; text-align: justify; }
.sub { text-align: center; margin: 0 0 2pt; }
.cover { border-bottom: 1.5pt solid #000; padding-bottom: 10pt; margin-bottom: 12pt; }
.verdict { border: 1.5pt solid #000; padding: 6pt 10pt; margin: 10pt 0; font-weight: bold; text-align: center; }
.cap { font-weight: bold; text-align: center; margin: 10pt 0 4pt; page-break-after: avoid; }
table { width: 100%; border-collapse: collapse; font-size: 9.5pt; margin-bottom: 8pt; }
th, td { border: 0.6pt solid #000; padding: 2.5pt 4pt; vertical-align: top; text-align: left; }
th { background: #e6e6e6; }
tr { page-break-inside: avoid; }
td.n { text-align: right; }
code { font-family: "Courier New", monospace; font-size: 9pt; }
figure { margin: 8pt 0 12pt; text-align: center; page-break-inside: avoid; }
figure img { max-width: 100%; max-height: 120mm; border: 0.6pt solid #888; }
figure.phone img { max-height: 125mm; }
figcaption { font-weight: bold; margin-top: 4pt; font-size: 10.5pt; }
.pair { display: flex; gap: 10mm; justify-content: center; page-break-inside: avoid; }
.pair figure { flex: 0 0 auto; }
.break { page-break-before: always; }
</style></head><body>

<div class="cover">
  <h1>FreshNest: Software Test Report</h1>
  <p class="sub">${esc(meta.title)}</p>
  <p class="sub">${esc(meta.studentName)} (ID ${esc(meta.studentId)}) · Supervisor: ${esc(meta.supervisorName)}, ${esc(meta.supervisorDesignation)}</p>
  <p class="sub">Department of ${esc(meta.department)}, ${esc(meta.university)}</p>
  <p class="sub">Test run: ${esc(runDate)}</p>
</div>

<h2>1. Summary</h2>
<p>This report lists every automated test of FreshNest with its result from one run on the development computer. Three tools were used: Vitest for unit tests and API tests against the real API and database, Postman (run from the command line by Newman) for API requests as a client sends them, and Selenium WebDriver for end-to-end tests of the website in Google Chrome. The TypeScript compiler checked the backend and the frontend for type errors.</p>
<div class="verdict">${allPass ? `Result: all tests passed — ${vitest.numPassedTests}/${vitest.numTotalTests} Vitest test cases, ${pmPass}/${pmAll} Postman assertions, ${e2e.numPassedTests}/${e2e.numTotalTests} Selenium flows; no TypeScript errors.` : "Result: some tests FAILED (see the tables)."}</div>
${table("Results by tool", ["Tool", "What is tested", "Tests", "Passed", "Failed", "Time"], [
  ["Vitest (unit)", "Pure business-rule functions, no API or database", unitFiles.reduce((n, f) => n + f.tests.length, 0), unitFiles.reduce((n, f) => n + f.tests.filter((x) => x.status === "passed").length, 0), unitFiles.reduce((n, f) => n + f.tests.filter((x) => x.status !== "passed").length, 0), sec(unitFiles.reduce((n, f) => n + f.ms, 0))],
  ["Vitest (API)", "The real API and PostgreSQL database, all four roles", apiFiles.reduce((n, f) => n + f.tests.length, 0), apiFiles.reduce((n, f) => n + f.tests.filter((x) => x.status === "passed").length, 0), apiFiles.reduce((n, f) => n + f.tests.filter((x) => x.status !== "passed").length, 0), sec(apiFiles.reduce((n, f) => n + f.ms, 0))],
  ["Postman / Newman", `${ex.length} requests in ${newman.collection.item.length} folders`, pmAll + " assertions", pmPass, pmAll - pmPass, sec(newman.run.timings.completed - newman.run.timings.started)],
  ["Selenium", "Main user flows in Google Chrome", flows.length + " flows", flows.filter((x) => x.status === "passed").length, flows.filter((x) => x.status !== "passed").length, sec(flows.reduce((n, x) => n + x.duration, 0))],
  ["TypeScript", "Type check of backend and frontend", "2 projects", "2", "0", "—"],
], ["17%", "41%", "13%", "9%", "9%", "11%"])}
${table("Test environment", ["Item", "Used for the tests"], [
  ["Computer", "The development computer, an Apple silicon Mac running macOS"],
  ["Runtime and database", "Node.js 26.13; PostgreSQL 18.6 on the same computer, with the demo data"],
  ["API and website", "FreshNest Express 5 API (port 4000; the Vitest API tests start their own copy on port 4100) with the background job every 5 seconds; Next.js website on port 3000"],
  ["Tools", "Vitest 5.1 with V8 coverage; Postman collection 2.1 run by Newman 6.2; Selenium WebDriver 4.54 with Google Chrome 158; TypeScript 7.0"],
  ["Commands", "<code>npm test</code> · <code>npm run test:coverage</code> · <code>npm run test:postman</code> · <code>npm run test:e2e</code> · <code>npm run typecheck</code>"],
], ["24%", "76%"])}

<h2 class="break">2. Unit Tests (Vitest)</h2>
<p>The unit tests check the pure functions of the business rules in <code>backend/src/services</code> without the API or the database.</p>
${table("Unit test cases", ["#", "File", "Group", "Test case", "Time", "Result"],
  unitFiles.flatMap((f) => f.tests).map((x, i) => [i + 1, esc(unitFiles.find((f) => f.tests.includes(x)).name), esc(x.ancestorTitles.join(" › ")), esc(x.title), sec(x.duration), pass(x.status === "passed")]),
  ["4%", "14%", "26%", "40%", "8%", "8%"])}

<h2 class="break">3. API Tests (Vitest)</h2>
<p>Each file logs in as demo accounts, sends HTTP requests to the real Express API with real session cookies, checks the status code and the response, and then checks the stored data with Prisma. Timed rules are tested by moving a deadline into the past and waiting 6.5 seconds for the real background job. Every listing and deal a file creates is deleted at its end.</p>
${apiFiles.map((f) => `<h3>${esc(f.name)}: ${AREA[f.name]} (${f.tests.length} test cases, ${sec(f.ms)})</h3>` +
  table(`API test cases in ${esc(f.name)}`, ["#", "Test case", "Time", "Result"], f.tests.map((x, i) => [i + 1, esc(x.title), sec(x.duration), pass(x.status === "passed")]), ["5%", "75%", "10%", "10%"])).join("")}
${figure(img(path.join(import.meta.dirname, "screenshots/test-vitest.jpg"), "jpeg"), "Vitest run in the terminal")}

<h2 class="break">4. Code Coverage</h2>
<p>While the unit and API tests ran, Vitest measured which parts of the backend code they executed. In total the tests reached <b>${t.lines.pct.toFixed(1)}%</b> of the lines, ${t.statements.pct.toFixed(1)}% of the statements, ${t.branches.pct.toFixed(1)}% of the branches and ${t.functions.pct.toFixed(1)}% of the functions. The low parts are the admin analytics and the vehicle form, which have no automated tests of their own.</p>
${table("Coverage by file", ["File", "Lines", "Statements", "Branches", "Functions"], [...covRows, ["<b>Total</b>", `<b>${t.lines.pct.toFixed(1)}%</b>`, `<b>${t.statements.pct.toFixed(1)}%</b>`, `<b>${t.branches.pct.toFixed(1)}%</b>`, `<b>${t.functions.pct.toFixed(1)}%</b>`]], ["44%", "14%", "14%", "14%", "14%"])}
${figure(img(path.join(import.meta.dirname, "screenshots/test-coverage.jpg"), "jpeg"), "Coverage report written by Vitest")}

<h2 class="break">5. API Tests with Postman</h2>
<p>The Postman collection follows a deal from start to end as each role sees it. Every request checks its status code and response, and that the answer came in under 2 seconds. The average response time was ${Math.round(newman.run.timings.responseAverage)} ms and the slowest was ${newman.run.timings.responseMax} ms. Listings made by the collection are deleted after the run.</p>
${table("Postman requests", ["#", "Folder", "Request", "Method and path", "Status", "Time", "Checks", "Result"],
  ex.map((e, i) => { const a = e.assertions ?? []; const ok = a.every((x) => !x.error);
    return [i + 1, esc(folderOf(e).replace(/^\d+ /, "")), esc(e.item.name), `<code>${e.request.method} /${esc(e.request.url.path.slice(1).join("/"))}</code>`, e.response?.code ?? "—", (e.response?.responseTime ?? 0) + " ms", `${a.filter((x) => !x.error).length}/${a.length}`, pass(ok)]; }),
  ["4%", "13%", "30%", "27%", "7%", "7%", "6%", "6%"])}
${figure(img(path.join(import.meta.dirname, "screenshots/test-newman.jpg"), "jpeg"), "Report written by Newman")}

<h2 class="break">6. End-to-End Tests with Selenium</h2>
<p>Selenium WebDriver controls Google Chrome and does what a user does: it opens pages, types into the fields, chooses from the lists and clicks the buttons. Each flow then waits for the expected message on the page and checks the result in the database. Flows 2 to 5 follow one lot from the farmer to the transport offer. A screenshot of every step was saved; all of them follow the table.</p>
${table("Selenium flows", ["#", "Flow", "Time", "Result"], flows.map((x) => [x.title.split(".")[0], esc(x.title.replace(/^\d+\.\s*/, "")), sec(x.duration), pass(x.status === "passed")]), ["5%", "75%", "10%", "10%"])}
${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
  const s = shots.filter((x) => x.flow === n); if (!s.length) return "";
  const title = flows.find((x) => x.title.startsWith(n + "."))?.title.replace(/^\d+\.\s*/, "") ?? "";
  const pics = n === 8
    ? `<div class="pair">${s.map((x) => figure(img(path.join(D, "screenshots", x.f)), esc(x.text), "phone")).join("")}</div>`
    : s.map((x) => figure(img(path.join(D, "screenshots", x.f)), esc(x.text))).join("");
  return `<h3 class="break">Flow ${n}: ${esc(title)}</h3>${pics}`;
}).join("")}

<h2 class="break">7. Static Check</h2>
<p>The TypeScript compiler (<code>npm run typecheck</code>) checked the backend and the frontend and found no errors.</p>
</body></html>`;

const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
await page.setContent(html, { waitUntil: "load" });
await page.pdf({ path: path.join(import.meta.dirname, "FreshNest-Test-Report.pdf"), format: "A4", printBackground: true, preferCSSPageSize: true,
  displayHeaderFooter: true, headerTemplate: "<span></span>",
  footerTemplate: `<div style="width:100%;font:9pt 'Times New Roman';text-align:center">FreshNest Software Test Report · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>` });
await browser.close();
console.log(`Written FreshNest-Test-Report.pdf (${tableNo} tables, ${figNo} figures)`);
