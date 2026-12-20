# Research Process

A research workspace with a web app and native companions, sharing one environment file.

## Structure

```
app/          Next.js web app (UI + REST API)
lib/          Server helpers (auth, Cloudflare D1, laundry research data access)
migrations/   D1 SQL migrations (users + research catalog + laundry research schema)
desktop/      Go + Fyne desktop app
mobile/       Flutter mobile app (phone + tablet)
wrangler.jsonc  Cloudflare Workers + D1 config
.env          Shared environment (local, not committed)
.env.example  Committed template for the shared environment
```

## Shared environment

All apps read the same values from the root `.env`:

| Variable | Example | Used by |
| --- | --- | --- |
| `APP_NAME` | `Research Process` | All apps |
| `APP_ENV` | `development` | All apps |
| `API_BASE_URL` | `http://localhost:3000` | All apps |
| `API_PORT` | `3000` | Desktop, mobile |
| `NEXT_PUBLIC_APP_NAME` | `Research Process` | Web (browser) |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:3000` | Web (browser) |

Create your local copy once:

```bash
cp .env.example .env        # macOS/Linux
copy .env.example .env      # Windows
```

How each app consumes it:

- **Web:** Next.js loads `.env` from the repository root automatically. Only `NEXT_PUBLIC_*` values reach the browser.
- **Desktop:** the Go app walks up from its working directory to find `.env`; real process environment variables win.
- **Mobile:** Flutter compiles the root `.env` at build time via `--dart-define-from-file=../.env`. Without the flag, built-in defaults apply. On the Android emulator, `localhost` is the emulator itself, so use `http://10.0.2.2:3000` for `API_BASE_URL`.

Never commit `.env`; commit shared defaults to `.env.example`.

## Authentication

All three apps use the same account API:

- `POST /api/auth/register` with `{ "username", "password" }` → `201 { "user": { "id", "username" } }`
- `POST /api/auth/login` with `{ "username", "password" }` → `200 { "user": { "id", "username" } }`, or `401 { "error": "Invalid username or password." }`

Usernames are 3–32 characters (`a-z`, `0-9`, `_`, `.`, `-`), case-insensitive, and unique. Passwords are 8–128 characters and stored as salted PBKDF2-HMAC-SHA256 hashes (`pbkdf2_sha256$iterations$salt$hash`).

Web pages live at `/login` and `/register` (also linked from `/`); the desktop and mobile apps open the same auth flow before showing the workspace.

## Dashboard and research workspace

The web app now opens on a modern dark dashboard at `/` showing:

- Research capability cards from `research_types` (Business Process Discovery is available; other research types are planned).
- Research portfolio stats, active research progress, and a link into each research workspace.
- A usage guide for how the research process runs.

The first research workspace is a Business Process Discovery study for **Local Laundry Company in Centurion** at `/research/local-laundry-company-centurion`. It is based on the ASG STUDIOS laundry template and covers the plan and phases, systems and technology questions, AS-IS workflow stages, process observations, departments, information flows, problems and feasibility, future workflow and solutions, advertising angles/story, report conclusions, and the 14-item checklist.

Research APIs:

- `GET /api/dashboard` → research types, research cards, and portfolio stats.
- `GET /api/researches/[slug]` → full research workspace payload plus computed stats.
- `PUT /api/researches/[slug]` → validates and saves the full research payload, replacing the research's laundry sections and checklist in one D1 batch.

Note: authentication currently issues no session or token, so the dashboard and research APIs are not access-controlled yet.

## Database (Cloudflare D1)

The web app runs on Cloudflare Workers via OpenNext and reads the D1 binding `DB` from `wrangler.jsonc`. Schema lives in `migrations/`:

- `0001_users.sql` — `users`
- `0002_initial_schema.sql` — `researches` plus `research_sources`, `research_notes`, `research_tasks`, `research_findings`
- `0003_research_catalog_and_laundry.sql` — `research_types` catalog, research metadata columns, and 20 laundry research tables (details, phases, interviews, business profile, systems, questions, notes, workflow stages, observations, departments, information flows, problems, impact measures, future workflow, solution assessment, advertising angles/story, checklist, conclusions), seeded with the Centurion laundry study

First-time setup:

```bash
npx wrangler login
npx wrangler d1 create asg-research   # copy the printed database_id into wrangler.jsonc
```

`wrangler.jsonc` ships with `database_id: "00000000-0000-0000-0000-000000000000"` as a placeholder until you create the database.

Apply migrations locally (used by `npm run dev` and `npm run preview:cf`):

```bash
npx wrangler d1 migrations apply asg-research --local
```

Apply migrations to the remote database:

```bash
npx wrangler d1 migrations apply asg-research --remote
```

## Quick start

Web:

```bash
npm install
npx wrangler d1 migrations apply asg-research --local   # once
npm run dev          # http://localhost:3000
```

Desktop (Go 1.22+ and a C compiler required):

```bash
cd desktop
go mod tidy
go run .
```

Mobile (Flutter 3.32+):

```bash
cd mobile
flutter create --platforms=android,ios,web .
flutter pub get
flutter run --dart-define-from-file=../.env
```

See `desktop/README.md` and `mobile/README.md` for platform-specific details, tests, and packaging.

## CI/CD

`.github/workflows/ci-cd.yml` is scaffolded but disabled for now: the `pull_request`/`push` triggers are commented out and every job is gated on the repository variable `PIPELINE_ENABLED == 'true'`.

Once enabled it will:

- **CI (PRs and pushes):** web lint/test/build + `npm audit`, CodeQL and dependency review, desktop `go vet`/tests/build + `govulncheck`, mobile `flutter analyze`/tests.
- **SemVer:** on push to `main`, bump `package.json` and `mobile/pubspec.yaml` from Conventional Commits (`feat:` minor, `!:`/`BREAKING CHANGE:` major, otherwise patch), commit, and tag `vX.Y.Z`.
- **Deploy web:** build with OpenNext and deploy to Cloudflare Workers (`wrangler.jsonc`, `open-next.config.ts`).
- **Release apps:** attach desktop builds (Linux/Windows/macOS) and mobile builds (Android APK/AAB, unsigned iOS app) to the GitHub Release.

To activate:

1. Uncomment the `push`/`pull_request` triggers in the workflow (also uncomment `workflow_dispatch` if you want manual runs to work).
2. Create the repository variable `PIPELINE_ENABLED` set to `true`.
3. Add secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; add mobile signing secrets if you need signed store builds.
4. Allow Actions to push to `main` (or provide a PAT), or disable the branch protection restriction for the bot.

Local helpers:

```bash
npm run preview:cf   # build + preview the Cloudflare worker locally
npm run deploy:cf    # build + deploy to Cloudflare (needs Wrangler auth)
```
