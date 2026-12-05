---
name: fyp-sms-password-reset
description: Forgot-password code by SMS through BulkSMSBD, plus SMS for the pickup and delivery codes of a deal; BUILT 2026-12-05 (sending is off until SMS_MODE=live)
metadata:
  type: project
---

On 2026-11-26 the user said they will soon implement password reset through BulkSMSBD, and asked for it to be in the project report already.

- **What:** a user who forgot the password gets a one-time code by SMS on their registered phone, through the BulkSMSBD gateway (https://bulksmsbd.net), and sets a new password. SMS is used only for this; all other notifications stay in-app.
- **BulkSMSBD needs:** an account, an API key and an approved sender ID. Its API may need IP whitelisting turned off, since the Render server has no fixed IP (to check when building). Each SMS costs money.
- **Status:** not built. The details (code length, expiry, number of tries, resend limit) are still to agree with the user when they say to build. Keep the API key in `.env` / `.env.deploy`, never in the code.
- **After building it:** add the reset-code table to the schema, then run `node make-diagrams.mjs --force er-diagram && npm run diagrams` in `docs/report`, add the table to Table 2.8 and check FR03 and Figure 2.8 (sequence diagram) against the real flow.
- **In the report:** Chapter 1 already describes it (scope, feasibility, block diagram, Table 1.2, constraints, dependencies, reference [16]) and Chapter 2 has FR03, the use case "Reset password by SMS" and sequence diagram Figure 2.8, and so do the block and deployment diagram plans. It must be built before the report is submitted (30 Nov 2026).
- **Report places to fill after building (2026-11-27).** The user had all the yellow SMS placeholders removed and will come back to this in a few days. Add:
  - **Chapter 3:** "Password reset by SMS" in 3.2.1 (important features); one or two rows in Table 3.2 for the right code, a wrong or expired code, and too many tries; new counts in Table 3.3 and 3.4.1, and the "61 tests" in 3.3.2, 3.5 and the abstract, if new automated tests are added.
  - **Chapter 4:** the BulkSMSBD variables (API key, sender ID) as a row in Table 4.2 (service: Render), and, if needed, a line in 4.3.2 Deployment Steps.
  - **Chapter 5:** a "Forgot password" step in 5.2.1 (after step 5); a screenshot after Figure 5.3, captioned "Figure 5.4: Password reset page" with a one-sentence description, then renumber Figures 5.4–5.27 to 5.5–5.28. Take it by adding a "password-reset" entry to `docs/report/screenshots.mjs` and running `npm run screenshots password-reset`.

See [[fyp-report-writing]] and [[fyp-build-progress]].


## Built 2026-12-05

The user gave the approved sender ID, said "build", and asked that SMS also be used for the **pickup and delivery confirmation**.

**Forgot password (agreed rules):** a 6-digit code, valid 5 minutes, at most 5 wrong tries per code, a new code after 60 seconds, at most 3 codes per hour per number. After a correct code the new password is saved, the user gets a "Password changed" notification and is signed in.
- Server: `POST /api/auth/forgot` (phone → code by SMS; the same answer whether or not the number is registered; banned accounts get no SMS; 429 with `waitSeconds` when too soon; 502 if the gateway refuses, and that code is deleted) and `POST /api/auth/reset` (phone + code + new password; only the newest code counts; it is used once, safely, even if sent twice at the same moment). Code in `backend/src/routes/auth.ts`.
- Database: table `PasswordReset` (userId, codeHash = sha256 of user id + code + JWT_SECRET, expiresAt, attempts, usedAt, createdAt), migration `20261205120000_password_reset`. Database now has 22 tables, 14 migrations.
- Website: `/forgot-password` (two steps: phone, then code + new password with a resend countdown) and a "Forgot password?" link under the password box on `/login`. Bangla texts added to `frontend/src/lib/i18n/bn.ts`.

**Deal codes by SMS** (`backend/src/services/dealSms.ts`), in the background so an SMS problem never stops the deal; codes stay in the apps too:
- transport booked → the pickup code to whoever loads (the farmer, or the first driver in an emergency hand-over);
- pickup code entered → the delivery code to the dealer;
- delivery code entered → "delivered, deal complete" to the farmer;
- emergency sale continuing in the same vehicle → the delivery code to the new dealer.
Short plain-English texts (one SMS each, about 3 SMS per deal). Not sent: SMS for other notifications (they stay in the bell).

**Sending** (`backend/src/services/sms.ts`): one `sendSms` for everything, POST to `https://bulksmsbd.net/api/smsapi` (`api_key`, `senderid`, `number` as 8801…, `message`, `type=text`); success is `response_code` 202, other codes are logged with their meaning. The BulkSMSBD docs are behind the account login, so this is their usual format; the first real SMS will confirm it (`BULKSMS_URL` can change the address).
- **Safety switch:** real SMS only when `SMS_MODE=live` (and key + sender ID are set, and never under Vitest). Otherwise the SMS is written to the server log and kept in `outbox` (tests read codes from it). Reason: the demo accounts have made-up numbers that may belong to real people. `SMS_ALLOW=01…,01…` limits live SMS to a few numbers for a first try. `backend/.env` has `SMS_MODE=log` for now; `backend/.env.example` documents all SMS settings.
- **Not done yet (needs the user):** a first live SMS to the user's own phone; adding `BULKSMS_API_KEY`, `BULKSMS_SENDER_ID`, `SMS_MODE` on Render and deploying; checking whether BulkSMSBD needs IP whitelisting off (Render has no fixed IP).

**Tests:** `backend/test/phase6.test.ts` (5 tests: unknown number, code + 60 s wait, wrong code / reset / signed in / used once, 5 wrong tries and expiry, 3 an hour) and SMS checks in the phase-3 transport tests. `npm test` = 87 tests (20 unit + 67 API), 386 checks, all pass. Also tried in the browser with a temporary account (removed afterwards).

**Book:** `docs/defense-guide` updated (new sections "Forgot password: a code by SMS", "Sending an SMS: sms.ts", "The codes also go by SMS"; limits, security, Q&A and quick reference no longer say SMS is unbuilt).

**Report:** not updated yet; the places to fill are listed above ("Report places to fill after building").

**Render (2026-12-05):** `BULKSMS_API_KEY`, `BULKSMS_SENDER_ID` and `SMS_MODE=log` added to the Render API service (env-var API, one key at a time). Then (same day) set `SMS_MODE=live` + `SMS_ALLOW=<the user's own number>` and redeployed: real SMS go only to the user's phone; every other number is only logged. Widen `SMS_ALLOW` (or empty it) only when the user says so. BulkSMSBD IP whitelisting must be off (Render has no fixed IP).

**First live SMS (2026-12-05):** the first try failed with `1032 IP not whitelisted`; after the user turned IP whitelisting off in BulkSMSBD, the reset code was accepted (202). The API format used in `sms.ts` is confirmed; the user received the code, shown from sender 8809617645677.
