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
src/app/(public)/[locale]/  public pages, URLs stay /fr and /en
src/app/(admin)/admin/      French back office at /admin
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

## Donations (Stripe, Phase 4)

The donate flow uses **Stripe Checkout** (hosted payment page — card data
never touches this app). A donation is recorded **only** when Stripe's
webhook confirms the payment (`src/app/api/webhooks/stripe/route.ts`);
handlers are idempotent. Monthly gifts are Stripe subscriptions; renewals
are recorded from `invoice.paid` (`billing_reason = subscription_cycle`).

Local development with real test-mode payments:

```bash
# 1. Fill in .env.local: STRIPE_SECRET_KEY (test key) + NEXT_PUBLIC_BASE_URL
# 2. Forward webhooks to the app:
stripe listen --forward-to localhost:3000/api/webhooks/stripe
# 3. Copy the printed whsec_... into STRIPE_WEBHOOK_SECRET
# 4. Donate with the test card 4242 4242 4242 4242, any future date/CVC
```

Production: create the webhook endpoint in the Stripe dashboard
(Développeurs → Webhooks) pointing to
`https://<domain>/api/webhooks/stripe` with the events
`checkout.session.completed`, `checkout.session.async_payment_succeeded`,
`invoice.paid` and `customer.subscription.deleted`, then set
`STRIPE_WEBHOOK_SECRET`.

## Donations (PayPal and bank transfer, Phase 5)

PayPal uses the REST API (no browser SDK). One-off gifts are Orders v2;
monthly gifts create a billing plan and a subscription, then redirect to
PayPal's approval page. The return route (`/api/paypal/return`) captures a
one-off order. The donation is recorded only by the verified webhook
(`src/app/api/webhooks/paypal/route.ts`), from `PAYMENT.CAPTURE.COMPLETED`
or `PAYMENT.SALE.COMPLETED`. Register that URL in the PayPal app with those
two events and set `PAYPAL_WEBHOOK_ID`.

Bank transfers show the association's account details from the Settings
document. Until those details exist, the page says so and offers no form.
When they exist, the donor can register a **pending** pledge and receives a
`MOEY-…` reference to put on the transfer. It becomes `paid` only after a
person confirms the money arrived in the admin (Dons → Marquer comme reçu).
No receipt is sent for a pledge.

## Admin (Phase 6)

`/admin` is a French back office, not part of the public locale URLs.
Sign-in is an Auth.js magic link (`next-auth` v5, Resend). Only addresses
in the `Admin` collection can receive a link. `ADMIN_SEED_EMAILS` is inserted
as owners on the first sign-in attempt.

Set `AUTH_SECRET` and `MONGODB_URI`. With `RESEND_API_KEY` and `EMAIL_FROM`,
the link is emailed. Without them, the link is printed in the server log
(development only — do not run production that way).

Editors can update elephants, campaigns, news, contact details and bank
details, and confirm a pending bank transfer. Owners can also add editors.
Public pages refresh from those edits (`revalidateTag`).

## SEO, privacy and security (Phase 7)

`/sitemap.xml` and `/robots.txt` cover the public pages in both languages.
`/admin`, `/api` and the thank-you page are not indexed. Each public page
sets a canonical URL and `hreflang` for `fr` and `en`. The share image is
generated (`opengraph-image`). Organisation structured data uses only the
published facts (name, 2013, Lena Quénard, Sauraha).

`/privacy`, `/cookies` and `/legal` describe what the software stores and
are marked `TODO(client)` until a lawyer reviews them (nLPD and GDPR).

A cookie banner gates a first-party `utm` cookie and any analytics script
from `NEXT_PUBLIC_ANALYTICS_SRC`. Donate clicks, checkout starts and
confirmed donations are stored as events (no IP, no email) when MongoDB is
configured. Forms and checkout creation are rate-limited per IP, and the
donate, bank and newsletter forms use the same honeypot as enquiries.
Stored articles are plain text (tags stripped). Security headers, including
a Content-Security-Policy, are set in `next.config.ts`.

## Backups and restore

Before a migration, dump the database:

```bash
mongodump --uri "$MONGODB_URI" --archive=moey.archive.gz --gzip
```

Restore into a database you have already checked is the one you mean
(`--drop` replaces matching collections):

```bash
mongorestore --uri "$MONGODB_URI" --archive=moey.archive.gz --gzip --drop
```

On Atlas, prefer a snapshot or point-in-time restore when the cluster
provides it, and confirm donations and admin accounts on the restored
database before the site uses it.

Receipts are emailed from the webhook via **Resend** (`RESEND_API_KEY` +
`EMAIL_FROM`); without them the payment is still recorded and a warning is
logged instead. The receipt wording — and any tax-deductibility statement —
is TODO(client) and deliberately absent until supplied.

## Deployment, redirects, launch

`docs/LAUNCH.md` is the cutover checklist. WordPress.com stays online until
recurring donations and newsletter subscribers have been exported.
`docs/REDIRECTS.md` is the map from the current site (crawled 15 December
2026). Old posts are imported only from a WordPress export:

```bash
node scripts/import-wordpress.mjs export.xml
node scripts/import-wordpress.mjs export.xml --apply
```

Database dump and restore commands are in Backups and restore above.
