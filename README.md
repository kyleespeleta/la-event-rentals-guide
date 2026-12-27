# LA Event Staging & Tent Guide

Zero-framework static B2B directory and interactive tent, stage, and whisper-generator sizing calculator for Los Angeles County corporate event planners and production managers.

## Configure Domain & Optional Stripe Link (`config.mjs`)

- `siteUrl` is set to `https://laeventstaging.com` (update in `config.mjs` if you register a different `.com` domain so `sitemap.xml` and `<link rel="canonical">` match on Day 1).
- `RFQ_FORM_ENDPOINT` is wired to `/api/rfq` (native zero-cost Cloudflare Pages Function in `functions/api/rfq.js`).
- `STRIPE_FEATURED_CHECKOUT_URL` defaults to `''` so `/get-featured/` submits `inquiryType: "featured_slot_199"` directly through `/api/rfq` with zero broken placeholder links. When you create a `$199/mo` Stripe Payment Link, paste it into `STRIPE_FEATURED_CHECKOUT_URL` in `config.mjs` and push.

## Cloudflare Pages Environment Variables (Zero-Cost Email Forwarding)

In **Cloudflare Pages → Settings → Environment Variables** (Production), add:

1. `RESEND_API_KEY` — free Resend API key
2. `NOTIFY_EMAIL` — your inbox email address where planner RFQs and Featured Slot inquiries are delivered

Optional:
- `RESEND_FROM_EMAIL` — verified sender address (defaults to `LA Event Staging Guide <onboarding@resend.dev>`)
- `WEB3FORMS_ACCESS_KEY` — automatic fallback if you prefer Web3Forms instead of Resend

## Deploy to Cloudflare Pages

```bash
git clone https://github.com/kyleespeleta/la-event-rentals-guide.git
cd la-event-rentals-guide && npm install
node build.mjs && npm test
# In Cloudflare Pages -> Workers & Pages -> Create -> Pages -> Connect to Git:
# Repo: kyleespeleta/la-event-rentals-guide | Build command: node build.mjs | Build output directory: dist
```

Cloudflare Pages automatically detects and deploys `functions/api/rfq.js` at `/api/rfq` alongside the static `dist/` output.

## Local Build & Verification

```bash
npm install
node build.mjs
npm test
```

- `node build.mjs` compiles all 6 static pages, CSS, vanilla JS, `sitemap.xml`, `robots.txt`, and `_headers` into `dist/`.
- `npm test` (`node check.mjs`) verifies all 24 real LA warehouses, `functions/api/rfq.js` honeypot/validation logic, SEO tags, JSON-LD validity, zero banned AI-slop copy, zero placeholder URLs, form `<label>` accessibility, internal links, mobile/desktop zero-overflow rendering (`390x844` and `1440x900`), and live interactive calculator state updates in Playwright (`artifacts/qa-mobile.png`, `artifacts/qa-desktop.png`).
- `npm run verify:vendors` (`node scripts/verify-vendors.mjs`) runs live HTTP status checks across every vendor in `data/vendors.json` and writes `artifacts/vendor-health-report.md`.

## Automated Monthly Health Check

`.github/workflows/monthly-verify.yml` runs on the 1st of every month (and on manual `workflow_dispatch`):
1. Runs `node scripts/verify-vendors.mjs` against every URL in `data/vendors.json`.
2. Rebuilds and runs `node build.mjs && node check.mjs`.
3. Opens a GitHub Pull Request with the full audit report for human review—never force-pushing directly to `main`.
