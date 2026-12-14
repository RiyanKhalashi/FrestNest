// Full diagrams for the defense slides, one complete diagram per slide (the style of the reference deck):
// landscape layouts, bold text, light-blue lane and lifeline headers. Content comes from the report's specs
// (../report/make-diagrams.mjs) and the Prisma schema, so it matches the report and the code.
//   use case (landscape), 4 activity diagrams, 8 sequence diagrams, class diagram, ER diagram (all 22 tables)
// Run: node diagrams-full.mjs   (writes diagrams-full/*.drawio, *.png and manifest.json)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPORT = path.join(HERE, "..", "report");
const OUT = path.join(HERE, "diagrams-full");
fs.mkdirSync(OUT, { recursive: true });
const DRAWIO = pathToFileURL(path.join(REPORT, "drawio.mjs")).href;
const { Diagram, S } = await import(DRAWIO);

// ---------- the report's specs: load make-diagrams.mjs with flow() and sequence() captured instead of drawn
let src = fs.readFileSync(path.join(REPORT, "make-diagrams.mjs"), "utf8");
const IMPORT = 'import { Diagram, flow, S, sequence } from "./drawio.mjs";';
if (!src.includes(IMPORT)) throw new Error("make-diagrams.mjs: import line changed");
src = src.replace(IMPORT, `import { Diagram, S } from "${DRAWIO}";
const flow = (...args) => ({ kind: "flow", args });
const sequence = (...args) => ({ kind: "sequence", args });`);
src = src.slice(0, src.indexOf("// ================================================================ write files")) + "\nexport { diagrams };\n";
const tmp = path.join(HERE, ".report-specs-full.mjs");
fs.writeFileSync(tmp, src);
const { diagrams: R } = await import(pathToFileURL(tmp).href);
fs.unlinkSync(tmp);

const BLUE = "#dae8fc", GUARD = "#1f3864";
const manifest = [];
const save = (file, d, meta) => {
  fs.writeFileSync(path.join(OUT, file + ".drawio"), d.xml());
  manifest.push({ file: file + ".png", ...meta });
};

// text width in Helvetica / Arial (per-mille widths), used to size boxes so labels fit
const REG = [[556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500],
  [667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611]];
const BOLD = [[556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500],
  [722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611]];
const charW = (ch, bold) => {
  const c = ch.charCodeAt(0), t = bold ? BOLD : REG;
  if (c >= 97 && c <= 122) return t[0][c - 97];
  if (c >= 65 && c <= 90) return t[1][c - 65];
  if (c >= 48 && c <= 57) return 556;
  return { "[": 333, "]": 333, ",": 278, " ": 278, "_": 556, "-": 333, ".": 278, "/": 278, ":": 333, "(": 333, ")": 333, "'": 238, "?": 611, "+": 584, "«": 556, "»": 556 }[ch] ?? 600;
};
const textW = (str, px, bold = true) => ([...String(str)].reduce((w, ch) => w + charW(ch, bold), 0) * px) / 1000;
// lines a label needs in a box of inner width w (word wrap)
const lines = (str, px, w) => {
  let n = 1, cur = 0;
  for (const word of String(str).split(" ")) {
    const ww = textW(word + " ", px);
    if (cur + ww > w && cur > 0) { n++; cur = ww; } else cur += ww;
  }
  return n;
};

// =====================================================================================================
// Activity diagrams: two swimlanes across the slide, every row only as tall as it needs
// =====================================================================================================
const FA = 17;
const PORT = { t: [0.5, 0], b: [0.5, 1], l: [0, 0.5], r: [1, 0.5] };
const ports = (p) => {
  if (!p) return "";
  const [e, n] = p.split("-");
  return `exitX=${PORT[e][0]};exitY=${PORT[e][1]};exitDx=0;exitDy=0;entryX=${PORT[n][0]};entryY=${PORT[n][1]};entryDx=0;entryDy=0;`;
};
const AST = {
  action: `rounded=1;whiteSpace=wrap;html=1;arcSize=30;fontStyle=1;fontSize=${FA};spacingLeft=6;spacingRight=6;spacingTop=0;spacingBottom=0;strokeWidth=1.3;`,
  decision: `rhombus;whiteSpace=wrap;html=1;fontStyle=1;fontSize=${FA};spacingLeft=26;spacingRight=26;spacingTop=0;spacingBottom=0;strokeWidth=1.3;`,
  start: S.start,
  end: S.end,
  lane: `swimlane;html=1;startSize=34;fontStyle=1;fontSize=20;fillColor=${BLUE};swimlaneFillColor=#ffffff;strokeColor=#000000;strokeWidth=1.3;`,
  flow: `edgeStyle=orthogonalEdgeStyle;rounded=0;orthogonalLoop=1;jettySize=auto;html=1;endArrow=block;endFill=1;endSize=7;strokeWidth=1.2;fontSize=${FA - 1};fontStyle=1;labelBackgroundColor=#ffffff;`,
};
function activity(spec) {
  const [name, lanes, nodes, edges] = spec.args;
  const d = new Diagram(name);
  const LW = 800, HEADER = 34, GAP = 12, DGAP = 26;
  const X = { s: 190, m: 590, y: LW + LW / 2 };
  const W = { s: 330, m: 410, y: 520 };
  const geo = {};
  for (const [k, [kind, text, row, col]] of Object.entries(nodes)) {
    if (kind === "start" || kind === "end") { geo[k] = [24, 24]; continue; }
    const w = kind === "decision" ? W[col] - 40 : W[col];
    const inner = kind === "decision" ? w * 0.62 : w - 14;
    const n = lines(text, FA, inner);
    geo[k] = [w, kind === "decision" ? Math.max(36, n * 20 + 16) : Math.max(28, n * 20 + 8)];
  }
  const rowsH = {};
  for (const [k, n] of Object.entries(nodes)) rowsH[n[2]] = Math.max(rowsH[n[2]] ?? 0, geo[k][1]);
  const rowKeys = Object.keys(rowsH).map(Number).sort((a, b) => a - b);
  const cy = {};
  let y = HEADER + 10;
  const hasDecision = (r) => Object.values(nodes).some((n) => n[2] === r && n[0] === "decision");
  for (const r of rowKeys) { cy[r] = y + rowsH[r] / 2; y += rowsH[r] + (hasDecision(r) ? DGAP : GAP); }
  const height = y + 4;
  lanes.forEach((l, i) => d.vertex(l, i * LW, 0, LW, height, AST.lane));
  const ids = {};
  for (const [k, [kind, text, row, col]] of Object.entries(nodes)) {
    const [w, h] = geo[k];
    ids[k] = d.vertex(kind === "start" || kind === "end" ? "" : text, X[col] - w / 2, cy[row] - h / 2, w, h, AST[kind]);
  }
  for (const [a, b, text = "", p = "", labelX] of edges) d.edge(ids[a], ids[b], text, AST.flow + ports(p), labelX === undefined ? {} : { labelX });
  return d;
}
const ACT = [["activity-farmer", "Farmer"], ["activity-dealer", "Dealer"], ["activity-transporter", "Transport Provider"], ["activity-admin", "Admin"]];
for (const [key, title] of ACT) save(key, activity(R[key]()), { kind: "activity", title });

