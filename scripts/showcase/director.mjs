// FreshNest showcase recorder: drives the real website in Chrome inside a branded "stage" page,
// records it frame by frame (Chrome screencast -> ffmpeg) and logs every narration line with its time.
import { chromium } from "playwright-core";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const HERE = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(HERE, "../..");
export const OUT = path.join(HERE, "out");
const CACHE = path.join(HERE, "voice-cache");
const PY = path.join(HERE, ".venv/Scripts/python.exe");
const EDGE = path.join(HERE, ".venv/Scripts/edge-tts.exe");
export const FFMPEG = spawnSync(PY, ["-c", "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"], { encoding: "utf8" }).stdout.trim();
export const WEB = "http://localhost:3100";
export const API = "http://localhost:4100";
export const DB_URL = "postgresql://freshnest:freshnest@localhost:5432/freshnest_video";
const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
export const VOICE = process.env.VOICE ?? "en-US-AndrewMultilingualNeural";
const RATE = process.env.RATE ?? "+0%";
export const FPS = 30;
const K = 1.2; // stage design px -> page px
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

const require = createRequire(path.join(ROOT, "package.json"));
export const pg = require("pg");

// ------------------------------------------------------------------ voice (Microsoft Edge neural voices, cached)
const durFile = path.join(CACHE, "durations.json");
const durs = fs.existsSync(durFile) ? JSON.parse(fs.readFileSync(durFile, "utf8")) : {};
export function clipFor(text, voice = VOICE, rate = RATE) {
  const key = crypto.createHash("sha1").update(`${voice}|${rate}|${text}`).digest("hex").slice(0, 16);
  return { key, file: path.join(CACHE, key + ".mp3") };
}
export function run(cmd, args, opts = {}) {
  return new Promise((res) => {
    const p = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"], ...opts });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => res({ code, out, err }));
  });
}
export async function audioSeconds(file) {
  const r = await run(FFMPEG, ["-hide_banner", "-i", file, "-f", "null", "-"]);
  const m = [...r.err.matchAll(/time=(\d+):(\d+):([\d.]+)/g)].pop();
  if (!m) throw new Error("cannot read the length of " + file);
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
}
const inflight = new Map();
let active = 0;
const queue = [];
const slot = () => new Promise((r) => { if (active < 2) { active++; r(); } else queue.push(r); });
const release = () => { const n = queue.shift(); if (n) n(); else active--; };
export function tts(text, voice = VOICE, rate = RATE) {
  const { key, file } = clipFor(text, voice, rate);
  if (fs.existsSync(file) && durs[key]) return Promise.resolve({ file, dur: durs[key] });
  if (!inflight.has(key)) inflight.set(key, (async () => {
    await slot();
    try {
      for (let i = 0; i < 6 && !fs.existsSync(file); i++) {
        const tmp = file.replace(/\.mp3$/, ".part.mp3");
        const r = await run(EDGE, ["--voice", voice, "--rate=" + rate, "--text", text, "--write-media", tmp]);
        if (r.code === 0 && fs.existsSync(tmp) && fs.statSync(tmp).size > 2000) {
          // Windows may still hold the new file for a moment (e.g. a virus scan): retry the rename
          for (let k = 0; k < 25; k++) { try { fs.renameSync(tmp, file); break; } catch { await sleep(200); } }
        } else { console.warn(`  voice retry ${i + 1}: ${(r.err || "").trim().slice(-160)}`); await sleep(2500 * (i + 1)); }
      }
    } finally { release(); }
    if (!fs.existsSync(file)) throw new Error("Voice failed for: " + text);
    durs[key] = await audioSeconds(file);
    fs.writeFileSync(durFile, JSON.stringify(durs));
    return { file, dur: durs[key] };
  })());
  return inflight.get(key);
}

