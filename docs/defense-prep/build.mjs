// Builds FreshNest-Defense-Prep.pdf: joins parts/*.html into shell.html, then prints with Chrome. Run: node build.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "../report/node_modules/playwright-core/index.mjs";
const dir = path.dirname(fileURLToPath(import.meta.url));
const parts = fs.readdirSync(path.join(dir, "parts")).filter((f) => f.endsWith(".html")).sort();
const body = parts.map((f) => fs.readFileSync(path.join(dir, "parts", f), "utf8")).join("\n");
const html = fs.readFileSync(path.join(dir, "shell.html"), "utf8").replace("<!--PARTS-->", body);
const page_ = path.join(dir, "guide.html");
fs.writeFileSync(page_, html);
const out = path.join(dir, "FreshNest-Defense-Prep.pdf");
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage();
await page.goto(pathToFileURL(page_).href);
await page.evaluate(() => document.fonts.ready);
await page.pdf({
  path: out, format: "A4", printBackground: true, preferCSSPageSize: true,
  displayHeaderFooter: true, headerTemplate: "<span></span>",
  footerTemplate: '<div style="width:100%;font-size:8px;color:#5b677a;text-align:center;font-family:Segoe UI">FreshNest defense preparation · page <span class="pageNumber"></span> of <span class="totalPages"></span></div>',
});
await browser.close();
console.log("written", out, "from", parts.length, "parts");
