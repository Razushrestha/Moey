# Launch

Do not cancel the WordPress.com site, and do not let the domain stop
pointing at it, until the two inventories below are done and the new site
has taken a real test payment. Recurring donations and newsletter
subscribers live on WordPress today. This repository cannot see them.

## Before the domain moves

1. Export every active recurring donation (Stripe and PayPal, both
   languages) from the WordPress.com / payment dashboards. Record the
   donor, amount, currency, frequency, and the provider id.
   `TODO(client)`: who has those logins, and where the spreadsheet is kept.
2. Export the newsletter subscriber list from WordPress.com.
   `TODO(client)`: which tool receives that list. The new site's newsletter
   form still says signup is not connected.
3. In WordPress, Tools → Export, download the WXR file. Preview, then import:

   ```bash
   node scripts/import-wordpress.mjs export.xml
   node scripts/import-wordpress.mjs export.xml --apply
   ```

   `--apply` needs `MONGODB_URI`. Posts whose link has no `/fr/` or `/en/`
   prefix are skipped, not guessed. The script prints image URLs and does
   not download them. Upload those files to Cloudinary and set each post's
   cover in the admin before WordPress is removed, or the pictures
   disappear with it.
4. Dump the new database (see README, Backups and restore).
5. Fill `.env.example` into the host's environment. No secret belongs in
   the repository. Set `NEXT_PUBLIC_BASE_URL` to the public https origin.
6. Point Stripe's webhook at `https://<domain>/api/webhooks/stripe` and
   PayPal's at `https://<domain>/api/webhooks/paypal`. Use the live keys
   only after a test-mode payment has been recorded once.
7. Set `ADMIN_SEED_EMAILS`, `AUTH_SECRET`, and Resend so an owner can sign
   in at `/admin`. Confirm the magic link arrives as email, not only as a
   server log line.

## Deploy

The app is one Next.js server.

```bash
npm ci
npm run build
npm start
```

`TODO(client)`: which host runs it. The process must be able to reach
MongoDB and must keep the webhook routes public. After deploy, check:

- `/fr` and `/en` render
- `/fr/faire-un-don` lands on `/fr/donate` (308)
- a test card payment and a PayPal sandbox payment each create one donation
- sending the same webhook again does not change the amount
- `/admin` sends a link only to an allowlisted address
- `/sitemap.xml` and `/robots.txt` load

## Moving the domain

1. Lower the DNS TTL a day ahead.
2. Point the domain at the new host. Keep WordPress.com reachable on a
   temporary address until step 4.
3. Repeat the checks above on the real domain, including one small real
   donation that is then refunded in the provider dashboard.
4. Only then cancel WordPress.com — and only after the recurring-donation
   inventory and the subscriber export are stored somewhere the association
   can still open. Cancelling first drops both.

## Still open

Legal pages, bank details, tax wording, newsletter provider, and the
WordPress inventories are tracked in `docs/CONTENT-TODO.md`. Redirect
targets that had no matching page are listed in `docs/REDIRECTS.md`.