// =====================================================================================================
// Sequence diagrams: blue lifeline heads, bold messages, compact rows
// =====================================================================================================
const FQ = { msg: 15, head: 16, guard: 14 };
// ACTIVATION: thin activation bars on Web App / Server / Timer for each interaction, and on the database
// (or SMS service) from a request until its reply. SIMPLE: plain-word message labels from simple-labels.json.
const ACTIVATION = true, SIMPLE = true;
const ACT_W = 12;
function seq(name, participants, steps, pitch = 25, act = ACTIVATION) {
  const d = new Diagram(name);
  const idx = Object.fromEntries(participants.map((p, i) => [p.key, i]));
  const flat = (list) => list.flatMap((s) => (s.alt ? s.alt.flatMap((b) => flat(b.steps)) : s.opt ? flat(s.steps) : [s]));
  const head = (p) => (p.actor ? Math.max(60, textW(p.label, FQ.head)) : textW(p.label, FQ.head) + 28);
  const gaps = participants.slice(1).map((p, i) => Math.max(150, (head(participants[i]) + head(p)) / 2 + 26));
  const msgs = flat(steps);
  for (const s of msgs.filter((s) => s.self)) { const i = idx[s.self]; if (i < gaps.length) gaps[i] = Math.max(gaps[i], 30 + 8 + textW(s.text, FQ.msg) + 14); }
  for (const s of msgs.filter((s) => !s.self).sort((a, b) => Math.abs(idx[a.from] - idx[a.to]) - Math.abs(idx[b.from] - idx[b.to]))) {
    const lo = Math.min(idx[s.from], idx[s.to]), hi = Math.max(idx[s.from], idx[s.to]);
    const have = gaps.slice(lo, hi).reduce((a, b) => a + b, 0), want = textW(s.text, FQ.msg) + 24;
    if (want > have) for (let i = lo; i < hi; i++) gaps[i] += (want - have) / (hi - lo);
  }
  const left = Math.max(70, head(participants[0]) / 2 + 10);
  const xs = {};
  participants.forEach((p, i) => { xs[p.key] = i === 0 ? left : xs[participants[i - 1].key] + Math.ceil(gaps[i - 1]); });
  const order = idx;
  let y = 92;
  const frames = [];
  const keysIn = (list) => list.flatMap((s) => (s.alt ? s.alt.flatMap((b) => keysIn(b.steps)) : s.opt ? keysIn(s.steps) : s.self ? [s.self] : [s.from, s.to]));
  // an "interaction" (chain) starts when an actor sends a request, or the timer starts a new round of work
  const isActor = (k) => !!participants[idx[k]].actor;
  const isTimer = (k) => /^Timer/.test(participants[idx[k]].label);
  const touches = (s, k) => !!s && (s.self === k || s.from === k || s.to === k);
  const recs = [];
  let chain = 0, nextChain = 0, last = null;
  const run = (list) => {
    for (const s of list) {
      if (s.alt || s.opt) {
        const branches = s.alt ?? [{ guard: s.opt, steps: s.steps }];
        const keys = keysIn(branches.flatMap((b) => b.steps));
        const lo = Math.min(...keys.map((k) => order[k])), hi = Math.max(...keys.map((k) => order[k]));
        const selfAtHi = branches.some((b) => b.steps.some((t) => t.self && order[t.self] === hi));
        const fx = xs[participants[lo].key] - 60, fw = xs[participants[hi].key] - xs[participants[lo].key] + 120 + (selfAtHi ? 170 : 0);
        const top = y;
        y += 4;
        const seps = [];
        const savedChain = chain, savedLast = last;
        branches.forEach((b, i) => {
          chain = savedChain; last = savedLast; // every branch goes on from the same point
          if (i > 0) { seps.push(y); y += 4; }
          const g = `[${b.guard}]`;
          d.vertex(g, fx + (i === 0 ? 44 : 6), y, Math.ceil(textW(g, FQ.guard) + 8), 20, `text;html=1;fontSize=${FQ.guard};fontStyle=1;fontColor=${GUARD};align=left;verticalAlign=middle;spacingLeft=3;fillColor=#ffffff;`);
          y += 32;
          run(b.steps);
          y -= 8;
        });
        y += 4;
        frames.push({ fx, top, fw, h: y - top, label: s.alt ? "alt" : "opt", seps });
        y += 22;
      } else if (s.self) {
        recs.push({ s, y, chain }); last = s;
        y += act ? 36 : 30; // room so the next label does not sit on the loop's arrow
      } else {
        if (!s.reply && (isActor(s.from) || (isTimer(s.from) && !touches(last, s.from)))) chain = ++nextChain;
        recs.push({ s, y, chain }); last = s;
        y += pitch;
      }
    }
  };
  run(steps);
  const height = y + 4;
  // activation bars
  const bars = [];
  if (act) {
    const callee = (k) => k === "db" || k === "sms";
    const span = {};
    const add = (p, c, a, b) => { const k = p + "|" + c; const v = span[k]; span[k] = v ? [Math.min(v[0], a), Math.max(v[1], b)] : [a, b]; };
    recs.forEach((r, i) => {
      const s = r.s;
      if (s.self) { if (!isActor(s.self) && !callee(s.self)) add(s.self, r.chain, r.y - 12, r.y + 16); return; }
      for (const p of [s.from, s.to]) {
        if (isActor(p)) continue;
        if (callee(p)) {
          if (p === s.to && !s.reply) {
            const nx = recs[i + 1];
            // a reply from the callee ends its bar; a second request straight after from the same caller keeps it busy
            const end = nx && nx.s.reply && nx.s.from === p ? nx.y
              : nx && !nx.s.reply && !nx.s.self && nx.s.to === p && nx.s.from === s.from && nx.chain === r.chain ? nx.y : r.y;
            bars.push([p, r.y - 4, end + 4]);
          }
          continue;
        }
        add(p, r.chain, r.y - 4, r.y + 4);
      }
    });
    for (const [k, [a, b]] of Object.entries(span)) bars.push([k.split("|")[0], a, Math.max(b, a + 16)]);
    // bars on the same lifeline that touch or almost touch become one bar
    bars.sort((u, v) => (u[0] === v[0] ? u[1] - v[1] : u[0] < v[0] ? -1 : 1));
    for (let i = bars.length - 1; i > 0; i--) {
      const [p0, a0, b0] = bars[i - 1], [p1, a1, b1] = bars[i];
      if (p0 === p1 && a1 <= b0 + 8) { bars[i - 1] = [p0, a0, Math.max(b0, b1)]; bars.splice(i, 1); }
    }
  }
  const active = (p, yy) => bars.some(([q, a, b]) => q === p && yy >= a && yy <= b);
  for (const r of recs) {
    const s = r.s;
    if (s.self) {
      const o = active(s.self, r.y) ? ACT_W / 2 : 0, x = xs[s.self] + o;
      d.line(x, r.y - 8, x, r.y + 12, s.text, `html=1;align=left;spacingLeft=6;verticalAlign=middle;endArrow=block;endFill=1;endSize=6;rounded=0;fontSize=${FQ.msg};fontStyle=1;labelPosition=right;labelBackgroundColor=#ffffff;`, [[x + 28, r.y - 8], [x + 28, r.y + 12]]);
      continue;
    }
    const dir = xs[s.to] > xs[s.from] ? 1 : -1;
    const x1 = xs[s.from] + (active(s.from, r.y) ? dir * ACT_W / 2 : 0), x2 = xs[s.to] - (active(s.to, r.y) ? dir * ACT_W / 2 : 0);
    // a long message whose centred label would hide a busy bar in between: slide the label into the widest free gap
    let labelX;
    if (act) {
      const lo = Math.min(x1, x2), hi = Math.max(x1, x2), lw = textW(s.text, FQ.msg) + 10;
      const busy = bars.filter(([q, a, b]) => q !== s.from && q !== s.to && xs[q] > lo && xs[q] < hi && a < r.y && b > r.y - 22)
        .map(([q]) => [xs[q] - ACT_W / 2 - 4, xs[q] + ACT_W / 2 + 4]).sort((u, v) => u[0] - v[0]);
      const mid = (x1 + x2) / 2;
      if (busy.some(([a, b]) => a < mid + lw / 2 && b > mid - lw / 2)) {
        const free = [];
        let at = lo;
        for (const [a, b] of busy) { free.push([at, a]); at = b; }
        free.push([at, hi]);
        const [ga, gb] = free.reduce((m, g) => (g[1] - g[0] > m[1] - m[0] ? g : m));
        labelX = +((2 * ((ga + gb) / 2 - x1)) / (x2 - x1) - 1).toFixed(3);
      }
    }
    const lid = d.line(x1, r.y, x2, r.y, s.text, s.reply
      ? `html=1;verticalAlign=bottom;endArrow=open;dashed=1;endFill=0;endSize=8;fontSize=${FQ.msg};fontStyle=1;labelBackgroundColor=#ffffff;`
      : `html=1;verticalAlign=bottom;endArrow=block;endFill=1;endSize=7;fontSize=${FQ.msg};fontStyle=1;labelBackgroundColor=#ffffff;`);
    if (labelX !== undefined) d.cells.find((c) => c.id === lid).labelX = labelX;
  }
  const lifelines = participants.map((p) => {
    const x = xs[p.key];
    if (p.actor) {
      return { kind: "v", id: "l" + p.key, value: p.label, x: x - 14, y: 4, w: 28, h: height - 4, parent: "1",
        style: `shape=umlLifeline;participant=umlActor;perimeter=lifelinePerimeter;whiteSpace=nowrap;html=1;container=0;collapsible=0;recursiveResize=0;verticalAlign=top;spacingTop=34;outlineConnect=0;portConstraint=eastwest;size=36;fontSize=${FQ.head};fontStyle=1;` };
    }
    const w = Math.ceil(textW(p.label, FQ.head) + 24);
    return { kind: "v", id: "l" + p.key, value: p.label, x: x - w / 2, y: 8, w, h: height - 8, parent: "1",
      style: `shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;size=40;fontSize=${FQ.head};fontStyle=1;fillColor=${BLUE};strokeWidth=1.3;` };
  });
  const frameCells = [];
  for (const f of frames) {
    frameCells.push({ kind: "v", id: "f" + frameCells.length, value: f.label, x: f.fx, y: f.top, w: f.fw, h: f.h, parent: "1",
      style: `shape=umlFrame;whiteSpace=wrap;html=1;width=38;height=22;fontSize=${FQ.guard};fontStyle=1;fillColor=none;strokeWidth=1.3;` });
    for (const sy of f.seps) frameCells.push({ kind: "e", id: "s" + frameCells.length, value: "", style: "endArrow=none;dashed=1;html=1;strokeWidth=1.2;", sourcePoint: [f.fx, sy], targetPoint: [f.fx + f.fw, sy], points: [] });
  }
  const barCells = bars.map(([p, a, b], i) => ({ kind: "v", id: "a" + i, value: "", x: xs[p] - ACT_W / 2, y: a, w: ACT_W, h: b - a, parent: "1",
    style: "rounded=0;whiteSpace=wrap;html=1;fillColor=#ffffff;strokeWidth=1.2;" }));
  d.cells = [...lifelines, ...frameCells, ...barCells, ...d.cells];
  d.height = height;
  return d;
}
// a flow too tall to read on one slide goes on two: split between top-level steps where both halves are shortest
const SPLIT_AT = 800;
const SPLIT_BEFORE = { "seq-registration": "Open Verification" }; // start part 2 where the admin takes over
const SEQ = [["seq-login", "Login"], ["seq-registration", "Registration and Verification"], ["seq-password-reset", "Password Reset by SMS"],
  ["seq-bidding", "Open Bidding to Deal"], ["seq-offer", "Fixed-Price Offer to Deal"], ["seq-transport", "Transport Booking"],
  ["seq-handover", "Pickup and Delivery"], ["seq-failure", "Delivery Failure and Emergency Sale"]];
