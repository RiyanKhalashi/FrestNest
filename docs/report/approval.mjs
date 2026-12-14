// Builds Approval-Page.pdf from approval.html (the department's approval page, filled in). Run: node approval.mjs
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "./node_modules/playwright-core/index.mjs";
const dir = path.dirname(fileURLToPath(import.meta.url));
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
await page.goto(pathToFileURL(path.join(dir, "approval.html")).href);
await page.evaluate(() => document.fonts.ready);
const over = await page.evaluate(() => document.querySelector(".page").scrollHeight - document.querySelector(".page").clientHeight);
if (over > 0) console.log(`WARNING: ${over}px too long for one page`);
await page.pdf({ path: path.join(dir, "Approval-Page.pdf"), format: "A4", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
await browser.close();
console.log("written Approval-Page.pdf");
