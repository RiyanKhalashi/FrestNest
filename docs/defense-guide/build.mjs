// Builds FreshNest-Code-Guide.pdf from the Markdown files in content/ with Google Chrome.
//   node build.mjs             content/*.md → FreshNest-Code-Guide.pdf (one book: the basics, then the code)
// Code examples are read from the real source files at build time (with their real line numbers), so the
// guide always shows the code as it is. If a file changes so that an example no longer starts where the guide
// expects, the build stops and says which example to fix.
//
// Markdown used in content/*.md:
//   # Part …            part divider page          ## Title     chapter (numbered, new page)
//   ## Title {#key}     a chapter (or # part) with a name; write {{key}} anywhere in the text and it becomes
//                       that chapter's (or part's) number, linked. Numbers follow the order, so moving a
//                       chapter never breaks a reference. An unknown {{key}} stops the build.
//   ### Title           section (numbered)         #### Title   small heading
//   @code <file> <from>-<to>[,<from>-<to>] [| text the first line must contain]
//   @shot <name> <caption>        screenshot from screenshots/<name>.jpg
//   @fig <file> <caption>         picture from the repository (e.g. the report's diagrams)
//   @phones <a> <b> <caption>     two phone screenshots side by side
//   @endpoints                    table of every API endpoint, read from backend/src
//   @pagebreak
//   > [!KEY] / [!NOTE] / [!TIP] / [!VIVA] / [!HONEST] …   coloured box (other lines start with "> ")
//   > [!BN]                       the same idea explained in Bangla
//   > [!STORY] [!LIKE] [!SHORT] [!GUESS] [!FRIEND] [!TRICK]   teaching boxes
//   > [!LEARNED]                   "You already know": the ideas a FreshNest chapter builds on
//   > [!INAPP]                     "Where FreshNest does this": from an idea to the chapters that use it
//   @flow a -> b -> c             steps in boxes joined by arrows
//   Q: question  /  A: answer      (defense questions)
//   | tables |, - lists, 1. lists, ```code```, **bold**, *italic*, `code`

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "../report/node_modules/playwright-core/index.mjs";
import { getDocument } from "../report/node_modules/pdfjs-dist/legacy/build/pdf.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, "../..");
const BOOK = {
  dir: "content", out: "FreshNest-Code-Guide.pdf", html: "guide.html", title: "FreshNest — How the code works", css: "",
  h1: "How the FreshNest code works",
  sub: "From zero to the real code in one book. Each idea is taught simply, with a story, an everyday comparison and a Bangla explanation, and then shown working in FreshNest's own source code, with screenshots and defense questions",
  facts: [["Start here", "No programming knowledge needed. Read in order, about one chapter a day"],
    ["How it teaches", "Learn an idea first, then see exactly where and how FreshNest uses it"],
    ["Built with", "Next.js + React (website), Express + Node.js (server), PostgreSQL + Prisma (database), Socket.IO (live updates)"]],
};
const OUT = path.join(HERE, BOOK.out);
const HTML = path.join(HERE, ".build", BOOK.html);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const problems = [];

// ---------------------------------------------------------------- syntax colours
const KW = new Set(("import from export const let var function async await return if else for of in while try catch finally throw new class extends "
  + "interface type typeof as default true false null undefined this satisfies switch case break continue do void delete instanceof keyof readonly enum "
  + "model generator datasource").split(" "));
const REGEX_BEFORE = new Set(["(", ",", "=", ":", "[", "!", "&", "|", "?", "{", "}", ";", ""]);