// registration on ONE slide (user's wish): the same flow as the report, without the "Approved / Saved" echoes,
// drawn with a tighter message pitch (the two database answers come back through REPLY_AFTER below)
const P = (key, label, actor = false) => ({ key, label, actor });
const M = (from, to, text) => ({ from, to, text }), Rp = (from, to, text) => ({ from, to, text, reply: true });
const COMPACT = {
  "seq-registration": { pitch: 24, args: ["Registration and verification",
    [P("d", "Dealer", true), P("web", "Web App"), P("srv", "Server"), P("db", "Database"), P("a", "Admin", true)], [
    M("d", "web", "Fill in the form"), M("web", "srv", "POST /api/auth/register"), M("srv", "db", "Phone already used?"),
    { alt: [
      { guard: "phone already registered", steps: [Rp("srv", "web", "409 error"), Rp("web", "d", "Show error")] },
      { guard: "new phone", steps: [M("srv", "db", "Save user (PENDING)"), Rp("srv", "web", "201 + session cookie"), Rp("web", "d", "Waiting for verification")] },
    ] },
    M("d", "web", "Upload NID and trade licence"), M("web", "srv", "POST /api/profile/docs"), M("srv", "db", "Save private documents"),
    M("a", "web", "Open Verification"), M("web", "srv", "GET /api/admin/verification"), M("srv", "db", "Find pending users"),
    Rp("srv", "web", "Users + documents"), Rp("web", "a", "Show documents"),
    { alt: [
      { guard: "approve", steps: [M("a", "web", "Approve"), M("web", "srv", "POST /verification/user/:id"), M("srv", "db", "Status ACTIVE, log, notify")] },
      { guard: "reject or ask for re-upload", steps: [M("a", "web", "Reject + reason"), M("web", "srv", "POST /verification/user/:id"), M("srv", "db", "REJECTED / REUPLOAD, notify")] },
    ] },
  ] ] },
};
// deck only: a database question that feeds an alt box gets its answer drawn, so the decision is easy to follow
// (message text as in the report → text of the reply that comes straight back, or a full {from, to, text} reply)
const REPLY_AFTER = {
  "seq-registration": { "Phone already used?": "User or none", "Find pending users": "Pending users" },
  "seq-password-reset": { "Check code, count the try": "Code hash, expiry, tries" },
  "seq-bidding": { "Lock listing, take highest bid": "Highest bid or none" },
  "seq-handover": { "Check code and tries": "Code hash, tries" },
  "seq-offer": { "Create deal": { from: "srv", to: "web", text: "Deal created" } }, // counter path ends like the accept path
};
// deck only: alt branches the user asked to leave off the slide (guard text as in the report)
const DROP_BRANCH = { "seq-offer": ["no answer in time"] };
const dropBranches = (list, guards = []) => list.map((s) => s.alt ? { ...s, alt: s.alt.filter((b) => !guards.includes(b.guard)).map((b) => ({ ...b, steps: dropBranches(b.steps, guards) })) }
  : s.opt ? { ...s, steps: dropBranches(s.steps, guards) } : s);
