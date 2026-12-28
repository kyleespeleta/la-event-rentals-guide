# PROGRESS — Event Staging Guide (15-Market + Two-Tier /advertise/)

## Completed
- Migrated all 24 existing verified Los Angeles County warehouses verbatim into `data/vendors/los-angeles.json` (removed legacy `data/vendors.json`)
- Created `data/markets.json` covering all 15 top US corporate event markets with distinct convention anchors, wind-load/ballast engineering notes, local fire-marshal permitting guidance (AHJ-labeled), industrial warehouse corridors, regional cross-links, 3 city-specific FAQs per market, and slot `inventory` (`metroHero` + 4 `categories` keyed to `CATEGORY_SLOTS`)
- Researched and live-HTTP-verified 94 additional real commercial warehouses across the 14 new markets (`118/118` HTTP 200 across 15 markets on `2026-12-27`)
- Upgraded `config.mjs` with `SITE_URL`, `CATEGORY_SLOTS`, and placeholder-safe `ADVERTISING_CONFIG` (`STRIPE_HERO_MONTHLY`, `STRIPE_HERO_ANNUAL`, `STRIPE_CAT_MONTHLY`, `STRIPE_CAT_ANNUAL`)
- Upgraded `/advertise/` into a two-tier B2B reservation page (`$199/mo` / `$1,990/yr` Metro Hero + `$149/mo` / `$1,490/yr` Category Featured) with interactive metro selector, billing cycle toggle, live availability pill matrix, placement preview card, 3-step warehouse verification terms, `#reserve` fast-track form backed by `/api/rfq` (`inquiryType: "featured-slot"`), and `FAQPage` JSON-LD
- Added `noindex, nofollow` post-checkout route `/advertise/welcome/` (excluded from `sitemap.xml`)
- Wired claimed `metroHero` / category partner pinning on `/[city-slug]/`, `/los-angeles/[category]/`, and `/calculator/`
- Extended `check.mjs` (`npm test`) — all 23 compiled HTML pages pass static, SEO, JSON-LD, `noindex`, placeholder (`REPLACE_` included), mobile/desktop zero-overflow, calculator, `?market=`, and `/advertise/?market=chicago` billing/tier interactive checks

## Verified Vendor Counts (118 Total — 100% HTTP 200)
`los-angeles`: 24 | `las-vegas`: 8 | `orlando`: 7 | `chicago`: 7 | `new-york`: 6 | `dallas`: 7 | `austin`: 7 | `houston`: 7 | `miami`: 6 | `atlanta`: 7 | `san-francisco`: 7 | `san-diego`: 6 | `phoenix`: 7 | `nashville`: 5 | `washington-dc`: 7

## Next
- Push local commits on `main` to GitHub (`git push origin main` from Mac Terminal)
- Point `eventstagingguide.com` nameservers in GoDaddy to Cloudflare and attach `eventstagingguide.com` + `www.eventstagingguide.com` to `la-event-rentals-guide`
- Set `SITE_URL`, `NODE_VERSION=20`, `RESEND_API_KEY`, `NOTIFY_EMAIL`, and optional `STRIPE_*` env vars in Cloudflare Pages Production settings
- Submit `https://eventstagingguide.com/sitemap.xml` in Google Search Console
