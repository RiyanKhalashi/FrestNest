// Joins the recorded scenes, lays the voice-over under them, adds chapter marks and subtitles,
// and makes two videos in docs/showcase: the full tour and a short highlights cut.
//   node build.mjs --lang en | bn
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { FFMPEG, OUT, HERE, ROOT, run } from "./director.mjs";

const argv = process.argv.slice(2);
const LANG = argv.includes("--lang") ? argv[argv.indexOf("--lang") + 1] : "en";
const SRC = path.join(OUT, LANG); // the recorded scenes of this language
const CACHE = path.join(HERE, "voice-cache");
const DEST = path.join(ROOT, "docs", "showcase");
const RATE = 48000;
const SHORT_ONLY = argv.includes("--short-only"); // re-cut the short video from the existing full one
const WORDS = {
  en: { head: "FreshNest showcase: chapters (English)", full: "Full tour", short: "Short cut" },
  bn: { head: "FreshNest শোকেস: অধ্যায়সমূহ (বাংলা)", full: "পূর্ণ ভিডিও", short: "ছোট ভিডিও" },
}[LANG];
// Lines marked short in record.mjs that are left out of the short cut anyway (to keep it near 4 minutes). Matched by their start.
const SHORT_DROP = [];
const HD = ["-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv"]; // standard HD video colour tags
fs.mkdirSync(DEST, { recursive: true });