const addReplies = (list, map = {}) => list.flatMap((s) => s.alt ? [{ ...s, alt: s.alt.map((b) => ({ ...b, steps: addReplies(b.steps, map) })) }]
  : s.opt ? [{ ...s, steps: addReplies(s.steps, map) }]
  : !s.self && !s.reply && map[s.text] ? [s, typeof map[s.text] === "string" ? { from: s.to, to: s.from, text: map[s.text], reply: true } : { ...map[s.text], reply: true }] : [s]);
// deck only: a save the server reports right away gets a "Saved" reply, so it is clear the server waited for it
// (a request to the database with no answer, directly followed by the server's own reply to someone)
const SAVED = false; // tried 2026-12-13, user chose to keep the deck without "Saved" replies
const addSaved = (list) => !SAVED ? list : list.flatMap((s, i) => {
  if (s.alt) return [{ ...s, alt: s.alt.map((b) => ({ ...b, steps: addSaved(b.steps) })) }];
  if (s.opt) return [{ ...s, steps: addSaved(s.steps) }];
  const nx = list[i + 1];
  return !s.self && !s.reply && s.to === "db" && nx && nx.reply && nx.from === s.from ? [s, { from: "db", to: s.from, text: "Saved", reply: true }] : [s];
});
const SL = SIMPLE ? JSON.parse(fs.readFileSync(path.join(HERE, "simple-labels.json"), "utf8")) : {};
const relabel = (list, map = {}) => list.map((s) => s.alt ? { ...s, alt: s.alt.map((b) => ({ ...b, steps: relabel(b.steps, map) })) } : s.opt ? { ...s, steps: relabel(s.steps, map) } : { ...s, text: map[s.text] ?? s.text });
for (const [key, title] of SEQ) {
  if (COMPACT[key]) { const c = COMPACT[key]; save(key, seq(c.args[0], c.args[1], relabel(addSaved(addReplies(dropBranches(c.args[2], DROP_BRANCH[key]), REPLY_AFTER[key])), SL[key]), c.pitch), { kind: "sequence", title }); continue; }
  const [name, participants, steps0] = R[key]().args;
  const steps = relabel(addSaved(addReplies(dropBranches(steps0, DROP_BRANCH[key]), REPLY_AFTER[key])), SL[key]);
  const whole = seq(name, participants, steps);
  if (whole.height <= SPLIT_AT) { save(key, whole, { kind: "sequence", title }); continue; }
  let best = 1, bestH = Infinity;
  const hint = SPLIT_BEFORE[key] && steps.findIndex((t) => t.text === SPLIT_BEFORE[key]);
  for (let i = 1; i < steps.length; i++) {
    if (hint > 0 && i !== hint) continue;
    const h = Math.max(seq(name, participants, steps.slice(0, i)).height, seq(name, participants, steps.slice(i)).height);
    if (h < bestH) { bestH = h; best = i; }
  }
  save(key + "-1", seq(name, participants, steps.slice(0, best)), { kind: "sequence", title, part: "1/2" });
  save(key + "-2", seq(name, participants, steps.slice(best)), { kind: "sequence", title, part: "2/2" });
}

