// Diagrams for the defense slides, made from the same specs as the report's diagrams (../report/make-diagrams.mjs)
// but drawn with larger text and split into parts that fit a 16:9 slide:
//   - activity diagrams: split between rows; a flow that continues on the next part ends in a UML connector (A, B, ...)
//   - sequence diagrams: split between messages; every part keeps all the lifelines
//   - use case and ER diagrams: one part per group of actors / tables, plus the full diagram as an overview
// Run: node diagrams.mjs   (writes diagrams/*.drawio, diagrams/*.png and diagrams/manifest.json)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPORT = path.join(HERE, "..", "report");
const OUT = path.join(HERE, "diagrams");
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
const tmp = path.join(HERE, ".report-specs.mjs");
fs.writeFileSync(tmp, src);
const { diagrams: R } = await import(pathToFileURL(tmp).href);
fs.unlinkSync(tmp);

// ---------- helpers
const bump = (xml, k) => xml
  .replace(/fontSize=(\d+(?:\.\d+)?)/g, (_, n) => `fontSize=${Math.round(n * k)}`)
  .replace(/font-size:(\d+)px/g, (_, n) => `font-size:${Math.round(n * k)}px`);
const manifest = [];
const save = (file, diagram, meta, k = 1) => {
  fs.writeFileSync(path.join(OUT, file + ".drawio"), bump(diagram.xml(), k));
  manifest.push({ file: file + ".png", ...meta });
};

// ---------- activity diagrams: larger copy of flow() from drawio.mjs, with connector nodes and fractional rows
const FA = { action: 20, decision: 19, lane: 21, edge: 17, conn: 18 };
const ST = {
  action: `rounded=1;whiteSpace=wrap;html=1;arcSize=20;spacingLeft=8;spacingRight=8;fontSize=${FA.action};`,
  decision: `rhombus;whiteSpace=wrap;html=1;spacingLeft=14;spacingRight=14;fontSize=${FA.decision};`,
  start: S.start,
  end: S.end,
  conn: `ellipse;html=1;whiteSpace=wrap;fontSize=${FA.conn};fontStyle=1;`,
  lane: `swimlane;html=1;startSize=40;fontStyle=1;fontSize=${FA.lane};fillColor=none;swimlaneFillColor=none;`,
  flow: S.flow.replace(/fontSize=\d+/, `fontSize=${FA.edge}`),
};
const PORT = { t: [0.5, 0], b: [0.5, 1], l: [0, 0.5], r: [1, 0.5] };
const ports = (p) => {
  if (!p) return "";
  const [e, n] = p.split("-");
  return `exitX=${PORT[e][0]};exitY=${PORT[e][1]};exitDx=0;exitDy=0;entryX=${PORT[n][0]};entryY=${PORT[n][1]};entryDx=0;entryDy=0;`;
};
function flow2(name, lanes, nodes, edges, { laneW = 640, rowH = 84, top = 62 } = {}) {
  const d = new Diagram(name);
  const maxRow = Math.max(...Object.values(nodes).map((n) => n[2]));
  const height = Math.round(top + maxRow * rowH + 70);
  lanes.forEach((l, i) => d.vertex(l, i * laneW, 0, laneW, height, ST.lane));
  const X = { m: 460, s: 150, y: laneW + laneW / 2 };
  const ids = {};
  for (const [key, [kind, text, row, col]] of Object.entries(nodes)) {
    const [w, h] = kind === "start" || kind === "end" ? [30, 30] : kind === "conn" ? [40, 40] : kind === "decision" ? [276, 76] : col === "s" ? [262, 62] : [316, 62];
    const cx = X[col], cy = top + row * rowH + 30;
    ids[key] = d.vertex(kind === "start" || kind === "end" ? "" : text, cx - w / 2, cy - h / 2, w, h, ST[kind]);
  }
  for (const [a, b, text = "", p = "", labelX] of edges) d.edge(ids[a], ids[b], text, ST.flow + ports(p), labelX === undefined ? {} : { labelX });
  return d;
}
// ranges: [[firstRow, lastRow], ...]. An edge between parts must go forward to the next part; it becomes connector X
// below its source and connector X above its target.
function flowParts(spec, ranges) {
  const [name, lanes, nodes, edges] = spec.args;
  const IN = 0.9; // where the first real row starts when the part begins with a connector
  const partOf = (k) => ranges.findIndex(([a, b]) => nodes[k][2] >= a && nodes[k][2] <= b);
  const parts = ranges.map(([a, b], p) => {
    const ns = {};
    for (const [k, n] of Object.entries(nodes)) if (n[2] >= a && n[2] <= b) ns[k] = [n[0], n[1], n[2] - a + (p > 0 ? IN : 0), n[3]];
    return { nodes: ns, edges: [] };
  });
  let letter = 0;
  for (const [from, to, text = "", p = "", labelX] of edges) {
    const pf = partOf(from), pt = partOf(to);
    if (pf < 0 || pt < 0) throw new Error(`${name}: ${from} or ${to} is in no part`);
    if (pf === pt) { parts[pf].edges.push([from, to, text, p, labelX]); continue; }
    if (pt !== pf + 1) throw new Error(`${name}: edge ${from} -> ${to} does not go to the next part`);
    const L = String.fromCharCode(65 + letter++);
    const src = parts[pf].nodes[from];
    parts[pf].nodes["out" + L] = ["conn", L, src[2] + 0.95, src[3]];
    parts[pf].edges.push([from, "out" + L, text, "b-t"]);
    parts[pt].nodes["in" + L] = ["conn", L, 0, nodes[to][3]];
    parts[pt].edges.push(["in" + L, to, "", "b-t"]);
  }
  return parts.map((p, i) => flow2(`${name} ${i + 1}`, lanes, p.nodes, p.edges));
}
const ACTIVITY = {
  "activity-farmer": { title: "Farmer", ranges: [[0, 4], [5, 9], [10, 15]] },
  "activity-dealer": { title: "Dealer", ranges: [[0, 4], [5, 10], [11, 16]] },
  "activity-transporter": { title: "Transport Provider", ranges: [[0, 5], [6, 11], [12, 14], [15, 18]] },
  "activity-admin": { title: "Admin", ranges: [[0, 4], [5, 7], [8, 11], [12, 16]] },
};
for (const [key, { title, ranges }] of Object.entries(ACTIVITY)) {
  const parts = flowParts(R[key](), ranges);
  parts.forEach((d, i) => save(`${key}-${i + 1}`, d, { group: key, kind: "activity", title, part: i + 1, of: parts.length }));
}

