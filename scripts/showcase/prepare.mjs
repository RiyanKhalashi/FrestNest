// Fresh video database + the two servers on their own ports (your normal dev database is never touched).
//   database freshnest_video (cloned from freshnest_video_tpl = migrated + seeded), API :4100, website :3100
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { chromium } from "playwright-core";
import { HERE, ROOT, FFMPEG, run, sleep, API, WEB } from "./director.mjs";

const PSQL = "C:/Program Files/PostgreSQL/18/bin/psql.exe";
const DB = "postgresql://freshnest:freshnest@localhost:5432/freshnest_video";
const TPL = "postgresql://freshnest:freshnest@localhost:5432/freshnest_video_tpl";
const ASSETS = path.join(HERE, "assets");
const BACKEND = path.join(ROOT, "backend");
const FRONTEND = path.join(ROOT, "frontend");

function psqlAdmin(sql) {
  const r = spawnSync(PSQL, ["-U", "postgres", "-h", "localhost", "-v", "ON_ERROR_STOP=1", "-q", "-c", sql], { env: { ...process.env, PGPASSWORD: "postgres" }, encoding: "utf8" });
  if (r.status !== 0) throw new Error("psql: " + r.stderr);
}
const npx = (args, cwd, env) => run(process.platform === "win32" ? "npx.cmd" : "npx", args, { cwd, env: { ...process.env, ...env }, shell: true });

/** The template: migrated and seeded once (locations, products, demo users). */
export async function ensureTemplate() {
  const r = spawnSync(PSQL, ["-U", "postgres", "-h", "localhost", "-At", "-c", "select 1 from pg_database where datname='freshnest_video_tpl'"], { env: { ...process.env, PGPASSWORD: "postgres" }, encoding: "utf8" });
  if (r.stdout.trim() === "1") return;
  console.log("creating the video database template…");
  psqlAdmin("CREATE DATABASE freshnest_video_tpl OWNER freshnest");
  for (const a of [["prisma", "migrate", "deploy"], ["tsx", "prisma/seed.ts"]]) {
    const x = await npx(a, BACKEND, { DATABASE_URL: TPL });
    if (x.code) throw new Error(a.join(" ") + "\n" + x.err);
  }
}

/** Sample verification documents + a photo of the stuck van (generated, clearly marked as samples). */
export async function makeAssets() {
  fs.mkdirSync(ASSETS, { recursive: true });
  const need = ["nid.png", "licence.png", "van.jpg"].filter((f) => !fs.existsSync(path.join(ASSETS, f)));
  if (!need.length) return;
  const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
  const p = await b.newPage({ viewport: { width: 860, height: 540 } });
  const doc = (title, rows, accent) => `<html><body style="margin:0;font-family:Segoe UI,Arial,sans-serif;background:#fff">
    <div style="width:860px;height:540px;box-sizing:border-box;padding:34px 40px;position:relative;overflow:hidden;background:linear-gradient(135deg,#fbfdf8,#eef5ea);border:10px solid ${accent}">
      <div style="font:700 15px Segoe UI;letter-spacing:.18em;color:${accent}">SAMPLE DOCUMENT · FRESHNEST DEMO ONLY</div>
      <div style="font:800 40px Segoe UI;color:#14261b;margin-top:8px">${title}</div>
      <div style="display:flex;gap:34px;margin-top:30px">
        <div style="width:170px;height:210px;border-radius:12px;background:#d9e3d6;display:grid;place-items:center;color:#7a8a7e;font:600 15px Segoe UI">PHOTO</div>
        <table style="font:500 22px Segoe UI;color:#22352a;border-spacing:0 10px">${rows.map(([k, v]) => `<tr><td style="color:#6b7b70;padding-right:24px">${k}</td><td><b>${v}</b></td></tr>`).join("")}</table>
      </div>
      <div style="position:absolute;right:-40px;bottom:70px;transform:rotate(-24deg);font:900 92px Segoe UI;color:rgba(180,35,24,.16);letter-spacing:.1em">SAMPLE</div>
    </div></body></html>`;
  await p.setContent(doc("National ID card", [["Name", "Abdul Mannan"], ["ID number", "0000 0000 00 (sample)"], ["Date of birth", "12 March 1985"], ["Address", "Shahjadpur, Sirajganj"]], "#1C8A55"));
  await p.screenshot({ path: path.join(ASSETS, "nid.png") });
  await p.setContent(doc("Trade licence", [["Business", "Sirajganj Sabji Ghar"], ["Owner", "Abdul Mannan"], ["Licence no.", "TL-2026-0417 (sample)"], ["Valid until", "30 June 2027"]], "#2B5C8C"));
  await p.screenshot({ path: path.join(ASSETS, "licence.png") });
  await b.close();
  // the van photo: the truck from the transporter banner art
  const r = await run(FFMPEG, ["-y", "-loglevel", "error", "-i", path.join(FRONTEND, "public/art/v3/transporter-banner.webp"), "-vf", "crop=600:450:1440:40", "-q:v", "3", path.join(ASSETS, "van.jpg")]);
  if (r.code) throw new Error("van photo: " + r.err);
}

