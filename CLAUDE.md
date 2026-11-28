# FreshNest — university final year project

Agricultural marketplace website connecting Farmer, Dealer, Transport Provider and Admin (Bangladesh).

- All agreed design decisions: `docs/decisions/` (one file per topic; start with `fyp-project-overview.md` and `fyp-prototype-plan.md`).
- Clickable prototype: `docs/prototype/` — `farmer.html` done, `dealer.html` built, `transporter.html` built (own `css/transporter.css`), `admin.html` built (awaiting review, own `css/admin.css`); shared styles in `css/base.css`.
- Real app (building since 2026-11-17): `backend/` (Express + Prisma) and `frontend/` (Next.js); see `README.md` and `docs/decisions/fyp-build-progress.md`. Run with `npm run dev` (`scripts/dev.mjs`, works on Mac and Windows).
- Machine: since 2026-11-29 work is on Windows 11 (`C:\Users\User\freshnest`; Mac is in repair). Node 22 is on PATH normally. PostgreSQL 18 runs as Windows service `postgresql-x64-18` on port 5432 (superuser postgres/postgres; app db/user/password freshnest/freshnest/freshnest; psql at `C:\Program Files\PostgreSQL\18\bin\psql.exe`). `scripts/db.sh` (embedded Postgres) is Mac-only. After a fresh clone run `npx prisma generate` in `backend/` and `npx next typegen` in `frontend/` before tests/typecheck.
- Project report (started 2026-11-26): Markdown chapters in `docs/report/chapters/`, built to Word with `npm run build` in `docs/report/`; status in `docs/decisions/fyp-report-writing.md`.
- Way of working: the user shares ideas in small steps; suggest improvements, agree each part, then record it in `docs/decisions/` and memory. Do not build until the user says to build.
- The user may write in Bangla/Banglish; reply in English.
- Save tokens: keep replies focused; read only the parts of files you need.
