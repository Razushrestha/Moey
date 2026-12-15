# Association Moey — website

Donation website for Association Moey, a Swiss non-profit helping captive
elephants in Asia (sanctuary in Sauraha, Nepal). French + English.

## Stack

- **Next.js 16** (App Router, React Server Components, Turbopack) + **TypeScript** (strict)
- **MongoDB Atlas** with **Mongoose 9**
- **Tailwind CSS 4** (CSS-first config; design tokens in `src/app/[locale]/globals.css`)
- **Stripe** (Checkout, Billing, portal) and **PayPal** — phases 4–5
- **next-intl 4** — `/fr` and `/en`, French is the default locale
- **Auth.js** (`next-auth` v5) email magic link, admin allowlist — phase 6
- **Zod 4** — all input + environment validation
- **Resend** + React Email — receipts and notifications
- **Cloudinary** — images
- **Vitest** (unit) + **Playwright** (e2e)

## Prerequisites

- Node.js 22 LTS or newer
- A MongoDB Atlas cluster (free tier is enough to start)

## Setup

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000 — you are redirected to `/fr` or `/en`.

`.env.example` documents **every** variable; validation is grouped per
integration in `src/lib/env.ts`, so the app builds and unit tests run with
no secrets, and each feature fails fast with a clear message only when its
own variables are missing.

## Scripts

| Command           | What it does                              |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Dev server (Turbopack)                    |
| `npm run build`   | Production build                          |
| `npm start`       | Serve the production build                |
| `npm run lint`    | ESLint (flat config, eslint-config-next)  |
| `npm run typecheck` | `tsc --noEmit`                          |
| `npm test`        | Unit tests (Vitest)                       |
| `npm run test:e2e`| Playwright (starts the dev server itself) |

First e2e run needs browsers once: `npx playwright install chromium`.

## Project structure

```
messages/            fr.json + en.json (all interface text — no hardcoded UI strings)
src/app/[locale]/    all public pages, locale-prefixed
src/i18n/            routing, request config, navigation (next-intl)
src/lib/db/          Mongoose connection + models (spec §7)
src/lib/env.ts       grouped lazy env validation (Zod)
src/lib/money.ts     integer minor-units money helpers
src/proxy.ts         locale negotiation (Next.js 16 "proxy", ex-middleware)
tests/unit/          Vitest unit tests
e2e/                 Playwright specs (desktop + mobile projects)
docs/CONTENT-TODO.md client placeholders that must not be invented
```

## Conventions

- **Money** is always integer minor units + ISO currency code (`src/lib/money.ts`).
- **All visitor-facing content** is `{ fr, en }` in the database; all UI text
  lives in `messages/`.
- A donation becomes `paid` **only** from a verified webhook; handlers are
  idempotent (unique `provider + eventId` / `provider + providerRef`).
- Missing client content is a marked `TODO(client)` listed in
  `docs/CONTENT-TODO.md` — never invent facts.

## Deployment & backups

Full deployment guide, launch checklist, redirects and the backup/restore
procedure are written in Phase 8 (`docs/LAUNCH.md`, `docs/REDIRECTS.md`).
