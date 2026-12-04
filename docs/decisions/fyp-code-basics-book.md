# Code basics book (read before the code guide)

**Agreed 2026-12-04.** The user read the code guide (`docs/defense-guide/FreshNest-Code-Guide.pdf`) and found that it assumes programming knowledge they do not have yet. They asked for a first book that teaches the code basics, so the guide becomes readable afterwards.

## What was agreed and built

- **Language: both, side by side.** Each idea in simple English first, then a short Bangla explanation in an orange `> [!BN]` box under it. Code words stay in English, as they appear in the code.
- **File:** `docs/defense-guide/FreshNest-Code-Basics.pdf` ("Learn the code basics first"), 129 pages, 9 parts, 35 chapters (100 pages in the first version).
- **Source:** `docs/defense-guide/basics/01-start.md … 09-together.md`, built with the same script as the guide: `node docs/defense-guide/build.mjs basics`. Real code examples use `@code` with a first-line check, so a code change that moves an example stops the build.
- **Parts:** before the code (client/server, URLs, files, terminal, npm, `.env`); HTML and CSS; JavaScript; TypeScript; how the web talks (HTTP, status codes, bcrypt, cookies, JWT, Socket.IO); the server (Node.js, Express, middleware, zod); the database (tables, keys, SQL, Prisma, migrations, transactions and locks); the website (DOM, React, props, state, hooks, Next.js App Router); putting it together (one click from the button to the database and back, reading unknown code and errors, tests, git and deployment, a reading map into the guide, an English–Bangla word list).
- **Pattern per idea:** English → Bangla box → small practice example → the same idea in real FreshNest code → Try it / Words to remember / Common mistake boxes → check-yourself questions.
- **Links:** the guide's chapter 1 has a tip pointing to the basics book; `docs/defense-guide/README.md` describes both books.

## Update 2026-12-04: easier, story-based

The user asked for an even more beginner-friendly book, using techniques such as stories. Added to every chapter:

- **One running story** with the demo accounts: Karim Uddin (farmer) sells 30 mon of potatoes; Hasan Ali and Rubel Hossain bid; Rafiq Islam carries them; Nusrat Jahan is the admin. Each chapter opens with a story scene (English, then Bangla) and asks what the code did.
- **"In one line"** summary at the start of each chapter.
- **Everyday comparisons** ("Think of it like this"), English + Bangla: restaurant (client/server), khichuri recipe (program), labelled jars (variables), rice mill (function), lift floors G/0 (array index), sorting sacks (filter/map/reduce), tailor's receipt (Promise), circus net (try/catch), mango juice (hash), visitor pass (cookie), sealed train ticket (JWT), airport checkpoints (middleware), rice godown checker (zod), khata books and roll numbers (tables, keys), bKash and the haat's single scale (transaction, lock), scoreboard (React), tailor's order slip (props), whiteboard (state), "phone me when you reach home" (useEffect), building floors (Next.js folders).
- **Picture flows**, **step-by-step tables** (variables, loops, reduce, a function call, state on a click, Hasan and Rubel bidding in the same second with the lock), **Guess first** questions, **memory tricks** (2 = OK, 4 = your mistake, 5 = the server's mistake), and **Say it to a friend** summaries (English + Bangla) before each check-yourself.
- A **How to study** section: one chapter a day, cover the answers, type the examples, explain aloud, review after a few days.

## Builder changes (both books)

- `build.mjs` takes a book name (`guide` default, `basics`); new boxes `[!BN]`, `[!WORDS]`, `[!MISTAKE]` (styles in `guide.css`).
- ` ```text ` blocks are printed without syntax colours (ASCII drawings).
- Teaching boxes `[!STORY]`, `[!LIKE]`, `[!SHORT]`, `[!GUESS]`, `[!FRIEND]`, `[!TRICK]`; `@flow a -> b -> c` draws steps joined by arrows; a paragraph that is mostly Bangla gets the Bangla font automatically.
- Inline code is set aside before bold and italic are applied, so bold text may contain inline code, and double-backtick code spans (code that itself contains a backtick) work. This also fixed 4 places in the guide where bold text showed literal asterisks.

## Not in the report

The book is a study aid for the user, like the guide; nothing was added to the project report.
