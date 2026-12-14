// Prints the defense speech to PDF with Chrome. Run: python make.py && node build.mjs
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "../report/node_modules/playwright-core/index.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, "FreshNest-Defense-Speech.pdf");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
await page.goto(pathToFileURL(path.join(dir, "speech.html")).href);
await page.waitForFunction(() => window.__ready === true);
await page.evaluate(() => document.fonts.ready);
await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
await page.pdf({
  path: out, format: "A4", printBackground: true, preferCSSPageSize: true,
  displayHeaderFooter: true, headerTemplate: "<span></span>",
  footerTemplate: '<div style="width:100%;font-size:8px;color:#5b677a;text-align:center;font-family:Segoe UI">FreshNest defense speech · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
});
await browser.close();
console.log("written", out);
