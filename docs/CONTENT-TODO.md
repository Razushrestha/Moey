# Content TODO(client) — tracker

Everything below needs client input or approval. Nothing may be invented
(spec §0). Each item lists where the placeholder lives.

_Status: Phase 2 built the layout + homepage, Phase 3 built the Elephants /
Campaigns / News / About / Impact / Visit / Volunteer / Contact pages with
placeholders from this list — search the code for `TODO(client)` to find
every placeholder._

## Brand & design
- [ ] **Logo file** — needed to sample the exact brand blue. Provisional
  token: `--color-brand-*` in `src/app/[locale]/globals.css` (currently a
  generic blue scale).
- [ ] **Typefaces** — currently Inter (body) + Source Serif 4 (headings),
  both with latin-ext for French accents. Confirm or replace.

## Facts & stories
- [ ] **Lucky Kali's age** — public sources disagree; confirm what to publish
  (elephant detail page).
- [ ] **Lucky Kali's full story & current needs** — elephant detail page
  shows "à confirmer" / "to be confirmed" until provided.
- [ ] **Moey's story** — the About page only states the founding fact; the
  full story of Moey needs client copy (`messages/*` → `AboutPage.blocks.moey`).
- [ ] **Governance & transparency** — committee/board list, statutes, annual
  reports for the About page.
- [ ] **Impact figures** — number of elephants helped, annual-report figures,
  donation breakdown for the Impact page (currently an honest note).
- [ ] **Night-shelter campaign goal** — progress bars show "to be confirmed"
  everywhere until the goal amount is provided.
- [ ] **Day timeline order & details** — confirm the moments of the sanctuary
  day used on the homepage (spec §2).
- [ ] **Homepage headline** — EN draft approved? ("Lucky and Begam are off
  their chains. Help keep them that way.") FR translation to confirm
  (`messages/fr.json` → `HomePage.title`).

## Trust & finance
- [ ] **World Animal Protection listing** — exact wording + permission to
  show the logo.
- [ ] **King Baudouin Foundation support** — exact wording + logo permission.
- [ ] **"Where your money goes" figures** — client-supplied numbers only.
- [ ] **Donation amounts CHF & EUR** (monthly + once) and **all impact lines**
  — spec §6 defines USD only (monthly 15/30/60, once 33/100/500); the same
  numbers are used provisionally for CHF/EUR in `src/lib/donations/config.ts`.
  Once confirmed, edit them in admin settings (Phase 6) or that file.
- [ ] **"Feed for a day" = 33** — approve the 1,000/month ÷ ~30 derivation.
- [ ] **Major gifts list** — confirm the 8 USD amounts from the current
  donate page (spec §6, `MAJOR_GIFT_DEFAULTS` in `src/lib/donations/config.ts`).
- [ ] **Tax receipt & deductibility text** — do NOT publish any tax claim
  until confirmed in writing. The receipt email (`src/lib/email/receipt.ts`)
  currently confirms the payment only.
- [ ] **Receipt email wording** — approve the FR/EN text in
  `messages/*` → `ReceiptEmail`, and the verified sender (`EMAIL_FROM`).
- [ ] **FX / CHF base amounts** — non-CHF donations store no CHF conversion
  yet (`Donation.baseAmountMinor` is empty for them). Once the live Stripe
  account exists, confirm its settlement currency is CHF and implement
  balance-transaction-based conversion (see `src/lib/donations/webhook.ts`).
- [ ] **Bank transfer details** — account holder, IBAN, BIC, bank name,
  reference note (FR/EN). Until the Settings document has an IBAN, `/donate`
  shows an honest placeholder and no pledge form.

## Contact & legal
- [ ] **Contact details** — email, WhatsApp number, postal address (FR/EN).
  Until provided, /contact, /visit and /volunteer show honest placeholders
  and no WhatsApp button (`Settings` document / seed contact).
- [ ] **Visit practical info** — opening times, prices, visitor rules (e.g.
  no riding / no direct contact), how to get to Sauraha (Visit page).
- [ ] **Volunteer conditions** — duration, tasks, accommodation, costs
  (Volunteer page).
- [ ] **Privacy / Cookies / Legal pages** — content + Swiss data-protection
  (nLPD) and GDPR legal review.
- [ ] **Newsletter mechanism** — where do sign-ups go (provider, list)?
  Existing WordPress.com subscribers must be migrated first (spec §12).
- [ ] **Sponsors/partners list** — if any organisations may be named or shown
  beyond WAP / King Baudouin Foundation, supply names + permissions.

## Assets
- [ ] **Elephant photos & videos** — the association's own photos with
  permission (no stock). Hero photo of Lucky + Begam needed for Phase 2.
  Detail pages can show one video each (`Elephant.videoUrl`) — loads only on
  click (spec §10); provide the URLs.
- [ ] **Sanctuary/day-timeline photos** — morning meal, foot care, earth
  bath/forest walk, night shelter.
- [ ] **Photo list for new pages** — campaign covers, About (Moey / founding
  team), Visit (sanctuary for visitors), Volunteer, News article covers.

## Migration (Phase 8)
Redirects from the 15 December 2026 sitemap are in `src/lib/redirects.ts`
and `docs/REDIRECTS.md`. The launch order is `docs/LAUNCH.md`.
- [ ] **Existing recurring donations on WordPress.com** — inventory + move
  plan before cancelling anything (spec §12). The site cannot see these.
- [ ] **Email subscriber list export** from WordPress.com.
- [ ] **WordPress WXR export** — run `scripts/import-wordpress.mjs` so news
  posts exist before the old site is removed. Image files stay on
  WordPress until they are uploaded to Cloudinary.
- [ ] **Redirect targets without a matching page** (photos, sponsors, press,
  search, individual action pages) currently land on the closest page.
  Confirm or change them in `src/lib/redirects.ts`.