// ---------- sequence diagrams: larger copy of sequence() from drawio.mjs
const FQ = { msg: 19, head: 19, guard: 17 };
function seq2(name, participants, steps, { gaps, left = 90 }) {
  const d = new Diagram(name);
  const xs = {};
  participants.forEach((p, i) => { xs[p.key] = i === 0 ? left : xs[participants[i - 1].key] + gaps[i - 1]; });
  const order = Object.fromEntries(participants.map((p, i) => [p.key, i]));
  let y = 150;
  const frames = [];
  const keysIn = (list) => list.flatMap((s) => (s.alt ? s.alt.flatMap((b) => keysIn(b.steps)) : s.opt ? keysIn(s.steps) : s.self ? [s.self] : [s.from, s.to]));
  const run = (list) => {
    for (const s of list) {
      if (s.alt || s.opt) {
        const branches = s.alt ?? [{ guard: s.opt, steps: s.steps }];
        const keys = keysIn(branches.flatMap((b) => b.steps));
        const lo = Math.min(...keys.map((k) => order[k])), hi = Math.max(...keys.map((k) => order[k]));
        const selfAtHi = branches.some((b) => b.steps.some((t) => t.self && order[t.self] === hi));
        const fx = xs[participants[lo].key] - 82, fw = xs[participants[hi].key] - xs[participants[lo].key] + 164 + (selfAtHi ? 150 : 0);
        const top = y;
        y += 32;
        const seps = [];
        branches.forEach((b, i) => {
          if (i > 0) { seps.push(y); y += 12; }
          d.vertex(`[${b.guard}]`, fx + (i === 0 ? 62 : 8), i === 0 ? top + 3 : y - 4, 360, 22, `text;html=1;fontSize=${FQ.guard};align=left;verticalAlign=middle;`);
          y += 24;
          run(b.steps);
        });
        y += 8;
        frames.push({ fx, top, fw, h: y - top, seps });
        y += 34;
      } else if (s.self) {
        const x = xs[s.self];
        d.line(x, y, x, y + 26, s.text, `html=1;align=left;spacingLeft=8;verticalAlign=middle;endArrow=block;endFill=1;rounded=0;fontSize=${FQ.msg};labelPosition=right;`, [[x + 34, y], [x + 34, y + 26]]);
        y += 50;
      } else {
        d.line(xs[s.from], y, xs[s.to], y, s.text, s.reply
          ? `html=1;verticalAlign=bottom;endArrow=open;dashed=1;endFill=0;fontSize=${FQ.msg};`
          : `html=1;verticalAlign=bottom;endArrow=block;endFill=1;fontSize=${FQ.msg};`);
        y += 42;
      }
    }
  };
  run(steps);
  const height = y + 6;
  const lifelines = participants.map((p) => {
    const x = xs[p.key];
    const style = p.actor
      ? `shape=umlLifeline;participant=umlActor;perimeter=lifelinePerimeter;whiteSpace=nowrap;html=1;container=0;collapsible=0;recursiveResize=0;verticalAlign=top;spacingTop=50;outlineConnect=0;portConstraint=eastwest;size=52;fontSize=${FQ.head};`
      : `shape=umlLifeline;perimeter=lifelinePerimeter;whiteSpace=wrap;html=1;container=0;collapsible=0;recursiveResize=0;outlineConnect=0;portConstraint=eastwest;size=50;fontSize=${FQ.head};`;
    return { kind: "v", id: "l" + p.key, value: p.label, x: x - (p.actor ? 17 : 80), y: 18, w: p.actor ? 34 : 160, h: height - 18, style, parent: "1" };
  });
  const frameCells = [];
  for (const f of frames) {
    frameCells.push({ kind: "v", id: "f" + frameCells.length, value: "alt", x: f.fx, y: f.top, w: f.fw, h: f.h, style: `shape=umlFrame;whiteSpace=wrap;html=1;width=50;height=26;fontSize=${FQ.guard};fillColor=none;`, parent: "1" });
    for (const sy of f.seps) frameCells.push({ kind: "e", id: "s" + frameCells.length, value: "", style: "endArrow=none;dashed=1;html=1;", sourcePoint: [f.fx, sy], targetPoint: [f.fx + f.fw, sy], points: [] });
  }
  d.cells = [...lifelines, ...frameCells, ...d.cells];
  return d;
}
// Width of a label in Helvetica at this size (average letter width), to space the lifelines so labels fit.
const labelW = (t, px) => [...t].reduce((w, ch) => w + (/[A-Z]/.test(ch) ? 0.68 : /[ il.,:/'()|]/.test(ch) ? 0.3 : 0.56), 0) * px;
const SEQUENCE = {
  "seq-login": { title: "Login", parts: (s) => [s.slice(0, 5), s.slice(5)] },
  "seq-registration": { title: "Registration and Verification", parts: (s) => [s.slice(0, 5), s.slice(5, 14), s.slice(14)] },
  "seq-password-reset": { title: "Password Reset by SMS", parts: (s) => [s.slice(0, 9), s.slice(9)] },
  "seq-bidding": { title: "Open Bidding to Deal", parts: (s) => [s.slice(0, 5), s.slice(5)] },
  "seq-offer": { title: "Fixed-Price Offer to Deal", parts: (s) => [s.slice(0, 7), [{ alt: s[7].alt.slice(0, 1) }], [{ alt: s[7].alt.slice(1) }]] },
  "seq-transport": { title: "Transport Booking", parts: (s) => [s.slice(0, 5), [s[5], { alt: s[6].alt.slice(0, 1) }], [{ alt: s[6].alt.slice(1) }]] },
  "seq-handover": { title: "Pickup and Delivery", parts: (s) => [s.slice(0, 6), s.slice(6)] },
  "seq-failure": { title: "Delivery Failure and Emergency Sale", parts: (s) => [[...s.slice(0, 5), { alt: s[5].alt.slice(0, 1) }], [{ alt: s[5].alt.slice(1) }]] },
};
for (const [key, { title, parts }] of Object.entries(SEQUENCE)) {
  const [name, participants, steps] = R[key]().args;
  // gap between each pair of neighbouring lifelines: room for the widest label of a message between them (a message
  // across several lifelines shares out what it lacks), for a self-message label, and for the lifeline heads
  const idx = Object.fromEntries(participants.map((p, i) => [p.key, i]));
  const flat = (list) => list.flatMap((s) => (s.alt ? s.alt.flatMap((b) => flat(b.steps)) : s.opt ? flat(s.steps) : [s]));
  const head = (p) => (p.actor ? labelW(p.label, FQ.head) : Math.max(160, labelW(p.label, FQ.head) + 24));
  const gaps = participants.slice(1).map((p, i) => Math.max(190, (head(participants[i]) + head(p)) / 2 + 30));
  const msgs = flat(steps);
  for (const s of msgs.filter((s) => s.self)) { const i = idx[s.self]; if (i < gaps.length) gaps[i] = Math.max(gaps[i], 34 + 8 + labelW(s.text, FQ.msg) + 16); }
  for (const s of msgs.filter((s) => !s.self).sort((a, b) => Math.abs(idx[a.from] - idx[a.to]) - Math.abs(idx[b.from] - idx[b.to]))) {
    const lo = Math.min(idx[s.from], idx[s.to]), hi = Math.max(idx[s.from], idx[s.to]);
    const have = gaps.slice(lo, hi).reduce((a, b) => a + b, 0), want = labelW(s.text, FQ.msg) + 30;
    if (want > have) for (let i = lo; i < hi; i++) gaps[i] += (want - have) / (hi - lo);
  }
  gaps.forEach((g, i) => { gaps[i] = Math.ceil(g / 5) * 5; });
  const list = parts(steps);
  list.forEach((st, i) => save(`${key}-${i + 1}`, seq2(`${name} ${i + 1}`, participants, st, { gaps }), { group: key, kind: "sequence", title, part: i + 1, of: list.length }));
}

// ---------- use case diagram in four parts (same actors, use cases and includes as the report's Figure 2.1)
const FU = { uc: 17, actor: 17, sys: 18, inc: 15 };
const UCW = 262, UCH = 60, ROWU = 76;
function useCase(name, { left, right, center = [], general = null }) {
  const d = new Diagram(name);
  const actor = (n, cx, cy) => d.vertex(n, cx - 18, cy - 36, 36, 72, `shape=umlActor;verticalLabelPosition=bottom;verticalAlign=top;html=1;outlineConnect=0;fontSize=${FU.actor};`);
  const uc = (t, cx, cy) => d.vertex(t, cx - UCW / 2, cy - UCH / 2, UCW, UCH, `ellipse;whiteSpace=wrap;html=1;fontSize=${FU.uc};`);
  const link = (a, b, side) => d.edge(a, b, "", `endArrow=none;html=1;entryX=${side};entryY=0.5;exitX=${1 - side};exitY=0.5;`);
  const rowsL = left.ucs.length, rowsR = right ? right.ucs.length : 0, rowsC = Math.max(0, ...center.map((c) => c.row + 1));
  const rows = Math.max(rowsL, rowsR, rowsC);
  const ax0 = general ? 300 : 80; // room for the role actors that generalise to User
  const colL = ax0 + 290, colC = colL + UCW + 70, colR = right ? (center.length ? colC + UCW + 70 : colL + UCW + 110) : colL;
  const sysX = colL - UCW / 2 - 30, sysR = (right ? colR : center.length ? colC : colL) + UCW / 2 + 30;
  const top = 70, H = top + rows * ROWU + 10;
  d.vertex("FreshNest", sysX, 0, sysR - sysX, H, `rounded=0;whiteSpace=wrap;html=1;fillColor=none;verticalAlign=top;align=left;spacingLeft=12;spacingTop=8;fontStyle=1;fontSize=${FU.sys};`);
  const y = (r) => top + r * ROWU + UCH / 2;
  const ids = {};
  const midY = (n) => (y(0) + y(n - 1)) / 2;
  // a use case shared by both actors sits below both columns; the actors stand lower so their lines to it pass under the columns
  const shared = center.find((c) => c.both);
  const actorY = (n) => (shared ? (midY(n) + y(shared.row)) / 2 : midY(n));
  const la = actor(left.actor, ax0, actorY(rowsL));
  left.ucs.forEach((t, r) => { ids[t] = uc(t, colL, y(r)); link(la, ids[t], 0); });
  let ra;
  if (right) {
    ra = actor(right.actor, colR + UCW / 2 + 140, actorY(rowsR));
    right.ucs.forEach((t, r) => { ids[t] = uc(t, colR, y(r)); link(ra, ids[t], 1); });
  }
  for (const c of center) {
    ids[c.text] = uc(c.text, colC, y(c.row));
    if (c.include) d.edge(ids[c.include], ids[c.text], "«include»", `endArrow=open;endFill=0;dashed=1;html=1;fontSize=${FU.inc};labelBackgroundColor=#ffffff;`);
    if (c.both) { link(la, ids[c.text], 0); link(ra, ids[c.text], 1); }
  }
  if (general) {
    general.forEach((g, i) => {
      const a = actor(g, 70, midY(rowsL) + (i - (general.length - 1) / 2) * 120);
      d.edge(a, la, "", "endArrow=block;endFill=0;html=1;endSize=14;");
    });
  }
  return d;
}
const UC_PARTS = [
  ["Common to every user", { left: { actor: "User", ucs: ["Register", "Log in", "Reset password by SMS", "Manage profile", "View notifications", "Rate and review", "Report a user"] }, general: ["Farmer", "Dealer", "Transport Provider", "Admin"] }],
  ["Farmer and Dealer", {
    left: { actor: "Farmer", ucs: ["Create listing", "Answer dealer offers", "Give pickup code", "Start emergency sale"] },
    right: { actor: "Dealer", ucs: ["Browse market", "Place bid or Buy Now", "Send offer", "Choose or counter transport", "Give delivery code"] },
    center: [{ text: "Suggest scope and deadline", row: 0, include: "Create listing" }, { text: "Make handover codes", row: 3, include: "Choose or counter transport" }, { text: "Cancel deal", row: 6.5, both: true }],
  }],
  ["Transport Provider and System Timer", {
    left: { actor: "Transport Provider", ucs: ["Manage vehicles", "Find deals", "Send transport offer", "Answer counter-offer", "Confirm pickup and delivery", "Report delivery failure"] },
    right: { actor: "System Timer", ucs: ["Close bidding", "Expire offers and counters", "Widen emergency sale"] },
    center: [{ text: "Check vehicle fits the load", row: 2, include: "Send transport offer" }],
  }],
  ["Admin", { left: { actor: "Admin", ucs: ["Verify users and vehicles", "Decide cancellation requests", "Handle reports", "Approve delivery failure", "Manage products and settings", "Send announcements", "View analytics"] } }],
];
save("use-case-0", R["use-case"](), { group: "use-case", kind: "usecase", title: "Overview", part: 0, of: UC_PARTS.length });
UC_PARTS.forEach(([title, spec], i) => save(`use-case-${i + 1}`, useCase(title, spec), { group: "use-case", kind: "usecase", title, part: i + 1, of: UC_PARTS.length }));

// ---------- ER diagram: the report's layout code, with a column list, a font size and links only inside the part
const schema = fs.readFileSync(path.join(HERE, "..", "..", "backend", "prisma", "schema.prisma"), "utf8");
const enums = new Set([...schema.matchAll(/^enum (\w+) \{/gm)].map((x) => x[1]));
const models = Object.fromEntries([...schema.matchAll(/^model (\w+) \{([\s\S]*?)\n\}/gm)].map((x) => [x[1], x[2]]));
const SQL = { String: "text", Int: "int", Boolean: "bool", DateTime: "timestamp", Decimal: "decimal", Json: "json" };
const tables = {}, fks = [], m2m = [];
for (const [name, body] of Object.entries(models)) {
  const lines = body.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//") && !l.startsWith("@@") && !l.startsWith("///"));
  const fkFields = new Set();
  for (const l of lines) {
    const rel = /^(\w+)\s+(\w+)(\??)\s+@relation\((?:"[^"]*",\s*)?fields:\s*\[(\w+)\]/.exec(l);
    if (rel) { fkFields.add(rel[4]); fks.push({ from: name, field: rel[4], to: rel[2], optional: rel[3] === "?" }); }
  }
  const cols = [];
  for (const l of lines) {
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
  const ROW = Math.round(F * 1.32), HEAD = Math.round(F * 2.2), GAP = Math.round(F * 1.6), MARK = Math.round(F * 3.4), TRACK = Math.max(4, Math.round(F * 0.45));
  const REG = [[556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500],
    [667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611]];
  const BOLD = [[556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500],
    [722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611]];
  const charW = (ch, bold) => {
    const c = ch.charCodeAt(0), t = bold ? BOLD : REG;
    if (c >= 97 && c <= 122) return t[0][c - 97];
    if (c >= 65 && c <= 90) return t[1][c - 65];
    if (c >= 48 && c <= 57) return 556;
    return { "[": 278, "]": 278, ",": 278, " ": 278, "_": 556, "-": 333, ".": 278 }[ch] ?? 600;
  };
  const textW = (str, px, bold = false) => ([...str].reduce((w, ch) => w + charW(ch, bold), 0) * px) / 1000;
  const tableW = (n) => {
    const cols = tables[n];
    const nm = Math.max(...cols.map((c) => textW(c[1], F))), ty = Math.max(...cols.map((c) => textW(c[2], F)));
    return Math.max(textW(n, F + 1, true) + 24, MARK + 8 + nm + 8 + ty + 8 + 8);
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
  const lines = {};
  for (const [from, to] of links) {
    const r = route(box[from], box[to]);
    lines[r.chA] = (lines[r.chA] ?? 0) + 1;
    if (!r.near) lines[r.chB] = (lines[r.chB] ?? 0) + 1;
  }
  const chW = (c) => (lines[c] ? 8 + (lines[c] - 1) * TRACK + 16 : 24);
  const colX = [];
  columns.forEach((_, ci) => { colX[ci] = ci === 0 ? (lines[-1] ? chW(-1) : 0) : colX[ci - 1] + colW[ci - 1] + chW(ci - 1); });
  const td = "padding:0 4px;white-space:nowrap;";
  columns.forEach((names, ci) => {
    for (const n of names) {
      const b = box[n];
      const rows = tables[n].map(([k, f, t]) => `<tr><td style="${td}width:${MARK}px;font-weight:bold;">${k}</td><td style="${td}">${f}</td><td style="${td}text-align:right;">${t}</td></tr>`).join("");
      const html = `<div style="font-weight:bold;font-size:${F + 1}px;text-align:center;border-bottom:1px solid #000;line-height:${HEAD - 1}px;">${n}</div><table style="width:100%;border-collapse:collapse;font-size:${F}px;line-height:${ROW}px;">${rows}</table>`;
      b.x = colX[ci];
      b.id = d.htmlVertex(html, b.x, b.y, colW[ci], b.h, `rounded=0;whiteSpace=wrap;html=1;align=left;verticalAlign=top;overflow=fill;fontSize=${F};spacing=0;`);
    }
  });
  const used = {}, track = (key) => (used[key] = (used[key] ?? 0) + 1) - 1;
  const chanX = (c) => (c < 0 ? colX[0] - chW(-1) : colX[c] + colW[c]) + 8 + track("ch" + c) * TRACK;
  const anchor = (b, side) => { const k = track(b.id + side); return Math.min(b.y + b.h - 8, b.y + HEAD + 10 + k * Math.round(F * 1.3)); };
  const st = "edgeStyle=none;rounded=0;html=1;endFill=0;startFill=0;endSize=10;startSize=10;";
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
const ER_FULL = [
  ["District", "Upazila", "Product", "Setting", "Company", "Announcement", "CaseLock"],
  ["Listing", "Bid", "Offer"],
  ["User", "PasswordReset", "Notification", "AdminLog", "VerificationDoc", "Review"],
  ["Deal", "CancelRequest", "Report"],
  ["TransportOffer", "Vehicle", "DeliveryFailure"],
];
const listed = ER_FULL.flat();
const missing = Object.keys(tables).filter((t) => !listed.includes(t));
if (missing.length) throw new Error("ER: tables not placed: " + missing.join(", "));
save("er-0", er("ER diagram", ER_FULL, 10), { group: "er", kind: "er", title: "Overview", part: 0, of: 5 });
const ER_PARTS = [
  ["Users and places", [["District", "Upazila"], ["User"], ["VerificationDoc", "PasswordReset", "Notification"]]],
  ["Listings and selling", [["Product", "Bid"], ["Listing"], ["Offer"]]],
  ["Deals and transport", [["Deal"], ["TransportOffer"], ["Vehicle"]]],
  ["Delivery problems, reviews and reports", [["DeliveryFailure"], ["CancelRequest", "Review"], ["Report"]]],
  ["Administration", [["AdminLog", "CaseLock"], ["Announcement"], ["Setting", "Company"]]],
];
ER_PARTS.forEach(([title, cols], i) => save(`er-${i + 1}`, er(title, cols, 15), { group: "er", kind: "er", title, part: i + 1, of: ER_PARTS.length }));

// ---------- block, deployment and Gantt chart: the report's diagrams with larger text
save("block-diagram", R["block-diagram"](), { group: "block", kind: "single", title: "Block Diagram" }, 1.22);
save("deployment", R["deployment"](), { group: "deployment", kind: "single", title: "Deployment" }, 1.15);
save("gantt-chart", R["gantt-chart"](), { group: "gantt", kind: "single", title: "Gantt Chart" }, 1.12);

// ---------- render every .drawio to PNG with draw.io's own viewer (as ../report/render-diagrams.mjs does)
const { chromium } = await import(pathToFileURL(path.join(REPORT, "node_modules", "playwright-core", "index.mjs")).href);
const extDir = path.join(os.homedir(), ".vscode", "extensions");
const ext = fs.readdirSync(extDir).filter((f) => f.startsWith("hediet.vscode-drawio-")).sort().pop();
if (!ext) throw new Error("The draw.io extension for VS Code (hediet.vscode-drawio) is not installed.");
const webapp = path.join(extDir, ext, "drawio", "src", "main", "webapp").replace(/\\/g, "/");
const page = path.join(os.tmpdir(), "freshnest-slides-drawio.html");
fs.writeFileSync(page, `<!doctype html><html><head><meta charset="utf-8">
<script>window.mxLoadResources=false;window.isLocalStorage=false;window.mxBasePath="file:///${webapp}/mxgraph";window.STENCIL_PATH="file:///${webapp}/stencils";window.IMAGE_PATH="file:///${webapp}/images";</script>
<script src="file:///${webapp}/js/viewer-static.min.js"></script></head><body style="margin:0;background:#fff"><div id="d"></div></body></html>`);
const only = process.argv.slice(2);
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--allow-file-access-from-files"] });
try {
  const tab = await browser.newPage({ deviceScaleFactor: 2.5, viewport: { width: 2600, height: 1800 } });
  for (const m of manifest) {
    const f = m.file.replace(/\.png$/, ".drawio");
    if (only.length && !only.some((o) => f.includes(o))) continue;
    await tab.goto(pathToFileURL(page).href);
    await tab.evaluate((xml) => {
      new GraphViewer(document.getElementById("d"), mxUtils.parseXml(xml).documentElement, { highlight: "none", nav: false, toolbar: null, lightbox: false, border: 14 });
    }, fs.readFileSync(path.join(OUT, f), "utf8"));
    await tab.waitForTimeout(250);
    const svg = await tab.$("#d svg");
    const box = await svg.boundingBox();
    await svg.screenshot({ path: path.join(OUT, m.file) });
    m.w = Math.round(box.width);
    m.h = Math.round(box.height);
  }
} finally {
  await browser.close();
}
fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 1));
console.log(manifest.length, "diagrams:", manifest.map((m) => `${m.file} ${m.w}x${m.h}`).join("\n"));
