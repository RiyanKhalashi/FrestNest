// Make every voice clip for one language before recording (so recording never waits for the voice service).
//   node voices.mjs en | bn
import { tts } from "./director.mjs";
import { LINES, VOICES, RATE } from "./lines.mjs";

const lang = process.argv[2] ?? "en";
if (!VOICES[lang]) throw new Error("language must be en or bn");
const texts = Object.values(LINES).map((x) => x[lang + "Voice"] ?? x[lang]);
let made = 0, seconds = 0;
const results = await Promise.allSettled(texts.map((t) => tts(t, VOICES[lang], RATE).then((c) => { made++; seconds += c.dur; })));
const failed = results.filter((r) => r.status === "rejected");
console.log(`${lang}: ${made}/${texts.length} clips ready, ${(seconds / 60).toFixed(1)} min of speech${failed.length ? `, ${failed.length} FAILED` : ""}`);
for (const f of failed) console.log("  " + f.reason.message);
if (failed.length) process.exitCode = 1;
