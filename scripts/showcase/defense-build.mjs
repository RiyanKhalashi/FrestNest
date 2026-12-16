// Joins the recorded sections of the defense video and lays the user's voice clips under them.
//   node defense-build.mjs      -> docs/showcase/FreshNest-defense-video.mp4 (must stay under 3:00)
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { FFMPEG, OUT, ROOT, run } from "./director.mjs";

const SRC = path.join(OUT, "defense");
const DEST = path.join(ROOT, "docs", "showcase", "FreshNest-defense-video.mp4");
const RATE = 48000;
const LIMIT = 180;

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
  fs.writeFileSync(file, Buffer.concat([h, Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength)]));
}
async function ff(args) {
  const r = await run(FFMPEG, ["-y", "-hide_banner", "-loglevel", "error", ...args], { cwd: SRC });
  if (r.code) throw new Error("ffmpeg " + args.join(" ").slice(0, 300) + "\n" + r.err);
}

const scenes = [];
for (let i = 1; i <= 9; i++) {
  const j = path.join(SRC, `scene-${i}.json`);
  if (!fs.existsSync(j)) throw new Error("missing " + j + ": record it first (node defense.mjs)");
  scenes.push({ ...JSON.parse(fs.readFileSync(j, "utf8")), mp4: `scene-${i}.mp4` });
}
let total = 0;
for (const s of scenes) { s.offset = total; total += s.duration; }

// 1. the picture: the sections one after another (same encoding, so no re-encode)
fs.writeFileSync(path.join(SRC, "list.txt"), scenes.map((s) => `file '${s.mp4}'`).join("\n"));
await ff(["-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", "video.mp4"]);

// 2. the voice: every clip at the moment its screen actions started, with tiny fades so cuts never click
const mix = new Float32Array(Math.ceil(total * RATE));
const fade = Math.round(0.008 * RATE);
for (const s of scenes) for (const e of s.events) {
  const pcm = await pcmOf(e.file);
  const at = Math.round((s.offset + e.t) * RATE);
  for (let i = 0; i < pcm.length && at + i < mix.length; i++) {
    const g = Math.min(1, i / fade, (pcm.length - 1 - i) / fade);
    mix[at + i] += (pcm[i] / 32768) * g;
  }
}
// the gaps (while windows are switched) get the recording's own room sound, so the audio never goes dead
const covered = new Uint8Array(mix.length);
for (const s of scenes) for (const e of s.events) {
  const a = Math.round((s.offset + e.t) * RATE), b = Math.min(mix.length, a + Math.round(e.dur * RATE));
  covered.fill(1, Math.max(0, a), b);
}
{
  const { clips } = JSON.parse(fs.readFileSync(path.join(path.dirname(SRC), "..", "defense-cuts.json"), "utf8"));
  const tail = path.join(SRC, "room.wav");
  await ff(["-i", path.join(SRC, "..", "..", "assets", "defense-voice.mp3"), "-ss", String(clips.at(-1).end + 0.15), "-ac", "1", "-ar", String(RATE), tail]);
  const room = await pcmOf(tail);
  const rms = Math.sqrt(room.reduce((s, v) => s + (v / 32768) ** 2, 0) / Math.max(1, room.length));
  if (room.length > RATE * 0.4 && rms > 1e-4) {
    const edge = Math.round(0.02 * RATE);
    // samples until the next clip starts (to fade the room sound out before it)
    const next = new Int32Array(mix.length);
    for (let i = mix.length - 1, d = edge; i >= 0; i--) { d = covered[i] ? 0 : Math.min(edge, d + 1); next[i] = d; }
    let k = 0, run = 0;
    for (let i = 0; i < mix.length; i++) {
      if (covered[i]) { run = 0; continue; }
      // fade the room sound in at the start of a gap and out before the next clip
      const g = Math.min(1, run / edge, next[i] / edge);
      mix[i] += (room[k] / 32768) * g;
      k = (k + 1) % room.length; run++;
    }
    console.log(`room sound in the gaps: ${(room.length / RATE).toFixed(1)} s loop`);
  }
}
const out = new Int16Array(mix.length);
for (let i = 0; i < mix.length; i++) out[i] = Math.max(-32768, Math.min(32767, Math.round(mix[i] * 32767)));
writeWav(path.join(SRC, "voice.wav"), out);

// 3. together: light clean-up of the phone recording (rumble, hiss) and a steady loudness for laptops and projectors
fs.mkdirSync(path.dirname(DEST), { recursive: true });
await ff(["-i", "video.mp4", "-i", "voice.wav",
  "-filter_complex", "[1:a]highpass=f=70,afftdn=nf=-42,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]",
  "-map", "0:v", "-map", "[a]", "-c:v", "copy",
  "-bsf:v", "h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0",
  "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", DEST]);

const m = Math.floor(total / 60), sec = (total % 60).toFixed(1).padStart(4, "0");
console.log(`sections: ${scenes.map((s) => s.duration.toFixed(1)).join(" + ")}`);
console.log(`wrote ${path.relative(ROOT, DEST)}: ${m}:${sec}${total > LIMIT ? `  (OVER 3:00 by ${(total - LIMIT).toFixed(1)} s)` : ""}`);