// =====================================================================================================
// Use case diagram (landscape): actors outside the system on both sides, shared use cases in the middle band
// =====================================================================================================
{
  const d = new Diagram("Use case diagram");
  const FU = 15, P = 31, EH = 25, TOP = 44;
  const ew = (t) => Math.ceil(textW(t, FU) * 1.1 + 40);
  const yRow = (r) => TOP + r * P + EH / 2;
  const SX0 = 150, SX1 = 1390, LX = 196, RX = 1344, CX = 770;
  const ucL = (t, r) => d.vertex(t, LX, yRow(r) - EH / 2, ew(t), EH, `ellipse;whiteSpace=nowrap;html=1;fontSize=${FU};fontStyle=1;strokeWidth=1.2;`);
  const ucR = (t, r) => d.vertex(t, RX - ew(t), yRow(r) - EH / 2, ew(t), EH, `ellipse;whiteSpace=nowrap;html=1;fontSize=${FU};fontStyle=1;strokeWidth=1.2;`);
  const ucC = (t, r, cx = CX) => d.vertex(t, cx - ew(t) / 2, yRow(r) - EH / 2, ew(t), EH, `ellipse;whiteSpace=nowrap;html=1;fontSize=${FU};fontStyle=1;strokeWidth=1.2;`);
  const actor = (n, cx, cy) => d.vertex(n, cx - 16, cy - 30, 32, 60, `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontSize=${FU + 1};fontStyle=1;strokeWidth=1.3;`);
  const ROWS = 21;
  const H = TOP + ROWS * P + 8;
  d.vertex("FreshNest", SX0, 0, SX1 - SX0, H, `rounded=0;whiteSpace=wrap;html=1;fillColor=none;verticalAlign=top;align=center;spacingTop=6;fontStyle=1;fontSize=19;strokeWidth=1.4;`);
  const assoc = (a, b, side) => d.edge(a, b, "", `endArrow=none;html=1;strokeWidth=1;entryX=${side};entryY=0.5;entryDx=0;entryDy=0;exitX=${side === 0 ? 1 : 0};exitY=0.5;exitDx=0;exitDy=0;`);
  const inc = (base, inc_) => d.edge(base, inc_, "«include»", `endArrow=open;endFill=0;endSize=9;dashed=1;html=1;fontSize=${FU - 2};fontStyle=1;labelBackgroundColor=#ffffff;strokeWidth=1.1;`);
  // left: Farmer (top), Dealer (bottom); right: Transport Provider (top), Admin (bottom)
  // each actor sits on the side of its own use cases that faces the middle band, so no line crosses an oval
  const farmer = actor("Farmer", 70, yRow(4.3));
  const dealer = actor("Dealer", 70, yRow(13.2));
  const tp = actor("Transport Provider", 1470, yRow(6));
  const admin = actor("Admin", 1470, yRow(13.2));
  const fUc = ["Create listing", "Answer dealer offers", "Give pickup code", "Start emergency sale"].map((t, i) => ucL(t, i));
  const dUc = ["Browse market", "Place bid or Buy Now", "Send offer", "Choose or counter transport", "Give delivery code"].map((t, i) => ucL(t, 14 + i));
  const pUc = ["Manage vehicles", "Find deals", "Send transport offer", "Answer counter-offer", "Confirm pickup and delivery", "Report delivery failure"].map((t, i) => ucR(t, i));
  const aUc = ["Verify users and vehicles", "Decide cancellation requests", "Handle reports", "Approve delivery failure", "Manage products and settings", "Send announcements", "View analytics"].map((t, i) => ucR(t, 14 + i));
  fUc.forEach((u) => assoc(farmer, u, 0));
  dUc.forEach((u) => assoc(dealer, u, 0));
  pUc.forEach((u) => assoc(tp, u, 1));
  aUc.forEach((u) => assoc(admin, u, 1));
  // middle band: use cases every role has (the report's "User" use cases), and Cancel deal for farmer and dealer
  const shared = ["Register", "Log in", "Reset password by SMS", "Manage profile", "View notifications", "Rate and review", "Report a user"].map((t, i) => ucC(t, 6 + i));
  for (const u of shared) { assoc(farmer, u, 0); assoc(dealer, u, 0); assoc(tp, u, 1); assoc(admin, u, 1); }
  const cancel = ucC("Cancel deal", 13);
  assoc(farmer, cancel, 0); assoc(dealer, cancel, 0);
  inc(fUc[0], ucC("Suggest scope and deadline", 0, 700));
  inc(pUc[2], ucC("Check vehicle fits the load", 2, 860));
  inc(dUc[3], ucC("Make handover codes", 17, 760));
  // «extend»: optional behaviour, only under a condition; the arrow points from the extension to the base use case
  const ext = (extension, base) => d.edge(extension, base, "«extend»", `endArrow=open;endFill=0;endSize=9;dashed=1;html=1;fontSize=${FU - 2};fontStyle=1;labelBackgroundColor=#ffffff;strokeWidth=1.1;`);
  ext(ucC("Send counter-offer", 1, 700), fUc[1]);          // farmer wants a different price
  ext(ucC("Accept farmer's counter", 16, 600), dUc[2]);    // the farmer countered the dealer's offer
  ext(ucC("Ask for re-upload", 14, 840), aUc[0]);          // the documents are not clear
  save("use-case", d, { kind: "usecase", title: "Use Case" });
}

