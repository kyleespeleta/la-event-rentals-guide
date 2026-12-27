# PROGRESS — LA Event Staging & Tent Guide

## Goal
Build a zero-framework, static B2B directory and interactive cost-estimator site (`la-event-rentals-guide`) for Los Angeles corporate event planners and production managers, deployable to Cloudflare Pages with a deterministic `check.mjs` harness and unattended monthly vendor verification workflow.

## Completed
- Initialized project directory `la-event-rentals-guide` with `package.json`, `config.mjs`, `.gitignore`, `PROGRESS.md`, `LESSONS.md`, `LOOP_LOG.md`
- Researched and live-HTTP-verified 24 real LA County B2B warehouses across all 4 categories (`tents`, `staging`, `lighting-av`, `props-scenic`) and 5 LA regions in `data/vendors.json`
- Implemented deterministic verification harness `check.mjs` and proved it exits `1` on deliberate bad fixtures (25 violations caught)
- Implemented zero-framework static builder (`build.mjs`), dark editorial industrial CSS (`src/styles.css`), and vanilla JS sizing calculator + directory filters (`src/app.js`)
- Built all 6 static HTML pages (`index.html`, 4 LA category SEO guides, `/get-featured/`) plus `sitemap.xml`, `robots.txt`, and `_headers` into `dist/`
- Verified mobile (`390x844`) and desktop (`1440x900`) rendering, zero horizontal overflow, above-the-fold layout, and interactive calculator/RFQ/filter behavior in Playwright (`artifacts/qa-mobile.png`, `artifacts/qa-desktop.png`)
- Implemented monthly automated verification pipeline (`scripts/verify-vendors.mjs` + `.github/workflows/monthly-verify.yml`) opening PRs for human review rather than pushing directly to `main`
- Wrote handoff `README.md` with Cloudflare Pages deployment commands and `config.mjs` Stripe/Formspree wiring
- Passed end-to-end verification: `node scripts/verify-vendors.mjs --strict && node build.mjs && npm test` (`exit 0`)

## Verified Vendors Count
24 / 20+ (24/24 live HTTP 200 on 2026-12-27; zero fabricated companies or `555-` numbers)

## Known Constraints
- `siteUrl` is configured to `https://laeventstaging.com` (update in `config.mjs` if registering a different `.com` domain)
- Native `/api/rfq` Pages Function (`functions/api/rfq.js`) requires `RESEND_API_KEY` + `NOTIFY_EMAIL` (or `WEB3FORMS_ACCESS_KEY`) in Cloudflare Pages Environment Variables
- `STRIPE_FEATURED_CHECKOUT_URL` is intentionally empty until a live Stripe Payment Link is created; `/get-featured/` routes cleanly to `/api/rfq` (`inquiryType: "featured_slot_199"`) with zero broken links

## Next
- Connect `kyleespeleta/la-event-rentals-guide` in Cloudflare Pages (`Build command: node build.mjs`, `Build output directory: dist`)
- Add `RESEND_API_KEY` and `NOTIFY_EMAIL` in Cloudflare Pages → Settings → Environment Variables
- Attach custom domain and submit `sitemap.xml` in Google Search Console
