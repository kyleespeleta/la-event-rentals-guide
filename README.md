# LA Event Staging & Tent Guide

Zero-framework static B2B directory and interactive tent, stage, and whisper-generator sizing calculator for Los Angeles County corporate event planners and production managers.

## Configure Stripe & RFQ Endpoints (2 Lines in `config.mjs`)

Edit `config.mjs` and replace these two constants before deploying:

```js
STRIPE_FEATURED_CHECKOUT_URL: 'https://buy.stripe.com/your-live-199-monthly-link',
RFQ_FORM_ENDPOINT: 'https://formspree.io/f/your-live-form-id',
```

(Also update `siteUrl` in `config.mjs` once your custom domain is mapped on Cloudflare Pages.)

## Deploy to Cloudflare Pages (4 Commands)

```bash
git init && git add . && git commit -m "Initial build: LA Event Staging & Tent Guide"
git branch -M main && git remote add origin https://github.com/<YOUR_USER>/la-event-rentals-guide.git
git push -u origin main
# In Cloudflare Pages -> Workers & Pages -> Create -> Pages -> Connect to Git:
# Build command: node build.mjs | Build output directory: dist
```

## Local Build & Verification

```bash
npm install
node build.mjs
npm test
```

- `node build.mjs` compiles all 6 static pages, CSS, vanilla JS, `sitemap.xml`, `robots.txt`, and `_headers` into `dist/`.
- `npm test` (`node check.mjs`) verifies all 24 real LA vendors, SEO tags, JSON-LD validity, zero banned AI-slop copy, form `<label>` accessibility, internal links, mobile/desktop zero-overflow rendering (`390x844` and `1440x900`), and live interactive calculator state updates in Playwright, writing QA screenshots to `artifacts/qa-mobile.png` and `artifacts/qa-desktop.png`.
- `npm run verify:vendors` (`node scripts/verify-vendors.mjs`) runs live HTTP status checks across every vendor in `data/vendors.json` and writes `artifacts/vendor-health-report.md`.

## Automated Monthly Health Check

`.github/workflows/monthly-verify.yml` runs on the 1st of every month (and on manual `workflow_dispatch`):
1. Runs `node scripts/verify-vendors.mjs` against every URL in `data/vendors.json`.
2. Rebuilds and runs `node build.mjs && node check.mjs`.
3. Opens a GitHub Pull Request with the full audit report for human review—never force-pushing directly to `main`.