/** Drop and recreate the video database, then load the demo market, 12 months of history and the video extras. */
export async function resetDatabase() {
  console.log("resetting the video database…");
  psqlAdmin("DROP DATABASE IF EXISTS freshnest_video WITH (FORCE)");
  psqlAdmin("CREATE DATABASE freshnest_video OWNER freshnest TEMPLATE freshnest_video_tpl");
  for (const f of ["prisma/demo.ts", "prisma/history.ts"]) {
    const x = await npx(["tsx", f], BACKEND, { DATABASE_URL: DB });
    if (x.code) throw new Error(f + "\n" + x.err);
  }
  // sample documents for the dealer waiting for verification
  const ids = path.join(BACKEND, "uploads/ids");
  fs.mkdirSync(ids, { recursive: true });
  const names = { nid: "5a3d0c0f1e" + crypto.randomBytes(7).toString("hex") + ".png", licence: "5a3d0c0f1e" + crypto.randomBytes(7).toString("hex") + ".png" };
  fs.copyFileSync(path.join(ASSETS, "nid.png"), path.join(ids, names.nid));
  fs.copyFileSync(path.join(ASSETS, "licence.png"), path.join(ids, names.licence));
  const filesJson = path.join(HERE, "out", "video-files.json");
  fs.writeFileSync(filesJson, JSON.stringify(names));
  const x = await npx(["tsx", JSON.stringify(path.join(HERE, "video-data.ts")), JSON.stringify(filesJson)], BACKEND, { DATABASE_URL: DB });
  if (x.code) throw new Error("video-data.ts\n" + x.err + x.out);
  console.log("  " + x.out.trim().split("\n").pop());
}

const kids = [];
async function waitFor(url, what) {
  for (let i = 0; i < 120; i++) {
    try { const r = await fetch(url); if (r.status < 500) return; } catch { /* not up yet */ }
    await sleep(500);
  }
  throw new Error(what + " did not start");
}
async function portBusy(url) { try { await fetch(url); return true; } catch { return false; } }

/** API on :4100 (video database) and the production build of the website on :3100. */
export async function startServers() {
  if (await portBusy(API + "/api/meta/products") || await portBusy(WEB + "/login")) throw new Error("ports 3100/4100 are already in use: stop the old video servers first");
  if (!fs.existsSync(path.join(FRONTEND, ".next/BUILD_ID"))) throw new Error("build the website first: cd frontend && API_URL=http://localhost:4100 NEXT_PUBLIC_SOCKET_URL=http://localhost:4100 npx next build");
  const log = (name) => fs.openSync(path.join(HERE, "out", name + ".log"), "w");
  kids.push(spawn("npx", ["tsx", "src/index.ts"], { cwd: BACKEND, shell: true, stdio: ["ignore", log("api"), log("api-err")], env: { ...process.env, DATABASE_URL: DB, PORT: "4100", WEB_ORIGIN: WEB, SMS_MODE: "log" } }));
  kids.push(spawn("npx", ["next", "start", "-p", "3100"], { cwd: FRONTEND, shell: true, stdio: ["ignore", log("web"), log("web-err")], env: { ...process.env, API_URL: API } }));
  await waitFor(API + "/api/meta/products", "API");
  await waitFor(WEB + "/login", "website");
  console.log("servers ready: website " + WEB + ", API " + API);
}
export function stopServers() {
  for (const k of kids) {
    if (process.platform === "win32") spawnSync("taskkill", ["/pid", String(k.pid), "/T", "/F"], { stdio: "ignore" });
    else k.kill();
  }
}
