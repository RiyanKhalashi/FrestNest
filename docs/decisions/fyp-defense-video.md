# Defense video (3 minutes, all features)

Asked 2026-12-16. The defense needs a video presentation of 3 minutes or less that shows every FreshNest function.

## Agreed (2026-12-16)

- **Voice:** the user records it (no AI voice).
- **Solo project:** only the user's name in the intro.
- **Language:** English throughout. The Bangla switch is shown once, in the closing section.
- **Project showcase, not a slide presentation:** no slides, title cards or end cards, and no student ID. The video shows only the live website from start to finish (intro over the landing page, close over the phone view and Bangla switch).
- **Screens:** re-recorded with the `scripts/showcase` recorder. The website has changed since the 3 Dec videos (SMS password reset, DistrictPicker), and the old 2:34 short video leaves out several features. Each section's screens are matched to the length of the user's voice clip.

## Built (2026-12-16, take 2)

- **File:** `docs/showcase/FreshNest-defense-video.mp4`, 2:54, 1080p, voice at −16 LUFS.
- **Voice:** the user's second recording (2:27, WhatsApp audio, kept in `scripts/showcase/assets/defense-voice.mp3`; take 1 is in `defense-voice-take1.mp3`; git ignores both). `scripts/showcase/defense-cuts.json` cuts it into one clip per sentence, with cut points from a speech-to-text pass. The voice was shorter than 3 minutes, so the user asked for about 2:55, using the extra time for realistic role switching.
- **Look:** a screen recording of Windows 11. Each person has their own maximised Chrome window (and Chrome profile picture), and a Windows 11 taskbar sits at the bottom. To switch roles, the pointer clicks Chrome in the taskbar and picks that window from the previews titled "FreshNest - Farmer/Dealer/Transporter/Admin - Google Chrome". The user chose separate windows over tabs (2026-12-16), because one Chrome window cannot be logged in as four people. The opening pages play in the Farmer window while signed out. Then the browser's Back button leads to the login page, and the farmer logs in on camera. During switches, the gaps are filled with the recording's own room sound. The phone view uses Chrome's device toolbar. There are no captions, title cards or slides.
- **Remake:** `cd scripts/showcase && node defense.mjs && node defense-build.mjs` (about 7 minutes; the website build for :4100 must be current). A new recording needs new cut points in `defense-cuts.json`.

## Script v1 (approved; recorded as written)

390 words, about 2:52 at the user's pace.

1. **Intro:** Assalamu alaikum. I am Riyan Khalashi, and this is FreshNest: an online marketplace where farmers, dealers and transporters in Bangladesh trade directly, and everything updates live.
2. **Accounts:** At sign-up, users pick a role. Dealers and transporters upload documents for the admin to check before they can trade. A forgotten password is reset with an SMS code.
3. **Farmer:** Karim, a farmer, creates a listing. He picks a product, and FreshNest already knows how long it stays fresh and which vehicle it needs. He can sell by kilo, mon or ton, and for fast-spoiling crops the system suggests nearby districts. Then he chooses open bidding, or his own price.
4. **Dealer:** Hasan, a verified dealer, filters the market by district and sees only listings open to his area. Bids are anonymous and update live, and when time runs out the highest bid wins automatically. On an own-price listing, he offers a quantity and price instead, and the farmer can accept, reject or counter once.
5. **Transport:** Now the deal needs transport. Transporters see only trips their vehicles can carry, and send offers with season tags: Cost-saving in winter, or a weather warning in summer and the monsoon. The dealer pays, so he compares rating and price, and can counter once. When he accepts, the trip is booked. The farmer gets a pickup code by SMS, the driver enters it at the farm, and a delivery code completes the deal at the shop. Then everyone rates each other.
6. **Breakdown:** If a vehicle breaks down, the driver reports it with a photo. After the admin approves, the farmer starts an emergency sale with a lower price and a short bidding time, and nearby dealers hear first. So the load is sold, not wasted.
7. **Rules:** Once transport is booked, a dealer can only request a cancellation, and the admin decides. Users can also report problems with a fixed reason, and the deal is attached automatically.
8. **Admin:** The admin dashboard shows urgent work, platform numbers and automatic alerts. The admin approves accounts, handles reports and cancellations, and gives warnings that stay on a user's record. The Business page shows how FreshNest earns: market reports and sponsored offers.
9. **Close:** FreshNest works on phones, and one click switches the whole site to Bangla. It is built with Next.js, Express, PostgreSQL and Socket.io, tested with Vitest, Postman and Selenium, and live at freshnest-bd dot vercel dot app. Thank you.
