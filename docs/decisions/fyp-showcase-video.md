---
name: fyp-showcase-video
description: Showcase video of all FreshNest features (2026-12-02/03): captions + AI English voice, full tour + short cut; recorder in scripts/showcase
metadata:
  type: project
---

The user asked (2026-12-02) for one video of all FreshNest features to play at the project showcase.

**Agreed:** English captions + an AI English voice-over (Microsoft Edge neural voice, `en-US-AndrewMultilingualNeural`; the caption text is sent to Microsoft to make the audio, which the user accepted), 1080p MP4, a **full tour** plus a **short highlights cut** made from the same recording. No background music.

**Made (2026-12-03):** `docs/showcase/FreshNest-showcase-full.mp4` (9:53, 10 chapters embedded as chapter marks) and `FreshNest-showcase-short.mp4` (3:50), with `.srt` subtitles and `chapters.txt`. The MP4 files are git-ignored (large).

Story (follows `docs/scenario-farmer-dealer.md` and `docs/scenario-admin.md`): intro + sign-up/log-in → Karim lists tomatoes (product list, shelf life, units, visibility, safe bidding window, Buy Now) → Hasan bids (anonymous bidders, live outbid, automatic win) → own price + one counter-offer → transport offers, Cost-saving tag, dealer counter-offer, booking, pickup/delivery codes, reviews → van breakdown report, admin approval, emergency sale with widening → cancellation request + report → admin office (overview, verification, cases, warning, Business page, full mode) → Bangla switch + phone view → tech stack and tests.

Demo shortcuts shown on screen as if live: the auction end is moved forward a few seconds, a competing dealer bid and a second transporter offer are made off camera, the van "photo" is the truck from the site's own art, and the dealer documents are generated samples marked SAMPLE.

**How it is built:** `scripts/showcase/` (see its README): Playwright drives the installed Chrome inside a branded stage page (browser frame, caption bar, chapter cards, pointer), Chrome screencast → ffmpeg; its own database `freshnest_video` (cloned from `freshnest_video_tpl`), API on :4100 and a production build of the website on :3100, so the normal dev database is untouched. Re-make after UI changes: rebuild the website for :4100, then `node record.mjs` (or `--from NN`) and `node build.mjs`.
