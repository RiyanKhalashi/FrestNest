# FreshNest code guide (defense preparation)

`FreshNest-Code-Guide.pdf` explains how every part of FreshNest works, with the real code, screenshots, journeys, security, testing, hosting and about 80 defense questions with answers. It is written for someone who is new to web development.

`FreshNest-Code-Basics.pdf` ("Learn the code basics first") is the book to read **before** the guide: HTML, CSS, JavaScript, TypeScript, HTTP and login, Node.js and Express, databases and Prisma, React and Next.js, from zero, in simple English with a Bangla explanation under each idea, using small examples and then the real FreshNest code. Its last chapters follow one click through the whole system, give a reading map into the guide, and an English–Bangla word list.

## Files

| File or folder | What it is |
|---|---|
| `content/01-…08-*.md` | the text of the guide, one file per part (the Markdown rules are at the top of `build.mjs`) |
| `basics/01-…09-*.md` | the text of the basics book, one file per part (`> [!BN]` boxes hold the Bangla explanations) |
| `build.mjs` | builds the PDF with Google Chrome; code examples are read from the real source files at build time |
| `guide.css` | the look of the PDF |
| `shots.mjs` | takes the screenshots in `screenshots/` from the app running on this computer |
| `activity.mjs` | adds a little live activity (a bid, an announcement, an accepted offer, a new dealer) before the screenshots |
| `screenshots/` | the 35 screenshots used in the guide |
| `.build/` | the HTML made on the way (can be deleted) |

Playwright and pdf.js come from `docs/report/node_modules` (run `npm install` in `docs/report` once). Google Chrome must be installed.

## Rebuild only the PDF

After changing text in `content/`, or after the code changed:

```
node docs/defense-guide/build.mjs          # the code guide
node docs/defense-guide/build.mjs basics   # the basics book (code examples are checked the same way)
```

If a code file changed so that an example no longer starts on the expected line, the build stops and names the example. Fix the line numbers in the `@code` line and build again.

## Take new screenshots

Use a **separate database**, never the main `freshnest` one (Windows, Git Bash):

```
# 1. create the database (PostgreSQL superuser postgres/postgres)
"/c/Program Files/PostgreSQL/18/bin/psql.exe" -U postgres -h localhost -c "CREATE DATABASE freshnest_guide OWNER freshnest"

# 2. fill it with the demo data (in backend/)
export DATABASE_URL=postgresql://freshnest:freshnest@localhost:5432/freshnest_guide
npx prisma migrate deploy && npm run seed && npm run demo

# 3. start the API on it (backend/, same DATABASE_URL) and the website (frontend/), in two terminals
npx tsx src/index.ts
npx next dev

# 4. add the activity, take the screenshots, build
node docs/defense-guide/activity.mjs
node docs/defense-guide/shots.mjs          # or: node docs/defense-guide/shots.mjs farmer-home
node docs/defense-guide/build.mjs

# 5. clean up: stop both servers, then
"/c/Program Files/PostgreSQL/18/bin/psql.exe" -U postgres -h localhost -c "DROP DATABASE IF EXISTS freshnest_guide WITH (FORCE)"
```

`activity.mjs` registers a sample dealer and uploads two sample documents; with local storage they are saved in `backend/uploads/ids/`. Delete those two new files afterwards.