// =====================================================================================================
// Class diagram (domain model): attributes from the Prisma schema, operations from the API and services
// =====================================================================================================
{
  const d = new Diagram("Class diagram");
  const FC = 13, LH = 16, HH = 26;
  const CLASSES = {
    User: { attrs: ["- id: String", "- name: String", "- phone: String", "- passwordHash: String", "- role: Role", "- status: UserStatus"], ops: ["+ register()", "+ login()", "+ resetPassword()", "+ updateProfile()", "+ reportUser()"] },
    Farmer: { attrs: ["- village: String"], ops: ["+ createListing()", "+ answerOffer()", "+ startEmergencySale()"] },
    Dealer: { attrs: ["- businessName: String"], ops: ["+ placeBid()", "+ buyNow()", "+ sendOffer()", "+ chooseTransport()"] },
    TransportProvider: { attrs: ["- businessName: String"], ops: ["+ addVehicle()", "+ sendTransportOffer()", "+ confirmPickup(code)", "+ confirmDelivery(code)", "+ reportFailure()"] },
    Admin: { attrs: ["- isSuperAdmin: Boolean", "- permissions: AdminPermission[]"], ops: ["+ verifyUser()", "+ decideFailure()", "+ handleReport()", "+ manageProducts()"] },
    Product: { attrs: ["- nameEn: String", "- shelfLifeDays: Int", "- storage: StorageNeed", "- defaultUnit: Unit"], ops: ["+ suggestScope()"] },
    Review: { attrs: ["- stars: Int", "- comment: String"], ops: [] },
    Listing: { attrs: ["- code: Int", "- quantityKg: Int", "- pricePerKg: Decimal", "- unit: Unit", "- harvestDate: DateTime", "- scope: Scope", "- mode: SellMode", "- bidEndsAt: DateTime", "- status: ListingStatus", "- isEmergency: Boolean"], ops: ["+ deadlineWindow()", "+ visibleTo(dealer)", "+ closeBidding()"] },
    Bid: { attrs: ["- pricePerKg: Decimal", "- createdAt: DateTime"], ops: [] },
    Offer: { attrs: ["- quantityKg: Int", "- pricePerKg: Decimal", "- expiresAt: DateTime", "- status: OfferStatus", "- counterPrice: Decimal"], ops: ["+ accept()", "+ counter()", "+ reject()"] },
    Deal: { attrs: ["- code: Int", "- quantityKg: Int", "- pricePerKg: Decimal", "- source: DealSource", "- status: DealStatus", "- pickupCode: String", "- deliveryCode: String"], ops: ["+ bookTransport()", "+ cancel()", "+ complete()"] },
    TransportOffer: { attrs: ["- price: Int", "- pickupAt: DateTime", "- deliverBy: DateTime", "- status: OfferStatus", "- counterPrice: Int"], ops: ["+ counter()", "+ accept()"] },
    Vehicle: { attrs: ["- type: VehicleType", "- regNo: String", "- capacityKg: Int", "- facility: StorageNeed", "- status: VehicleStatus"], ops: ["+ isBusy(time)"] },
    DeliveryFailure: { attrs: ["- reason: FailureReason", "- condition: ProduceCondition", "- usableKg: Int", "- canMove: Boolean", "- status: RequestStatus"], ops: ["+ approve()", "+ reject()"] },
  };
  const size = (n) => {
    const c = CLASSES[n];
    const w = Math.ceil(Math.max(textW(n, FC + 1), ...[...c.attrs, ...c.ops].map((t) => textW(t, FC, false))) + 20);
    const h = HH + c.attrs.length * LH + 8 + (c.ops.length ? c.ops.length * LH + 8 : 6);
    return [w, h];
  };
  const YB = 270, YC = 500; // tops of the second and third rows
  const POS = {
    User: [760, 0], Review: [1060, YB],
    Product: [0, YB], Farmer: [205, YB], Dealer: [470, YB], TransportProvider: [1260, YB], Admin: [1590, YB],
    Listing: [0, YC], Bid: [275, YC], Offer: [495, YC], Deal: [785, YC], TransportOffer: [1080, YC], Vehicle: [1345, YC], DeliveryFailure: [1600, YC],
  };
  const box = {};
  for (const [n, [x, y]] of Object.entries(POS)) {
    const [w, h] = size(n);
    const c = CLASSES[n];
    const html = `<div style="font-weight:bold;font-size:${FC + 1}px;text-align:center;background:${BLUE};border-bottom:1px solid #000;line-height:${HH - 1}px;">${n}</div>`
      + `<div style="padding:4px 8px;font-size:${FC}px;line-height:${LH}px;white-space:nowrap;">${c.attrs.join("<br>")}</div>`
      + (c.ops.length ? `<div style="border-top:1px solid #000;padding:4px 8px;font-size:${FC}px;line-height:${LH}px;white-space:nowrap;">${c.ops.join("<br>")}</div>` : `<div style="border-top:1px solid #000;height:5px"></div>`);
    box[n] = { x, y, w, h, id: d.htmlVertex(html, x, y, w, h, `rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;overflow=fill;spacing=0;strokeWidth=1.3;`) };
  }
  // generalisation: the four roles are Users
  for (const n of ["Farmer", "Dealer", "TransportProvider", "Admin"]) {
    d.edge(box[n].id, box.User.id, "", `edgeStyle=orthogonalEdgeStyle;rounded=0;html=1;endArrow=block;endFill=0;endSize=14;strokeWidth=1.2;exitX=0.5;exitY=0;exitDx=0;exitDy=0;entryX=0.5;entryY=1;entryDx=0;entryDy=0;`);
  }
  // associations with multiplicities at both ends
  const pt = (b, side, f) => side === "t" ? [b.x + b.w * f, b.y] : side === "b" ? [b.x + b.w * f, b.y + b.h] : side === "l" ? [b.x, b.y + b.h * f] : [b.x + b.w, b.y + b.h * f];
  const mult = (x, y, t) => d.vertex(t, x, y, 44, 16, `text;html=1;fontSize=${FC};fontStyle=1;align=left;verticalAlign=middle;`);
  const assoc = (a, sa, fa, b, sb, fb, m1, m2, label, via = []) => {
    const A = box[a], B = box[b];
    const [x1, y1] = pt(A, sa, fa), [x2, y2] = pt(B, sb, fb);
    d.line(x1, y1, x2, y2, label, `html=1;endArrow=none;rounded=0;strokeWidth=1.2;jumpStyle=arc;jumpSize=12;fontSize=${FC - 1};fontStyle=2;labelBackgroundColor=#ffffff;`, via);
    const off = (s, x, y) => s === "t" ? [x + 4, y - 18] : s === "b" ? [x + 4, y + 2] : s === "l" ? [x - 40, y - 17] : [x + 4, y - 17];
    mult(...off(sa, x1, y1), m1);
    mult(...off(sb, x2, y2), m2);
  };
  // same x / same y at both ends, so these links are straight
  const fx = (a, fa, b) => (box[a].x + box[a].w * fa - box[b].x) / box[b].w;
  const fy = (n) => 40 / box[n].h;
  assoc("Product", "b", 0.3, "Listing", "t", fx("Product", 0.3, "Listing"), "0..1", "0..*", "");
  assoc("Farmer", "b", 0.5, "Listing", "t", 0.8, "1", "0..*", "creates", [[box.Farmer.x + box.Farmer.w * 0.5, YC - 30], [box.Listing.x + box.Listing.w * 0.8, YC - 30]]);
  assoc("Dealer", "b", 0.25, "Bid", "t", 0.6, "1", "0..*", "places", [[box.Dealer.x + box.Dealer.w * 0.25, YC - 40], [box.Bid.x + box.Bid.w * 0.6, YC - 40]]);
  assoc("Dealer", "b", 0.75, "Offer", "t", 0.6, "1", "0..*", "sends", [[box.Dealer.x + box.Dealer.w * 0.75, YC - 25], [box.Offer.x + box.Offer.w * 0.6, YC - 25]]);
  assoc("Listing", "r", fy("Listing"), "Bid", "l", fy("Bid"), "1", "0..*", "");
  assoc("Offer", "r", fy("Offer"), "Deal", "l", fy("Deal"), "0..1", "0..1", "");
  assoc("Deal", "r", fy("Deal"), "TransportOffer", "l", fy("TransportOffer"), "1", "0..*", "");
  assoc("TransportOffer", "r", fy("TransportOffer"), "Vehicle", "l", fy("Vehicle"), "0..*", "1", "");
  assoc("Review", "t", 0.5, "User", "r", 0.7, "0..*", "1", "writes", [[box.Review.x + box.Review.w * 0.5, box.User.y + box.User.h * 0.7]]);
  assoc("Review", "b", 0.5, "Deal", "t", 0.75, "0..*", "1", "about", [[box.Review.x + box.Review.w * 0.5, YC - 22], [box.Deal.x + box.Deal.w * 0.75, YC - 22]]);
  assoc("TransportProvider", "b", 0.3, "TransportOffer", "t", 0.7, "1", "0..*", "sends", [[box.TransportProvider.x + box.TransportProvider.w * 0.3, YC - 28], [box.TransportOffer.x + box.TransportOffer.w * 0.7, YC - 28]]);
  assoc("TransportProvider", "b", 0.75, "Vehicle", "t", 0.5, "1", "0..*", "owns", [[box.TransportProvider.x + box.TransportProvider.w * 0.75, YC - 35], [box.Vehicle.x + box.Vehicle.w * 0.5, YC - 35]]);
  assoc("Admin", "b", 0.5, "DeliveryFailure", "t", 0.5, "0..1", "0..*", "decides", [[box.Admin.x + box.Admin.w * 0.5, YC - 30], [box.DeliveryFailure.x + box.DeliveryFailure.w * 0.5, YC - 30]]);
  const bottom = Math.max(...Object.values(box).map((b) => b.y + b.h));
  const bus = (a, fa, b, fb, k, m1, m2, label) => {
    const A = box[a], B = box[b];
    const yb = bottom + 22 + k * 22;
    assoc(a, "b", fa, b, "b", fb, m1, m2, label, [[A.x + A.w * fa, yb], [B.x + B.w * fb, yb]]);
  };
  bus("Listing", 0.35, "Offer", 0.5, 0, "1", "0..*", "");
  bus("Listing", 0.7, "Deal", 0.3, 1, "1", "0..*", "");
  bus("Deal", 0.7, "DeliveryFailure", 0.5, 0, "1", "0..*", "");
  save("class-diagram", d, { kind: "class", title: "Class Diagram" });
}

