# Event Staging Guide (`la-event-rentals-guide`)

Zero-framework static national B2B directory, local fire-marshal permitting reference, and interactive tent, stage, and whisper-generator sizing calculator covering **15 major US corporate event markets** (`118` live-HTTP-verified commercial warehouses).

## Primary Domain & Config (`config.mjs`)

- `SITE_URL` reads `process.env.SITE_URL || 'https://eventstagingguide.com'` (trailing slash stripped automatically) so `sitemap.xml`, `robots.txt`, OpenGraph tags, JSON-LD, and canonicals stay consistent across environments.
- `CATEGORY_SLOTS` defines the 4 canonical equipment categories shared across `data/markets.json`, `/los-angeles/[category]/`, and `/advertise/`.
- `ADVERTISING_CONFIG` reads optional Stripe Payment Link env vars (never emitting placeholder URLs when unset):
  - `STRIPE_HERO_MONTHLY` (`$199/mo`) & `STRIPE_HERO_ANNUAL` (`$1,990/yr` — save `$398/yr`)
  - `STRIPE_CAT_MONTHLY` (`$149/mo`) & `STRIPE_CAT_ANNUAL` (`$1,490/yr` — save `$298/yr`)
  - When unset, `/advertise/` CTAs route cleanly to the inline `#reserve` fast-track reservation form backed by `/api/rfq` (`inquiryType: "featured-slot"`).
- `RFQ_FORM_ENDPOINT` is wired to `/api/rfq` (native zero-cost Cloudflare Pages Function in `functions/api/rfq.js`).

## URL Architecture (`dist/`)

- `/` — National homepage (15-market trade index with region & keyword filters)
- `/calculator/` — National Tent, Stage & Power Sizing Calculator (with `?market=<slug>` deep-link routing & claimed Metro Hero partner recommendation)
- `/[city-slug]/` — 15 dedicated city SEO hubs (`/los-angeles/`, `/las-vegas/`, `/orlando/`, `/chicago/`, `/new-york/`, `/dallas/`, `/austin/`, `/houston/`, `/miami/`, `/atlanta/`, `/san-francisco/`, `/san-diego/`, `/phoenix/`, `/nashville/`, `/washington-dc/`)
- `/los-angeles/[category-slug]/` — 4 deep Los Angeles technical category guides
- `/advertise/` — Two-tier self-serve slot reservation page (`$199/mo` Metro Hero + `$149/mo` Category Featured, monthly/annual toggle, live availability matrix, placement preview, 3-step verification terms, `#reserve` form, `FAQPage` JSON-LD)
- `/advertise/welcome/` — Post-checkout onboarding route (`noindex, nofollow`, excluded from `sitemap.xml`)
- `dist/_redirects` — 301 redirects from all legacy root-level LA category slugs and `/get-featured`

## Cloudflare Pages Deployment Settings

- **Build command:** `node build.mjs` *(keep `npm test` out of Cloudflare's build image since Chromium is not preinstalled there)*
- **Build output directory:** `dist`
- **Environment variables (Production):**
  - `SITE_URL` = `https://eventstagingguide.com`
  - `NODE_VERSION` = `20`
  - `RESEND_API_KEY` — free Resend API key (for `/api/rfq` email forwarding)
  - `NOTIFY_EMAIL` — destination inbox for planner RFQs and Featured Partner reservations
  - Optional: `STRIPE_HERO_MONTHLY`, `STRIPE_HERO_ANNUAL`, `STRIPE_CAT_MONTHLY`, `STRIPE_CAT_ANNUAL`
  - Optional: `RESEND_FROM_EMAIL`, or fallback `WEB3FORMS_ACCESS_KEY`

Cloudflare Pages automatically bundles `functions/api/rfq.js` at `/api/rfq` and applies `dist/_headers` and `dist/_redirects`.

## Local Build & Verification

```bash
npm install
NODE_OPTIONS="--dns-result-order=ipv4first" node scripts/verify-vendors.mjs --strict
node build.mjs
npm test
```

- `node build.mjs` compiles all 23 static HTML pages, CSS, vanilla JS, `sitemap.xml`, `robots.txt`, `_headers`, and `_redirects` into `dist/`.
- `npm test` (`node check.mjs`) verifies all 15 markets, `inventory` schema, 118+ vendors, unique `<title>` / `<meta description>` / canonicals, JSON-LD (`BreadcrumbList`, `ItemList`, `FAQPage`), `/advertise/` two-tier UI & `/advertise/welcome/` `noindex`, zero banned AI-slop copy, zero placeholders (`TODO`, `REPLACE_`, `example.com`, `555-`), accessibility `<label>`s, redirects, mobile/desktop zero-overflow rendering (`390x844` and `1440x900`), calculator math, `?market=` deep links, and directory filters via Playwright.