/** Turns source text into lines of coloured spans. */
function colour(code, lang) {
  const toks = []; // [class, text]
  const hashComments = lang === "bash" || lang === "yaml" || lang === "env";
  let i = 0, prev = "";
  const push = (cls, text) => { toks.push([cls, text]); if (cls !== "ws" && cls !== "c") prev = text.trim().slice(-1); };
  while (i < code.length) {
    const rest = code.slice(i);
    let m;
    if (hashComments && (m = rest.match(/^#[^\n]*/)) && (i === 0 || /\s/.test(code[i - 1]))) push("c", m[0]);
    else if (lang === "sql" && (m = rest.match(/^--[^\n]*/))) push("c", m[0]);
    else if (!hashComments && (m = rest.match(/^\/\/[^\n]*|^\/\*[\s\S]*?\*\//))) push("c", m[0]);
    else if ((m = rest.match(/^"(?:[^"\\\n]|\\.)*"|^'(?:[^'\\\n]|\\.)*'|^`(?:[^`\\]|\\.)*`/))) push("s", m[0]);
    else if (lang !== "bash" && rest[0] === "/" && REGEX_BEFORE.has(prev) && (m = rest.match(/^\/(?:[^/\\\n[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[dgimsuy]*/))) push("s", m[0]);
    else if ((m = rest.match(/^\d[\d_]*(?:\.\d+)?/)) && !/[\w$]/.test(code[i - 1] ?? "")) push("n", m[0]);
    else if ((m = rest.match(/^@@?\w+/))) push("d", m[0]);
    else if ((m = rest.match(/^<\/?[A-Za-z][\w.]*/)) && (lang === "tsx" || lang === "html")) push("t", m[0]);
    else if ((m = rest.match(/^[A-Za-z_$][\w$]*/))) {
      const w = m[0], after = code.slice(i + w.length).match(/^\s*(\(|<)/);
      push(KW.has(w) || (lang === "sql" && /^[A-Z]{2,}$/.test(w)) ? "k" : after && after[1] === "(" ? "f" : /^[A-Z]/.test(w) ? "y" : "", w);
    } else if ((m = rest.match(/^\s+/))) push("ws", m[0]);
    else push("p", rest[0]);
    i += toks[toks.length - 1][1].length;
  }
  // split into lines; a token that spans lines (comment, template string) is cut at each line end
  const lines = [[]];
  for (const [cls, text] of toks) {
    text.split("\n").forEach((piece, k) => {
      if (k > 0) lines.push([]);
      if (piece) lines[lines.length - 1].push(cls && cls !== "ws" && cls !== "p" ? `<span class="${cls}">${esc(piece)}</span>` : esc(piece));
    });
  }
  return lines.map((l) => l.join(""));
}

const LANG = { ts: "ts", tsx: "tsx", mjs: "ts", js: "ts", prisma: "prisma", json: "json", yml: "yaml", yaml: "yaml", sql: "sql", css: "css", sh: "bash" };

/** @code <file> 10-20,30-35 | must contain */
function codeInclude(arg) {
  const [spec, expect] = arg.split(/\s+\|\s+/);
  const [file, ranges] = spec.trim().split(/\s+/);
  const full = path.join(REPO, file);
  if (!fs.existsSync(full)) { problems.push(`missing file ${file}`); return `<p class="bad">Missing file ${esc(file)}</p>`; }
  const all = fs.readFileSync(full, "utf8").replace(/\r\n/g, "\n").split("\n");
  const lang = path.basename(file).startsWith(".env") ? "env" : LANG[path.extname(file).slice(1)] ?? "ts";
  const parts = ranges.split(",").map((r) => r.split("-").map(Number));
  const first = all[parts[0][0] - 1] ?? "";
  if (expect && !first.includes(expect.trim())) problems.push(`${file} line ${parts[0][0]} does not contain "${expect.trim()}" (it is: ${first.trim().slice(0, 80)})`);
  for (const [a, b] of parts) if (!a || !b || b < a || b > all.length) problems.push(`${file}: bad range ${a}-${b} (file has ${all.length} lines)`);
  let rows = "";
  parts.forEach(([a, b], k) => {
    if (k > 0) rows += `<div class="ln gap"><span class="no">⋮</span><span class="src"></span></div>`;
    // colour the whole range together so comments and strings over several lines stay correct
    const lines = colour(all.slice(a - 1, b).join("\n"), lang);
    lines.forEach((html, j) => { rows += `<div class="ln"><span class="no">${a + j}</span><span class="src">${html || " "}</span></div>`; });
  });
  const label = parts.map(([a, b]) => (a === b ? `line ${a}` : `lines ${a}–${b}`)).join(", ");
  // short excerpts (up to 16 lines) are kept on one page
  const keep = parts.reduce((n, [x, y]) => n + y - x + 1, 0) <= 16 ? " keep" : "";
  return `<div class="code${keep}"><div class="cap"><span class="file">${esc(file)}</span><span class="lines">${label}</span></div><div class="body">${rows}</div></div>`;
}

function fenced(lang, text) {
  // ```text = drawings and plain output: no colours
  const lines = lang === "text" ? text.split("\n").map(esc) : colour(text, lang || "ts");
  return `<div class="code plain${lines.length <= 16 ? " keep" : ""}"><div class="body">${lines.map((h) => `<div class="ln"><span class="src">${h || " "}</span></div>`).join("")}</div></div>`;
}

// ---------------------------------------------------------------- API endpoint table (read from the code)
function endpoints() {
  const index = fs.readFileSync(path.join(REPO, "backend/src/index.ts"), "utf8");
  const mounts = {};
  for (const m of index.matchAll(/app\.use\("(\/api\/[\w-]+)",\s*(\w+)\)/g)) mounts[m[2]] = m[1];
  const files = ["auth", "meta", "profile", "listings", "market", "offers", "deals", "notifications", "vehicles", "transport", "emergency", "reports", "admin/failures", "admin/office", "admin/analytics"];
  const rows = [];
  // roles from requireRole (a route's own roles replace its router's), plus the other guards
  const guard = (s) => {
    const roles = [...s.matchAll(/requireRole\(([^)]*)\)/g)].map((m) => m[1].replace(/"/g, "").split(/,\s*/).map((r) => r[0] + r.slice(1).toLowerCase()).join(", "));
    const other = [];
    for (const m of s.matchAll(/requirePermission\("(\w+)"\)/g)) other.push("admin: " + m[1]);
    if (s.includes("requireSuperAdmin")) other.push("Super Admin");
    if (s.includes("anyAdmin")) other.push("any admin");
    if (s.includes("requireActive")) other.push("verified");
    return { roles: roles.length ? roles[roles.length - 1] : null, other };
  };
  for (const f of files) {
    const rel = `backend/src/routes/${f}.ts`;
    const src = fs.readFileSync(path.join(REPO, rel), "utf8").split("\n");
    const routerVar = f.startsWith("admin/") ? null : Object.keys(mounts).find((v) => src.some((l) => l.includes(`export const ${v} = Router()`)));
    const base = f.startsWith("admin/") ? "/api/admin" : mounts[routerVar];
    const useLine = src.find((l) => /^\w+Router\.use\(/.test(l)) ?? "";
    const common = guard(useLine), auth = /requireAuth/.test(useLine) || f.startsWith("admin/");
    src.forEach((l, k) => {
      const m = l.match(/^(?:\w+Router|r)\.(get|post|put|patch|delete)\("([^"]+)"/);
      if (!m) return;
      const own = guard(l), roles = own.roles ?? common.roles;
      const who = [...new Set([...(roles ? [roles] : []), ...common.other, ...own.other])];
      rows.push([m[1].toUpperCase(), (base + (m[2] === "/" ? "" : m[2])), who.length ? who.join(" · ") : auth || /requireAuth/.test(l) ? "signed in" : "anyone", `${f}.ts:${k + 1}`]);
    });
  }
  for (const m of index.matchAll(/app\.get\("([^"]+)"/g)) rows.push(["GET", m[1], m[1].includes("files") ? "owner or admin" : "anyone", "index.ts"]);
  return `<p class="small">${rows.length} endpoints, read from the code when this guide was built.</p><table class="ep"><thead><tr><th>Method</th><th>Address</th><th>Who may call it</th><th>Code</th></tr></thead><tbody>`
    + rows.map((r) => `<tr><td><span class="verb ${r[0].toLowerCase()}">${r[0]}</span></td><td><code>${esc(r[1])}</code></td><td>${esc(r[2])}</td><td class="small">${esc(r[3])}</td></tr>`).join("") + "</tbody></table>";
}

// ---------------------------------------------------------------- Markdown → HTML
function inline(s) {
  // code spans are set aside first (so **bold `code` text** works); ``a `b` c`` = code that itself contains backticks
  const codes = [];
  const held = s.replace(/``(.+?)``|`([^`]+)`/g, (_, a, b) => `\u0000${codes.push(`<code>${esc(a !== undefined ? a.trim() : b)}</code>`) - 1}\u0000`);
  return esc(held)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/(^|[^\w*])\*(?!\s)(.+?)\*(?!\w)/g, "$1<i>$2</i>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
    .replace(/ -- /g, " – ")
    .replace(/\{\{([\w-]+)\}\}/g, (_, k) => { const t = KEYS.get(k); if (!t) { problems.push(`unknown reference {{${k}}}`); return "?"; } return `<a href="#${t.id}">${t.no}</a>`; })
    .replace(/\u0000(\d+)\u0000/g, (_, n) => codes[n]);
}

const counters = { part: 0, chapter: 0, section: 0, figure: 0, q: 0 };
const KEYS = new Map(); // "g10" → { no: "17", id: "ch-17" }, from "## Title {#g10}"
const KEY_RE = /\s*\{#([\w-]+)\}\s*$/;
const toc = []; // { level, no, title, id }
const BOX = { KEY: "Key idea", NOTE: "Note", TIP: "Tip", VIVA: "Viva tip: how to say it", HONEST: "Answer honestly", TRY: "Try it yourself", EXAMPLE: "Example", WHY: "Why it is built this way", BN: "বাংলায় (in Bangla)", WORDS: "Words to remember", MISTAKE: "Common mistake",
  // basics book: teaching boxes
  STORY: "Story · গল্প", LIKE: "Think of it like this · যেন…", SHORT: "In one line · এক কথায়", GUESS: "Guess first, then check · আগে অনুমান করো",
  FRIEND: "Say it to a friend · বন্ধুকে বুঝিয়ে বলো", TRICK: "Memory trick · মনে রাখার কৌশল",
  // links between an idea and the FreshNest code that uses it
  LEARNED: "You already know · যা আগে শিখেছ", INAPP: "Where FreshNest does this · FreshNest-এ কোথায় আছে" };

function figure(src, caption, cls = "") {
  counters.figure++;
  return `<figure class="${cls}"><img src="${esc(src)}"><figcaption><b>Figure ${counters.figure}.</b> ${inline(caption)}</figcaption></figure>`;
}

function blocks(lines) {
  let out = "", para = [], list = null, table = null;
  const flushPara = () => {
    if (!para.length) return;
    const t = para.join(" ");
    if (t.startsWith("Q: ")) { counters.q++; out += `<div class="q"><span class="qn">Q${counters.q}</span><p>${inline(t.slice(3))}</p></div>`; }
    else if (t.startsWith("A: ")) out += `<div class="a"><p>${inline(t.slice(3))}</p></div>`;
    // a paragraph that is mostly Bangla gets the Bangla font
    else if ((t.match(/[ঀ-৿]/g) ?? []).length > (t.match(/[A-Za-z]/g) ?? []).length) out += `<p class="bnp">${inline(t)}</p>`;
    else out += `<p>${inline(t)}</p>`;
    para = [];
  };
  const flushList = () => {
    if (!list) return;
    const render = (items, ordered) => `<${ordered ? "ol" : "ul"}>${items.map((it) => `<li>${inline(it.text)}${it.sub.length ? render(it.sub, it.subOrdered) : ""}</li>`).join("")}</${ordered ? "ol" : "ul"}>`;
    out += render(list.items, list.ordered); list = null;
  };
  const flushTable = () => {
    if (!table) return;
    const rows = table.filter((r) => !/^\|\s*:?-{2,}/.test(r)).map((r) => r.replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, "|")));
    out += `<table><thead><tr>${rows[0].map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    table = null;
  };
  const flush = () => { flushPara(); flushList(); flushTable(); };

  for (let k = 0; k < lines.length; k++) {
    const line = lines[k];
    if (/^```/.test(line)) {
      flush();
      const lang = line.slice(3).trim(); const body = [];
      while (++k < lines.length && !/^```/.test(lines[k])) body.push(lines[k]);
      out += fenced(lang, body.join("\n"));
      continue;
    }
    if (/^>/.test(line)) {
      flush();
      const inner = [];
      while (k < lines.length && /^>/.test(lines[k])) inner.push(lines[k++].replace(/^> ?/, ""));
      k--;
      const m = inner[0].match(/^\[!(\w+)\]\s*(.*)$/);
      const kind = m ? m[1] : "NOTE";
      if (m) inner[0] = m[2];
      const title = BOX[kind] ?? kind;
      out += `<div class="box ${kind.toLowerCase()}"><div class="bt">${esc(title)}</div>${blocks(inner.filter((x, i) => i > 0 || x.trim()))}</div>`;
      continue;
    }
    if (/^#{1,4} /.test(line)) {
      flush();
      const level = line.match(/^#+/)[0].length, text = line.replace(/^#+\s*/, "").replace(KEY_RE, "");
      if (level === 1) {
        counters.part++;
        const id = "part-" + counters.part;
        toc.push({ level: 1, no: `Part ${counters.part}`, title: text, id });
        out += `<section class="partpage" id="${id}"><div class="pn">Part ${counters.part}</div><h1>${inline(text)}</h1>`;
        // the paragraphs right after a part title go on the divider page
        const intro = [];
        while (k + 1 < lines.length && !/^#{1,2} /.test(lines[k + 1])) intro.push(lines[++k]);
        out += `<div class="pintro">${blocks(intro)}</div></section>`;
        continue;
      }
      if (level === 2) {
        counters.chapter++; counters.section = 0; counters.q = 0; // questions are numbered per chapter
        const id = "ch-" + counters.chapter;
        toc.push({ level: 2, no: String(counters.chapter), title: text, id });
        out += `<h2 id="${id}"><span class="chn">${counters.chapter}</span>${inline(text)}</h2>`;
      } else if (level === 3) {
        counters.section++;
        const no = `${counters.chapter}.${counters.section}`, id = "s-" + no.replace(".", "-");
        toc.push({ level: 3, no, title: text, id });
        out += `<h3 id="${id}"><span class="sn">${no}</span>${inline(text)}</h3>`;
      } else out += `<h4>${inline(text)}</h4>`;
      continue;
    }
    let m;
    if ((m = line.match(/^@code\s+(.+)$/))) { flush(); out += codeInclude(m[1]); continue; }
    if ((m = line.match(/^@shot\s+(\S+)\s+(.+)$/))) {
      flush();
      const f = path.join(HERE, "screenshots", m[1] + ".jpg");
      if (!fs.existsSync(f)) problems.push("missing screenshot " + m[1]);
      out += figure("../screenshots/" + m[1] + ".jpg", m[2], "shot");
      continue;
    }
    if ((m = line.match(/^@fig\s+(\S+)\s+(.+)$/))) {
      flush();
      if (!fs.existsSync(path.join(REPO, m[1]))) problems.push("missing picture " + m[1]);
      out += figure(pathToFileURL(path.join(REPO, m[1])).href, m[2], /er-diagram/.test(m[1]) ? "tall" : "diagram");
      continue;
    }
    if ((m = line.match(/^@phones\s+(\S+)\s+(\S+)\s+(.+)$/))) {
      flush(); counters.figure++;
      out += `<figure class="phones"><div>${[m[1], m[2]].map((n) => `<img src="../screenshots/${n}.jpg">`).join("")}</div><figcaption><b>Figure ${counters.figure}.</b> ${inline(m[3])}</figcaption></figure>`;
      continue;
    }
    if (/^@endpoints\s*$/.test(line)) { flush(); out += endpoints(); continue; }
    // @flow a -> b -> c   steps in boxes joined by arrows
    if ((m = line.match(/^@flow\s+(.+)$/))) {
      flush();
      out += `<div class="flow">${m[1].split(/\s+->\s+/).map((s) => `<span class="fs">${inline(s)}</span>`).join('<span class="fa">→</span>')}</div>`;
      continue;
    }
    if (/^@pagebreak\s*$/.test(line)) { flush(); out += `<div class="pb"></div>`; continue; }
    if (/^\|/.test(line)) { flushPara(); flushList(); (table ??= []).push(line); continue; }
    if ((m = line.match(/^(\s*)([-*]|\d+\.)\s+(.*)$/))) {
      flushPara(); flushTable();
      const ordered = /\d/.test(m[2]), nested = m[1].length >= 2;
      if (!list) list = { ordered, items: [] };
      if (nested && list.items.length) { const p = list.items[list.items.length - 1]; p.subOrdered = ordered; p.sub.push({ text: m[3], sub: [] }); }
      else list.items.push({ text: m[3], sub: [] });
      continue;
    }
    if (/^\s+\S/.test(line) && list) { const it = list.items[list.items.length - 1]; const tgt = it.sub.length ? it.sub[it.sub.length - 1] : it; tgt.text += " " + line.trim(); continue; }
    if (!line.trim()) { flush(); continue; }
    flushList(); flushTable();
    para.push(line.trim());
  }
  flush();
  return out;
}

// ---------------------------------------------------------------- page
const CSS = fs.readFileSync(path.join(HERE, "guide.css"), "utf8");

function tocHtml(pages) {
  const rows = toc.filter((t) => t.level <= 3).map((t) => {
    const pg = pages ? String(pages.get(t.id) ?? "") : "000";
    return `<div class="t${t.level}"><a href="#${t.id}"><span class="no">${esc(t.no)}</span><span class="tt">${inline(t.title)}</span><span class="dots"></span><span class="pg">${pg}</span></a></div>`;
  }).join("");
  return `<section class="toc"><h1 class="toch">Contents</h1>${rows}</section>`;
}

function cover() {
  return `<section class="cover">
    <div class="ct">
      <div class="brand"><span class="leaf"></span>FreshNest</div>
      <h1>${esc(BOOK.h1)}</h1>
      <p class="sub">${esc(BOOK.sub)}</p>
      <img src="../screenshots/landing.jpg" class="cimg">
      <div class="facts">${BOOK.facts.map(([t, d]) => `<div><b>${esc(t)}</b>${esc(d)}</div>`).join("")}</div>
      <p class="date">Built from the project code on ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
    </div></section>`;
}

const files = fs.readdirSync(path.join(HERE, BOOK.dir)).filter((f) => f.endsWith(".md")).sort();
const sources = files.map((f) => fs.readFileSync(path.join(HERE, BOOK.dir, f), "utf8").replace(/\r\n/g, "\n").split("\n"));
// first look: number every part and chapter, so {{key}} can name one that comes later in the book
{
  let part = 0, chapter = 0;
  for (const lines of sources) {
    let fence = false;
    for (const line of lines) {
      if (/^```/.test(line)) { fence = !fence; continue; }
      if (fence || !/^#{1,2} /.test(line)) continue;
      const level = line.startsWith("## ") ? 2 : 1;
      if (level === 1) part++; else chapter++;
      const m = line.match(KEY_RE);
      if (!m) continue;
      if (KEYS.has(m[1])) problems.push(`the key {#${m[1]}} is used twice`);
      KEYS.set(m[1], level === 1 ? { no: String(part), id: `part-${part}` } : { no: String(chapter), id: `ch-${chapter}` });
    }
  }
}
let body = "";
for (const lines of sources) body += blocks(lines);
if (problems.length) { console.error("Fix these first:\n- " + problems.join("\n- ")); process.exit(1); }

const page = (pages) => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${esc(BOOK.title)}</title><style>${CSS}${BOOK.css}</style></head><body>${cover()}${tocHtml(pages)}<main><div class="mk">FN-GUIDE-MAIN-START</div>${body}</main></body></html>`;

fs.mkdirSync(path.dirname(HTML), { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
try {
  const tab = await browser.newPage();
  const print = async (pages) => {
    fs.writeFileSync(HTML, page(pages));
    await tab.goto(pathToFileURL(HTML).href, { waitUntil: "load" });
    return tab.pdf({ format: "A4", printBackground: true, preferCSSPageSize: true, outline: true, tagged: true });
  };
  // pass 1: find the page of every heading; pass 2: print with the page numbers in the contents
  const first = await print(null);
  const doc = await getDocument({ data: new Uint8Array(first), useSystemFonts: true }).promise;
  // page texts without any spaces, so line breaks and text runs cannot hide a heading
  const texts = [];
  for (let p = 1; p <= doc.numPages; p++) texts.push((await (await doc.getPage(p)).getTextContent()).items.map((x) => x.str).join("").replace(/\s+/g, ""));
  const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/\*\*|`|\*/g, "").replace(/&amp;/g, "&").replace(/\s+/g, "");
  const pages = new Map();
  let from = texts.findIndex((t) => t.includes("FN-GUIDE-MAIN-START"));
  if (from < 0) throw new Error("start marker not found in the PDF text");
  for (const t of toc) {
    const needle = (t.level === 1 ? "" : t.no) + strip(t.title).slice(0, 28);
    let found = -1;
    for (let p = from; p < texts.length; p++) if (texts[p].includes(needle)) { found = p; break; }
    if (found < 0) { console.warn("page not found for:", t.no, t.title); continue; }
    pages.set(t.id, found + 1);
    from = found;
  }
  const pdf = await print(pages);
  fs.writeFileSync(OUT, pdf);
  console.log(`saved ${path.relative(REPO, OUT)} (${doc.numPages} pages, ${(pdf.length / 1024 / 1024).toFixed(1)} MB)`);
} finally {
  await browser.close();
}
