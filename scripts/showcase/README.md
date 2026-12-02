# Showcase video

Records the FreshNest showcase video from the real website: Chrome is driven by a script, each step gets an
English caption and an AI voice line (Microsoft Edge neural voice), and ffmpeg joins it all into two videos:

- `docs/showcase/FreshNest-showcase-full.mp4`: the full tour, one chapter per part of the system
- `docs/showcase/FreshNest-showcase-short.mp4`: a highlights cut made from the same recording
- `.srt` subtitles for both, and `docs/showcase/chapters.txt` (chapter start times)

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

## Make the video

```bash
cd scripts/showcase
node record.mjs --dry      # optional: runs the whole story fast without recording, makes the voice clips
node record.mjs            # records every chapter into out/scene-XX.mp4 (about 15 minutes)
node build.mjs             # joins the chapters, adds voice, chapters and subtitles, writes docs/showcase/
```

- Re-record from one chapter on: `node record.mjs --from 05` (earlier chapters replay quickly to rebuild the data), then `node build.mjs`.
- Another voice: `VOICE=en-US-AvaMultilingualNeural node record.mjs` (list: `.venv/Scripts/edge-tts --list-voices`).
- Change what is said or shown: edit the scenes in `record.mjs` (captions are the `d.say(...)` lines;
  `{ short: true }` puts a line in the short cut).

Files: `stage.html` (the frame around the website: browser window, captions, title cards, pointer),
`director.mjs` (recording, voice, pointer and click helpers), `prepare.mjs` + `video-data.ts` (video database and servers),
`record.mjs` (the storyboard), `build.mjs` (the final videos).
