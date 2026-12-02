---
name: fyp-showcase-video
description: Showcase videos of all FreshNest features (2026-12-02/03): English + Bangla, captions + AI voice, faster pace, full tour + short cut; recorder in scripts/showcase
metadata:
  type: project
---

The user asked (2026-12-02) for one video of all FreshNest features to play at the project showcase.

**Agreed:** captions + an AI voice-over (Microsoft Edge neural voices; the caption text is sent to Microsoft to make the audio, which the user accepted), 1080p MP4, a **full tour** plus a **short highlights cut** made from the same recording. No background music.

**2026-12-03, second round (user's request):** a **Bangla version**, and everything **faster** so it is quick to watch but still clear: voice 15% faster (`RATE = "+15%"`), shorter narration lines, and pauses / pointer moves / typing at 70% of the first version (`--pace 0.7`).
- English voice `en-US-AndrewMultilingualNeural`; Bangla voice `bn-BD-NabanitaNeural` (male alternative: `bn-BD-PradeepNeural`).
- Bangla version = Bangla voice, captions, labels and title cards (Hind Siliguri font, as on the website). The website screens stay in English; chapter 8 shows the website's own Bangla switch.

**Files** (`docs/showcase/`, MP4s git-ignored):
- `FreshNest-showcase-full-en.mp4` 6:24, `FreshNest-showcase-short-en.mp4` 2:35
- `FreshNest-showcase-full-bn.mp4` 7:04, `FreshNest-showcase-short-bn.mp4` 2:49
- `.srt` subtitles for each, `chapters-en.txt` / `chapters-bn.txt`; chapter marks are embedded in the full videos.
- `v1-slower/`: the first English version (full 9:53, short 3:50).

Story (follows `docs/scenario-farmer-dealer.md` and `docs/scenario-admin.md`): intro + sign-up/log-in → Karim lists tomatoes (product list, shelf life, units, visibility, safe bidding window, Buy Now) → Hasan bids (anonymous bidders, live outbid, automatic win) → own price + one counter-offer → transport offers, Cost-saving tag, dealer counter-offer, booking, pickup/delivery codes, reviews → van breakdown report, admin approval, emergency sale with widening → cancellation request + report → admin office (overview, verification, cases, warning, Business page, full mode) → Bangla switch + phone view → tech stack and tests.

Demo shortcuts shown as if live: the auction end is moved forward a few seconds, a competing dealer bid and a second transporter offer are made off camera, the van "photo" is the truck from the site's own art, and the dealer documents are generated samples marked SAMPLE.

**How it is built:** `scripts/showcase/` (see its README). All words are in `lines.mjs` (English + Bangla); `record.mjs` is the storyboard. Playwright drives the installed Chrome inside a branded stage page, Chrome screencast → ffmpeg; own database `freshnest_video` (cloned from `freshnest_video_tpl`), API on :4100 and a production build of the website on :3100, so the normal dev database is untouched. Re-make: `node voices.mjs <en|bn>`, `node record.mjs --lang <en|bn>`, `node build.mjs --lang <en|bn>`.