// =====================================================================================================
// ER diagram: all 22 tables on one slide (the report's layout code, 7 columns, blue table names)
// =====================================================================================================
const schema = fs.readFileSync(path.join(HERE, "..", "..", "backend", "prisma", "schema.prisma"), "utf8");
const models = Object.fromEntries([...schema.matchAll(/^model (\w+) \{([\s\S]*?)\n\}/gm)].map((x) => [x[1], x[2]]));
const SQL = { String: "text", Int: "int", Boolean: "bool", DateTime: "timestamp", Decimal: "decimal", Json: "json" };
const tables = {}, fks = [], m2m = [];
for (const [name, body] of Object.entries(models)) {
  const ls = body.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//") && !l.startsWith("@@") && !l.startsWith("///"));
  const fkFields = new Set();
  for (const l of ls) {
    const rel = /^(\w+)\s+(\w+)(\??)\s+@relation\((?:"[^"]*",\s*)?fields:\s*\[(\w+)\]/.exec(l);
    if (rel) { fkFields.add(rel[4]); fks.push({ from: name, field: rel[4], to: rel[2], optional: rel[3] === "?" }); }
  }
  const cols = [];
  for (const l of ls) {
    const [f, t] = l.split(/\s+/);
    if (!t) continue;
    const base = t.replace(/[?[\]]/g, "");
    if (models[base]) {
      if (t.endsWith("[]") && !l.includes("fields:")) m2m.push({ a: name, b: base, relName: (/@relation\("([^"]+)"/.exec(l) ?? [])[1] ?? "" });
      continue;
    }
    const key = l.includes("@id") ? "PK" : fkFields.has(f) ? (l.includes("@unique") ? "FK, UK" : "FK") : l.includes("@unique") ? "UK" : "";
    cols.push([key, f, (SQL[base] ?? base) + (t.endsWith("[]") ? "[]" : "")]);
  }
  tables[name] = cols;
}
const seen = new Set(), pairs = [];
for (const x of m2m) {
  const other = m2m.find((y) => y.relName === x.relName && y.a === x.b && y !== x);
  if (!x.relName || !other) continue;
  const k = [x.a, x.b].sort().join("|") + x.relName;
  if (seen.has(k)) continue;
  seen.add(k);
  pairs.push(x);
}
function er(name, columns, F) {
  const d = new Diagram(name);
  const ROW = Math.round(F * 1.3), HEAD = Math.round(F * 2.0), GAP = Math.round(F * 1.4), MARK = Math.round(F * 3.2), TRACK = Math.max(4, Math.round(F * 0.42));
  const tableW = (n) => {
    const cols = tables[n];
    const nm = Math.max(...cols.map((c) => textW(c[1], F, false))), ty = Math.max(...cols.map((c) => textW(c[2], F, false)));
    return Math.max(textW(n, F + 1) + 24, MARK + 8 + nm + 8 + ty + 8 + 8);
  };
  const colW = columns.map((names) => Math.ceil(Math.max(...names.map(tableW))));
  const box = {};
  columns.forEach((names, ci) => {
    let y = 0;
    for (const n of names) {
      const h = HEAD + tables[n].length * ROW + 4;
      box[n] = { col: ci, y, h };
      y += h + GAP;
    }
  });
  const H = Math.max(...Object.values(box).map((b) => b.y + b.h));
  const route = (a, b) => {
    const sideA = b.col > a.col ? "r" : b.col < a.col ? "l" : a.col === columns.length - 1 ? "l" : "r";
    const sideB = b.col > a.col ? "l" : b.col < a.col ? "r" : sideA;
    return { sideA, sideB, chA: sideA === "r" ? a.col : a.col - 1, chB: sideB === "r" ? b.col : b.col - 1, near: Math.abs(a.col - b.col) <= 1 };
  };
  const links = [
    ...fks.filter((f) => box[f.from] && box[f.to]).map((f) => {
      const unique = tables[f.from].find((c) => c[1] === f.field)?.[0].includes("UK");
      return [f.from, f.to, unique ? "ERzeroToOne" : "ERmany", f.optional ? "ERzeroToOne" : "ERmandOne", ""];
    }),
    ...pairs.filter((p) => box[p.a] && box[p.b]).map((p) => [p.a, p.b, "ERmany", "ERmany", "dashed=1;"]),
  ];
  const lns = {};
  for (const [from, to] of links) {
    const r = route(box[from], box[to]);
    lns[r.chA] = (lns[r.chA] ?? 0) + 1;
    if (!r.near) lns[r.chB] = (lns[r.chB] ?? 0) + 1;
  }
  const chW = (c) => (lns[c] ? 8 + (lns[c] - 1) * TRACK + 16 : 24);
  const colX = [];
  columns.forEach((_, ci) => { colX[ci] = ci === 0 ? (lns[-1] ? chW(-1) : 0) : colX[ci - 1] + colW[ci - 1] + chW(ci - 1); });
  const td = "padding:0 4px;white-space:nowrap;";
  columns.forEach((names, ci) => {
    for (const n of names) {
      const b = box[n];
      const rows = tables[n].map(([k, f, t]) => `<tr><td style="${td}width:${MARK}px;font-weight:bold;">${k}</td><td style="${td}">${f}</td><td style="${td}text-align:right;">${t}</td></tr>`).join("");
      const html = `<div style="font-weight:bold;font-size:${F + 1}px;text-align:center;background:${BLUE};border-bottom:1px solid #000;line-height:${HEAD - 1}px;">${n}</div><table style="width:100%;border-collapse:collapse;font-size:${F}px;line-height:${ROW}px;">${rows}</table>`;
      b.x = colX[ci];
      b.id = d.htmlVertex(html, b.x, b.y, colW[ci], b.h, `rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;overflow=fill;fontSize=${F};spacing=0;strokeWidth=1.2;`);
    }
  });
  const used = {}, track = (key) => (used[key] = (used[key] ?? 0) + 1) - 1;
  const chanX = (c) => (c < 0 ? colX[0] - chW(-1) : colX[c] + colW[c]) + 8 + track("ch" + c) * TRACK;
  const anchor = (b, side) => { const k = track(b.id + side); return Math.min(b.y + b.h - 8, b.y + HEAD + 10 + k * Math.round(F * 1.3)); };
  const st = "edgeStyle=none;rounded=0;html=1;endFill=0;startFill=0;endSize=9;startSize=9;";
  for (const [from, to, start, end, extra] of links) {
    const a = box[from], b = box[to];
    const { sideA, sideB, chA, chB, near } = route(a, b);
    const ay = anchor(a, sideA), by = anchor(b, sideB);
    let pts;
    if (near) {
      const x = chanX(chA);
      pts = [[x, ay], [x, by]];
    } else {
      const top = (ay + by) / 2 < H / 2;
      const busY = top ? -12 - track("top") * TRACK : H + 12 + track("bottom") * TRACK;
      const xa = chanX(chA), xb = chanX(chB);
      pts = [[xa, ay], [xa, busY], [xb, busY], [xb, by]];
    }
    const ends = `exitX=${sideA === "r" ? 1 : 0};exitY=${((ay - a.y) / a.h).toFixed(4)};exitPerimeter=0;entryX=${sideB === "r" ? 1 : 0};entryY=${((by - b.y) / b.h).toFixed(4)};entryPerimeter=0;`;
    d.edge(a.id, b.id, "", st + `startArrow=${start};endArrow=${end};` + ends + extra, { points: pts });
  }
  return d;
}
const ER_COLS = [
  ["District", "Upazila", "Product", "Setting", "Company", "CaseLock"],
  ["User", "PasswordReset", "Notification"],
  ["VerificationDoc", "AdminLog", "Announcement", "Report"],
  ["Listing", "Bid"],
  ["Offer", "Review", "CancelRequest"],
  ["Deal", "Vehicle"],
  ["TransportOffer", "DeliveryFailure"],
];
const placed = ER_COLS.flat();
const missing = Object.keys(tables).filter((t) => !placed.includes(t));
if (missing.length) throw new Error("ER: tables not placed: " + missing.join(", "));
save("er-diagram", er("ER diagram", ER_COLS, 11), { kind: "er", title: "ER Diagram" });

// =====================================================================================================
// render every .drawio to PNG with draw.io's own viewer
// =====================================================================================================
const { chromium } = await import(pathToFileURL(path.join(REPORT, "node_modules", "playwright-core", "index.mjs")).href);
const extDir = path.join(os.homedir(), ".vscode", "extensions");
const ext = fs.readdirSync(extDir).filter((f) => f.startsWith("hediet.vscode-drawio-")).sort().pop();
if (!ext) throw new Error("The draw.io extension for VS Code (hediet.vscode-drawio) is not installed.");
const webapp = path.join(extDir, ext, "drawio", "src", "main", "webapp").replace(/\\/g, "/");
const page = path.join(os.tmpdir(), "freshnest-full-drawio.html");
fs.writeFileSync(page, `<!doctype html><html><head><meta charset="utf-8">
<script>window.mxLoadResources=false;window.isLocalStorage=false;window.mxBasePath="file:///${webapp}/mxgraph";window.STENCIL_PATH="file:///${webapp}/stencils";window.IMAGE_PATH="file:///${webapp}/images";</script>
<script src="file:///${webapp}/js/viewer-static.min.js"></script></head><body style="margin:0;background:#fff"><div id="d"></div></body></html>`);
const only = process.argv.slice(2);
const old = fs.existsSync(path.join(OUT, "manifest.json")) ? Object.fromEntries(JSON.parse(fs.readFileSync(path.join(OUT, "manifest.json"), "utf8")).map((m) => [m.file, m])) : {};
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--allow-file-access-from-files"] });
try {
  const tab = await browser.newPage({ deviceScaleFactor: 2.5, viewport: { width: 2600, height: 1800 } });
  for (const m of manifest) {
    const f = m.file.replace(/\.png$/, ".drawio");
    if (only.length && !only.some((o) => f.includes(o))) { Object.assign(m, { w: old[m.file]?.w, h: old[m.file]?.h }); continue; }
    await tab.goto(pathToFileURL(page).href);
    await tab.evaluate((xml) => {
      new GraphViewer(document.getElementById("d"), mxUtils.parseXml(xml).documentElement, { highlight: "none", nav: false, toolbar: null, lightbox: false, border: 10 });
    }, fs.readFileSync(path.join(OUT, f), "utf8"));
    await tab.waitForTimeout(250);
    const svg = await tab.$("#d svg");
    const bb = await svg.boundingBox();
    await svg.screenshot({ path: path.join(OUT, m.file) });
    m.w = Math.round(bb.width);
    m.h = Math.round(bb.height);
  }
} finally {
  await browser.close();
}
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 1));
console.log(manifest.map((m) => `${m.file} ${m.w}x${m.h} aspect ${(m.w / m.h).toFixed(2)}`).join("\n"));