async function ff(args, cwd = SRC) {
  const r = await run(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", ...args], { cwd });
  if (r.code) throw new Error("ffmpeg " + args.join(" ").slice(0, 300) + "\n" + r.err);
}
function pcmOf(file) {
  return new Promise((res, rej) => {
    const p = spawn(FFMPEG, ["-v", "error", "-i", file, "-f", "s16le", "-ac", "1", "-ar", String(RATE), "pipe:1"]);
    const parts = [];
    p.stdout.on("data", (b) => parts.push(b));
    p.on("close", (c) => (c ? rej(new Error("decode " + file)) : res(new Int16Array(new Uint8Array(Buffer.concat(parts)).buffer))));
  });
}
function writeWav(file, pcm) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + pcm.length * 2, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(pcm.length * 2, 40);
  fs.writeFileSync(file, Buffer.concat([h, Buffer.from(pcm.buffer, pcm.byteOffset, pcm.length * 2)]));
}
const stamp = (s, sep = ",") => { const ms = Math.round(s * 1000); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, x = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}${sep}${String(ms % 1000).padStart(3, "0")}`; };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const srt = (cues) => cues.map((c, i) => `${i + 1}\n${stamp(c.a)} --> ${stamp(c.b)}\n${c.text}\n`).join("\n");

// ---------------------------------------------------------------- the timeline
const scenes = fs.readdirSync(SRC).filter((f) => /^scene-\d\d\.json$/.test(f)).sort().map((f) => JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8")));
if (!scenes.length) throw new Error("no recorded scenes in " + SRC);
let total = 0;
for (const s of scenes) { s.offset = total; total += s.duration; }
console.log(`${scenes.length} scenes, ${mmss(total)} in total`);

const full = path.join(DEST, `FreshNest-showcase-full-${LANG}.mp4`);
if (!SHORT_ONLY) {
  // ---------------------------------------------------------------- 1. picture: scenes back to back
  fs.writeFileSync(path.join(SRC, "concat.txt"), scenes.map((s) => `file 'scene-${s.id}.mp4'`).join("\n"));
  await ff(["-f", "concat", "-safe", "0", "-i", "concat.txt", "-c", "copy", "full-video.mp4"]);

  // ---------------------------------------------------------------- 2. voice: every line at its moment
  const pcm = new Int16Array(Math.ceil((total + 1) * RATE));
  const cues = [];
  for (const s of scenes) for (const e of s.events) {
    if (!e.file) continue;
    const clip = await pcmOf(path.join(CACHE, e.file));
    const at = Math.round((s.offset + e.t) * RATE);
    for (let i = 0; i < clip.length && at + i < pcm.length; i++) pcm[at + i] = Math.max(-32768, Math.min(32767, pcm[at + i] + clip[i]));
    cues.push({ a: s.offset + e.t, b: s.offset + e.t + e.dur, text: e.text });
  }
  writeWav(path.join(SRC, "narration.wav"), pcm);

  // ---------------------------------------------------------------- 3. chapters
  const meta = [";FFMETADATA1", `title=FreshNest showcase (${LANG === "bn" ? "বাংলা" : "English"})`, ...scenes.flatMap((s) => ["[CHAPTER]", "TIMEBASE=1/1000", `START=${Math.round(s.offset * 1000)}`, `END=${Math.round((s.offset + s.duration) * 1000)}`, `title=${s.title}`])];
  fs.writeFileSync(path.join(SRC, "chapters.txt"), meta.join("\n") + "\n");

  // ---------------------------------------------------------------- 4. the full video
  console.log("encoding the full video…");
  // the screen frames are JPEG colour (BT.601, full range): convert to standard HD video colour (BT.709, TV range) so every player shows it right
  await ff(["-i", "full-video.mp4", "-i", "narration.wav", "-i", "chapters.txt", "-map", "0:v", "-map", "1:a", "-map_metadata", "2", "-map_chapters", "2",
    "-vf", "scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=full:out_range=limited,format=yuv420p", ...HD,
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11",
    "-movflags", "+faststart", "-shortest", full]);
  fs.writeFileSync(path.join(DEST, `FreshNest-showcase-full-${LANG}.srt`), srt(cues));
}

// ---------------------------------------------------------------- 5. the short cut: the lines marked short, each with its on-screen action
const segs = [];
for (const s of scenes) s.events.forEach((e, i) => {
  if (!e.short || SHORT_DROP.some((p) => e.text.startsWith(p))) return;
  const next = s.events[i + 1];
  segs.push({ a: s.offset + Math.max(0, e.t - (i === 0 ? e.t : 0.4)), b: s.offset + (next ? next.t - 0.3 : s.duration), lines: [e] , scene: s });
});
// join segments that touch, so there is no fade in the middle of continuous action
const joined = [];
for (const g of segs) { const last = joined.at(-1); if (last && g.a - last.b < 0.8) { last.b = g.b; last.lines.push(...g.lines); } else joined.push({ ...g, lines: [...g.lines] }); }
const parts = [];
const shortCues = [];
let st = 0;
for (const [i, g] of joined.entries()) {
  const len = g.b - g.a, name = `short-${String(i).padStart(2, "0")}.mp4`;
  await ff(["-ss", g.a.toFixed(3), "-to", g.b.toFixed(3), "-i", full, "-vf", `fade=t=in:st=0:d=0.25,fade=t=out:st=${(len - 0.3).toFixed(3)}:d=0.3`, "-af", `afade=t=in:st=0:d=0.12,afade=t=out:st=${(len - 0.25).toFixed(3)}:d=0.25`,
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", ...HD, "-r", "30", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", name]);
  parts.push(name);
  for (const e of g.lines) shortCues.push({ a: st + (g.scene.offset + e.t - g.a), b: st + (g.scene.offset + e.t - g.a) + e.dur, text: e.text });
  st += len;
}
fs.writeFileSync(path.join(SRC, "short-concat.txt"), parts.map((p) => `file '${p}'`).join("\n"));
const short = path.join(DEST, `FreshNest-showcase-short-${LANG}.mp4`);
await ff(["-f", "concat", "-safe", "0", "-i", "short-concat.txt", "-c", "copy", "-movflags", "+faststart", short]);
fs.writeFileSync(path.join(DEST, `FreshNest-showcase-short-${LANG}.srt`), srt(shortCues));

// ---------------------------------------------------------------- 6. chapter list for the presenter
const list = [WORDS.head, "", `${WORDS.full} (${mmss(total)})`, ...scenes.map((s) => `  ${mmss(s.offset).padStart(5)}  ${s.title}`), "", `${WORDS.short}: ${mmss(st)}`];
fs.writeFileSync(path.join(DEST, `chapters-${LANG}.txt`), list.join("\n") + "\n");
console.log(list.join("\n"));
console.log(`\nvideos in ${DEST}`);
