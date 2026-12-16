# Showcase video

Records the FreshNest showcase video from the real website: Chrome is driven by a script, each step gets a
caption and an AI voice line (Microsoft Edge neural voices), and ffmpeg joins it all. Two languages:

| | English | Bangla |
|---|---|---|
| Full tour | `docs/showcase/FreshNest-showcase-full-en.mp4` | `docs/showcase/FreshNest-showcase-full-bn.mp4` |
| Short cut | `docs/showcase/FreshNest-showcase-short-en.mp4` | `docs/showcase/FreshNest-showcase-short-bn.mp4` |

Each video has `.srt` subtitles next to it, and `chapters-en.txt` / `chapters-bn.txt` list the chapter start times.
The website itself is shown in English (chapter 8 shows its Bangla switch); in the Bangla videos the captions,
title cards and voice are Bangla. `docs/showcase/v1-slower/` holds the first, slower English version.

Your normal database is never touched: the recording uses its own database `freshnest_video`
(API on port 4100, website on port 3100), rebuilt from the demo data at the start of every run.

## One-time setup (Windows)

```bash
cd scripts/showcase
npm install                                   # playwright-core (uses the installed Google Chrome)
python -m venv .venv
.venv/Scripts/python -m pip install edge-tts imageio-ffmpeg
# production build of the website pointed at the video API
cd ../../frontend && API_URL=http://localhost:4100 NEXT_PUBLIC_SOCKET_URL=http://localhost:4100 npx next build
```

PostgreSQL must be running (service `postgresql-x64-18`). Ports 3100 and 4100 must be free.

## Make the videos

```bash
cd scripts/showcase
node voices.mjs bn             # make all voice clips first (the voice service sometimes slows down; it retries)
node record.mjs --lang bn      # records every chapter into out/bn/scene-XX.mp4 (about 10 minutes)
node build.mjs --lang bn       # joins the chapters, adds voice, chapters and subtitles, writes docs/showcase/
```

Same with `en`. Options:
- `node record.mjs --lang bn --from 05` re-records from chapter 5 on (earlier chapters replay quickly to rebuild the data).
- `--pace 0.7` (default) = pauses, pointer moves and typing at 70% of normal time; `--pace 1` is the slower first version.
- Voices and voice speed are at the top of `lines.mjs` (`VOICES`, `RATE = "+15%"`). Other voices: `.venv/Scripts/edge-tts --list-voices`
  (Bangla: `bn-BD-NabanitaNeural`, `bn-BD-PradeepNeural`).

## What is where

- `lines.mjs`: every caption, label and title card in English and Bangla (`short: true` puts a line in the short cut).
- `record.mjs`: the storyboard (what happens on screen, in order).
- `stage.html`: the frame around the website: browser window, captions, chapter cards, pointer, phone view.
- `director.mjs`: recording, voice, pointer, click and typing helpers.
- `prepare.mjs` + `video-data.ts`: the video database (demo data + a few extras) and the two servers.
- `build.mjs`: the finished videos.

## Defense video (3 minutes, the user's own voice)

`docs/showcase/FreshNest-defense-video.mp4`: a plain browser screen recording (`stage.html` browser mode: a maximised
Chrome-style window, no captions or title cards) under the user's recorded voice.

```bash
node defense.mjs          # cuts assets/defense-voice.mp3 by defense-cuts.json, records the 9 sections (out/defense/)
node defense.mjs --from 5 # replay sections 1-4 quickly, record from 5 on
node defense-build.mjs    # joins the sections, lays the voice clips under them, prints the length (must stay under 3:00)
```

A new voice recording needs new cut points in `defense-cuts.json` (one clip per sentence: id, start, end in seconds).
