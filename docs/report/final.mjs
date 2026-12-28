// Builds the final submission PDF from the report sources:
//   page 1 = cover
//   page 2 = the signed approval page (assets/approval-signed.png, a cleaned-up photo of the signed sheet), footer "i"
//   page 3 = DIU's Declaration of Thesis and Copyright (declaration.html), footer "ii"
//   then the declarations, acknowledgements, abstract and contents (iii, iv, ...; the contents list pages 2 and 3)
//   and the chapters (1, 2, ...), as preview.mjs prints them
// and, at the end, the summary pages of the two Turnitin reports when they are given:
//   plagiarism report: its first page (submission details) and last 2 pages (the Originality Report)
//   AI report: its first 2 pages (cover with the submission details, AI Writing Overview)
// Their letter-size pages are scaled onto A4 like the rest of the report and numbered on after the last chapter page.
// preview.mjs leaves pages 2 and 3 blank with only the footer; the real pages are drawn under that footer here.
// The Turnitin check (2026-12-26) was run on the preview of the same chapters; the chapter pages were compared
// with it on 2026-12-28 and are identical, so change no chapter before submitting.
// Run: node final.mjs [out.pdf] [plagiarism-report.pdf] [ai-report.pdf]
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { PDFDocument } from "pdf-lib";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { chromium } from "./node_modules/playwright-core/index.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = process.argv[2] ?? path.join(dir, "FreshNest-Final-Report.pdf");
const [plagiarism, ai] = process.argv.slice(3);
const EXTRA_FRONT = ["APPROVAL", "DECLARATION OF THESIS AND COPYRIGHT"];

// 1. The report, with blank numbered pages 2 and 3 listed in its contents.
const built = path.join(os.tmpdir(), `freshnest-final-${process.pid}.pdf`);
execFileSync(process.execPath, [path.join(dir, "preview.mjs")], {
  cwd: dir, stdio: "inherit",
  env: { ...process.env, REPORT_PREVIEW_OUT: built, REPORT_EXTRA_FRONT: JSON.stringify(EXTRA_FRONT) },
});
const builtBytes = fs.readFileSync(built);
fs.rmSync(built);
const report = await PDFDocument.load(builtBytes);
const { width, height } = report.getPage(0).getSize();

// The number in the footer of the last chapter page (the last page of the built report).
const pdfjs = await getDocument({ data: new Uint8Array(builtBytes), verbosity: 0 }).promise;
const lastText = (await (await pdfjs.getPage(pdfjs.numPages)).getTextContent()).items.map((i) => i.str).join(" ");
const lastNumber = Number(lastText.match(/Daffodil International University[\s\u00a0]*(\d+)/)?.[1]);
await pdfjs.destroy();
if (!lastNumber) throw new Error("could not read the page number of the last chapter page");

// 2. The declaration form.
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
await page.goto(pathToFileURL(path.join(dir, "declaration.html")).href);
await page.evaluate(() => document.fonts.ready);
const over = await page.evaluate(() => document.querySelector(".page").scrollHeight - document.querySelector(".page").clientHeight);
if (over > 0) console.log(`WARNING: declaration is ${over}px too long for one page`);
const declarationPdf = await page.pdf({ format: "A4", printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });

// Pages holding only the report's footer (same rule as preview.mjs) with the given numbers.
async function footerPages(numbers) {
  const rule = (n) => `@page f${n} { @bottom-left { content: "\u00a9Daffodil International University${"\u00a0".repeat(40)}${n}"; `
    + 'font-family: "Times New Roman", Times, serif; font-size: 11pt; white-space: pre; vertical-align: middle; } }';
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>@page { size: A4; margin: 1in; } ${numbers.map(rule).join(" ")}`
    + `body { margin: 0; } div { height: 1px; break-after: page; }</style></head><body>`
    + numbers.map((n) => `<div style="page: f${n}"></div>`).join("") + "</body></html>");
  return PDFDocument.load(await page.pdf({ preferCSSPageSize: true }));
}

// 3. Each blank page becomes: the real page, with the blank page (its footer) drawn on top.
async function fill(index, drawUnder) {
  const footer = await report.embedPage(report.getPage(index));
  const filled = report.insertPage(index, [width, height]);
  await drawUnder(filled);
  filled.drawPage(footer, { x: 0, y: 0, width, height });
  report.removePage(index + 1);
}
const scan = await report.embedPng(fs.readFileSync(path.join(dir, "assets", "approval-signed.png")));
await fill(1, (p) => p.drawImage(scan, { x: 0, y: 0, width, height }));
const declaration = await report.embedPage((await PDFDocument.load(declarationPdf)).getPage(0));
await fill(2, (p) => p.drawPage(declaration, { x: 0, y: 0, width, height }));

// 4. Turnitin summary pages, each drawn centred on an A4 page at the largest size that fits above the footer,
//    then given the report's footer with the page numbers that follow the last chapter page.
const appended = [];
async function appendPages(file, pick) {
  const doc = await PDFDocument.load(fs.readFileSync(file));
  const n = doc.getPageCount();
  const room = height - FOOTER_ROOM;
  for (const index of pick(n)) {
    const embedded = await report.embedPage(doc.getPage(index));
    const scale = Math.min(width / embedded.width, room / embedded.height);
    const w = embedded.width * scale, h = embedded.height * scale;
    const p = report.addPage([width, height]);
    p.drawPage(embedded, { x: (width - w) / 2, y: FOOTER_ROOM + (room - h) / 2, width: w, height: h });
    appended.push(p);
  }
}
const FOOTER_ROOM = 50; // pt kept free at the bottom; the footer text sits about 30-42 pt above the page edge
if (plagiarism) await appendPages(plagiarism, (n) => [0, n - 2, n - 1]); // submission details, Originality Report
if (ai) await appendPages(ai, () => [0, 1]);
if (appended.length) {
  const stamps = await footerPages(appended.map((_, k) => lastNumber + 1 + k));
  if (stamps.getPageCount() !== appended.length) throw new Error(`footer pages: ${stamps.getPageCount()}, wanted ${appended.length}`);
  for (const [k, p] of appended.entries()) p.drawPage(await report.embedPage(stamps.getPage(k)), { x: 0, y: 0, width, height });
}
await browser.close();

report.setTitle(JSON.parse(fs.readFileSync(path.join(dir, "report.json"), "utf8")).title);
fs.writeFileSync(out, await report.save());
console.log(`written ${out} (${report.getPageCount()} pages)`);