// ------------------------------------------------------------------ API + database helpers for off-camera steps
/** Log in as a demo user and get a small API client (for things that happen "elsewhere", e.g. another dealer's bid). */
export async function apiAs(phone) {
  const r = await fetch(API + "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, password: "freshnest123" }) });
  if (!r.ok) throw new Error(`api login ${phone}: ${r.status}`);
  const cookie = r.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
  return async (p, body, method) => {
    const res = await fetch(API + "/api" + p, { method: method ?? (body ? "POST" : "GET"), headers: { cookie, ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${method ?? (body ? "POST" : "GET")} ${p}: ${res.status} ${JSON.stringify(j)}`);
    return j;
  };
}
export async function dbConnect() { const c = new pg.Client({ connectionString: DB_URL }); await c.connect(); return c; }

// ------------------------------------------------------------------ the director
export class Director {
  /** lang: caption language (en | bn); voice/rate: the speaking voice; pace: share of the normal pauses and pointer/typing time (0.7 = 30% quicker) */
  constructor({ fast = false, lang = "en", voice = VOICE, rate = RATE, pace = 1 } = {}) {
    this.fast = fast;
    this.lang = lang; this.voice = voice; this.rate = rate; this.pace = pace;
    this.out = path.join(OUT, lang);
    fs.mkdirSync(this.out, { recursive: true });
    this.kicker = "FreshNest";
    this.cursorOn = false;
    this.cx = 1300; this.cy = 700;
    this.voiceJobs = [];
  }

  async launch() {
    this.browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--force-color-profile=srgb", "--disable-features=Translate"] });
    // the stage is designed at 1600 x 900 and scaled by K = 1.2 into this 1920 x 1080 page (native 1080p frames)
    this.ctx = await this.browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1, locale: "en-GB" });
    // inside the app frame only: no scrollbars, no framework overlays
    await this.ctx.addInitScript(() => {
      if (window.top === window) return;
      const css = "html{scrollbar-width:none} ::-webkit-scrollbar{display:none} nextjs-portal{display:none!important}";
      const add = () => { const s = document.createElement("style"); s.textContent = css; (document.head || document.documentElement).appendChild(s); };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
    });
    this.page = await this.ctx.newPage();
    this.page.on("pageerror", (e) => console.warn("  [page error]", e.message));
    const html = fs.readFileSync(path.join(HERE, "stage.html"), "utf8");
    await this.page.route(WEB + "/__stage", (r) => r.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: html }));
    await this.page.goto(WEB + "/__stage");
    await this.page.waitForFunction(() => !!window.stage);
    await this.st((l) => window.stage.lang(l), this.lang);
    await this.page.evaluate(() => document.fonts.ready);
    this.f = this.page.frame({ name: "app" });
  }
  async close() { await this.browser?.close(); }
  st(fn, arg) { return this.page.evaluate(fn, arg); }
  wait(ms) { return sleep(this.fast ? Math.min(ms, 60) : ms * this.pace); }

  // ---------------------------------------------------------------- recording
  async scene(id, title, fn) {
    console.log(`> scene ${id} ${title}${this.fast ? " (fast, not recorded)" : ""}`);
    await this.startScene(id, title);
    try { await fn(); } finally { await this.endScene(); }
  }
  async startScene(id, title) {
    this.sc = { id, title, events: [] };
    if (this.fast) return;
    const file = path.join(this.out, `scene-${id}.mp4`);
    this.ff = spawn(FFMPEG, ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "pipe:0",
      "-vf", "scale=1920:1080:flags=lanczos", "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", "-r", String(FPS), file], { stdio: ["pipe", "ignore", "inherit"] });
    this.ff.stdin.on("error", () => {});
    this.ffDone = new Promise((r) => this.ff.on("close", r));
    this.cdp = await this.ctx.newCDPSession(this.page);
    this.cur = null; this.ticks = 0; this.pausedMs = 0; this.pausedAt = null; this.t0 = undefined;
    this.cdp.on("Page.screencastFrame", (fr) => {
      this.cdp.send("Page.screencastFrameAck", { sessionId: fr.sessionId }).catch(() => {});
      this.pump();
      this.cur = Buffer.from(fr.data, "base64");
      this.frameSize = [fr.metadata.deviceWidth, fr.metadata.deviceHeight];
    });
    await this.cdp.send("Page.startScreencast", { format: "jpeg", quality: 93, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
    await this.st(() => { document.body.style.outlineColor = "transparent"; requestAnimationFrame(() => (document.body.style.outlineColor = "")); });
    for (let i = 0; i < 250 && !this.cur; i++) await sleep(20);
    if (!this.cur) throw new Error("no screencast frames");
    this.t0 = performance.now();
    this.timer = setInterval(() => this.pump(), 8);
  }
  elapsed() { if (this.t0 === undefined) return 0; return ((this.pausedAt ?? performance.now()) - this.t0 - this.pausedMs) / 1000; }
  pump() {
    if (!this.ff || !this.cur || this.pausedAt !== null || this.t0 === undefined) return;
    const target = Math.floor(this.elapsed() * FPS);
    while (this.ticks < target) { this.ff.stdin.write(this.cur); this.ticks++; }
  }
  /** Leave time out of the video (slow off-camera work). Never pause in the middle of a spoken line unless the screen is hidden. */
  pause() { if (this.fast || !this.ff || this.pausedAt !== null) return; this.pump(); this.pausedAt = performance.now(); }
  resume() { if (this.fast || !this.ff || this.pausedAt === null) return; this.pausedMs += performance.now() - this.pausedAt; this.pausedAt = null; }
  async endScene() {
    const sc = this.sc;
    if (this.fast || !this.ff) return;
    this.resume(); this.pump(); clearInterval(this.timer);
    await this.cdp.send("Page.stopScreencast").catch(() => {});
    await this.cdp.detach().catch(() => {});
    this.ff.stdin.end(); await this.ffDone; this.ff = null;
    sc.duration = this.ticks / FPS;
    sc.frameSize = this.frameSize;
    fs.writeFileSync(path.join(this.out, `scene-${sc.id}.json`), JSON.stringify(sc, null, 1));
    console.log(`  recorded ${sc.id}: ${sc.duration.toFixed(1)} s, ${sc.events.length} lines`);
  }

  // ---------------------------------------------------------------- narration + captions
  /** Show the caption, speak it, and run the on-screen actions at the same time. Waits for whichever is longer. */
  async say(text, actions, o = {}) {
    const spoken = o.voice ?? text;
    let clip = null;
    if (this.fast) this.voiceJobs.push(tts(spoken, this.voice, this.rate).catch((e) => console.warn("  " + e.message)));
    else {
      const c = clipFor(spoken, this.voice, this.rate);
      if (!fs.existsSync(c.file)) this.pause();
      clip = await tts(spoken, this.voice, this.rate);
      this.resume();
    }
    await this.st(([k, t]) => window.stage.caption(k, t), [this.kicker, text]);
    const start = this.elapsed();
    if (clip) this.sc.events.push({ t: start + 0.12, dur: clip.dur, file: path.basename(clip.file), text, kicker: this.kicker, short: !!o.short });
    const until = start + 0.12 + (clip ? clip.dur : 0) + (o.hold ?? 0.2 + 0.25 * this.pace);
    if (actions) await actions();
    if (!this.fast) while (this.elapsed() < until) await sleep(12);
  }
  /** Marks a cut point for the short version without speaking (e.g. a silent action worth keeping). */
  mark(label, short = false) { if (!this.fast) this.sc.events.push({ t: this.elapsed(), dur: 0, file: null, text: label, kicker: this.kicker, short, silent: true }); }

  async card(html, line, o = {}) {
    await this.cursor(false);
    await this.st((h) => window.stage.card(h), html);
    await this.wait(850);
    if (line) await this.say(line, o.during, o); else if (o.during) await o.during();
    if (o.wait) await this.wait(o.wait);
    if (!o.keep) await this.uncard();
  }
  async uncard() { await this.st(() => window.stage.uncard()); await this.wait(800); }

  // ---------------------------------------------------------------- pointer + actions inside the app
  async cursor(on) {
    if (this.cursorOn === on) return;
    this.cursorOn = on;
    await this.st((v) => window.stage.cursorShow(v), on);
  }
  async moveTo(x, y) {
    if (!this.cursorOn) {
      this.cx = Math.min(1480, x + 150); this.cy = Math.min(840, y + 110);
      await this.st(([a, b]) => window.stage.cursorTo(a, b, 0), [this.cx, this.cy]);
      await this.cursor(true);
      await this.wait(180);
    }
    const dist = Math.hypot(x - this.cx, y - this.cy);
    const ms = this.fast ? 0 : Math.round(Math.min(950, Math.max(300, 200 + dist * 0.55)) * this.pace);
    await this.st(([a, b, m]) => window.stage.cursorTo(a, b, m), [x, y, ms]);
    if (ms) await sleep(ms);
    await this.page.mouse.move(x * K, y * K);
    this.cx = x; this.cy = y;
  }
  /** Element box in stage design coordinates (1600 x 900), through every scale/zoom on the way. */
  async box(loc) {
    const r = await loc.evaluate((el) => { const b = el.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
    const a = await this.st(() => window.stage.appBox());
    return { x: (a.x + r.x * a.s) / K, y: (a.y + r.y * a.s) / K, width: (r.w * a.s) / K, height: (r.h * a.s) / K };
  }
  /** The box once scrolling/animation has stopped moving it. */
  async stableBox(loc) {
    let prev = await this.box(loc);
    for (let i = 0; i < 50; i++) {
      await sleep(45);
      const b = await this.box(loc);
      if (Math.abs(b.x - prev.x) < 0.5 && Math.abs(b.y - prev.y) < 0.5 && Math.abs(b.height - prev.height) < 0.5) return b;
      prev = b;
    }
    return prev;
  }
  /** Scroll (smoothly when recording) until the element is comfortably on screen. */
  async reveal(loc, block = "center") {
    const ok = await loc.evaluate((el) => { const r = el.getBoundingClientRect(); return r.height > 0 && r.top >= 70 && r.bottom <= window.innerHeight - 16; });
    if (ok) return;
    await loc.evaluate((el, [b, how]) => el.scrollIntoView({ behavior: how, block: b }), [block, this.fast ? "instant" : "smooth"]);
    await this.stableBox(loc);
  }
  async point(loc, o = {}) {
    await loc.waitFor({ state: "visible", timeout: o.timeout ?? 15000 });
    await this.reveal(loc, o.block);
    const b = await this.stableBox(loc);
    const x = b.x + b.width * (o.fx ?? 0.5), y = b.y + b.height * (o.fy ?? 0.5);
    await this.moveTo(x, y);
    return { x, y, b };
  }
  async click(loc, o = {}) {
    const p = await this.point(loc, o);
    await this.st(([x, y]) => window.stage.ripple(x, y), [p.x, p.y]);
    await this.page.mouse.click(p.x * K, p.y * K);
    await this.wait(o.after ?? 450);
  }
  /** Click something that should open a dialog (or show `expect`); click again if the page was still updating. */
  async open(loc, expect, o = {}) {
    const target = expect ?? this.f.locator(".modal").last();
    for (let i = 0; i < 3; i++) {
      await this.click(loc, o);
      try { await target.waitFor({ state: "visible", timeout: 2500 }); return; } catch { await this.wait(400); }
    }
    throw new Error("nothing opened after clicking " + loc);
  }
  async type(loc, text, o = {}) {
    await this.click(loc, { after: 120 });
    if (o.clear !== false) await loc.fill("");
    await loc.pressSequentially(String(text), { delay: this.fast ? 0 : Math.round((o.delay ?? 55) * this.pace) });
    await this.wait(o.after ?? 300);
  }
  /** Pick an <select> option whose text starts with `text` (native pop-ups do not show in recordings, so the value just changes). */
  async select(loc, text) {
    const p = await this.point(loc);
    await this.st(([x, y]) => window.stage.ripple(x, y), [p.x, p.y]);
    await this.wait(220);
    const value = await loc.evaluate((s, t) => { const o = [...s.options].find((x) => x.textContent.trim().startsWith(t)); return o ? o.value : null; }, text);
    if (value === null) throw new Error(`no option "${text}"`);
    await loc.selectOption(value);
    await this.wait(550);
  }
  async scroll(dy, ms = 900) { await this.f.evaluate(([d, how]) => window.scrollBy({ top: d, behavior: how }), [dy, this.fast ? "instant" : "smooth"]); await this.wait(ms); }
  async scrollTop() { await this.f.evaluate((how) => window.scrollTo({ top: 0, behavior: how }), this.fast ? "instant" : "smooth"); await this.wait(800); }
  async spot(loc, o = {}) {
    if (o.cursorOff !== false) await this.cursor(false);
    await loc.waitFor({ state: "visible", timeout: 15000 });
    await this.reveal(loc, o.block);
    const b = await this.stableBox(loc);
    await this.st(([x, y, w, h]) => window.stage.spot(x, y, w, h), [b.x, b.y, b.width, b.height]);
    await this.wait(450);
  }
  async unspot() { await this.st(() => window.stage.unspot()); await this.wait(380); }
  async zoom(loc, s = 1.5) {
    await this.cursor(false);
    await loc.waitFor({ state: "visible", timeout: 15000 });
    await this.reveal(loc);
    const b = await this.stableBox(loc);
    await this.st(([x, y, z]) => window.stage.zoom(x, y, z), [b.x + b.width / 2, b.y + b.height / 2, s]);
    await this.wait(1000);
  }
  async unzoom() { await this.st(() => window.stage.unzoom()); await this.wait(1000); }
  /** Wait for the app's confirmation message (a warning only: a live notification can replace it quickly). */
  async toast(re, timeout = 12000) {
    try { await this.f.locator(".toast").filter({ hasText: re }).waitFor({ state: "visible", timeout }); }
    catch { const t = await this.f.locator(".toast").textContent({ timeout: 300 }).catch(() => "(no toast)"); console.warn(`  expected a message like ${re}, saw: ${t}`); }
  }

  // ---------------------------------------------------------------- people and pages
  async login(phone) {
    if (!this.f.url().startsWith(WEB)) await this.f.goto(WEB + "/login");
    const status = await this.f.evaluate(async (ph) => {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: ph, password: "freshnest123" }) });
      return r.status;
    }, phone);
    if (status !== 200) throw new Error(`login ${phone}: ${status}`);
  }
  async goto(p) { await this.f.goto(WEB + p, { waitUntil: "load" }); await this.settle(); }
  async settle() {
    await this.f.waitForFunction(() => !document.querySelector(".boot") && ![...document.querySelectorAll("p.muted")].some((p) => p.textContent.trim() === "Loading…"), null, { timeout: 20000 })
      .catch(() => console.warn("  settle: still loading"));
    await this.wait(350);
  }
  /** Switch who is on screen: the window fades out, we log in off camera, it fades back in on their page. */
  async as(user, p) {
    await this.cursor(false);
    await this.st(() => window.stage.win(false));
    await this.wait(600);
    this.pause();
    await this.login(user.phone);
    await this.goto(p ?? user.home);
    await this.st(([n, c, l]) => window.stage.who(n, c, l), [user.badge, user.color, user.letter]);
    this.resume();
    await this.st(() => window.stage.win(true));
    await this.wait(650);
  }
  /** Click a link in the app's side menu, by its label or its address ("/farmer/sales"). */
  async nav(label) {
    const link = label.startsWith("/") ? this.f.locator(`aside.side nav a[href='${label}']`) : this.f.locator("aside.side nav a", { hasText: label });
    await this.click(link.first());
    await this.settle();
  }
}

/** Title-card markup helpers */
export const chapter = (n, title, sub, word = "Chapter", wordFirst = false) =>
  `<div class="ch">${wordFirst ? `${word}<b>${n}</b>` : `<b>${n}</b>${word}`}</div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ""}`;
