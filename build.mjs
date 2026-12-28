#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ADVERTISING_CONFIG, CATEGORY_SLOTS, SITE_CONFIG, SITE_URL } from './config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const DIST_DIR = path.join(ROOT, 'dist');
const SRC_DIR = path.join(ROOT, 'src');
const MARKETS_PATH = path.join(ROOT, 'data', 'markets.json');
const VENDORS_DIR = path.join(ROOT, 'data', 'vendors');

function shortHash(filePath) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(filePath))
    .digest('hex')
    .slice(0, 8);
}

const ASSET_VERSIONS = {
  css: shortHash(path.join(SRC_DIR, 'styles.css')),
  js: shortHash(path.join(SRC_DIR, 'app.js')),
};

const CATEGORY_LABELS = SITE_CONFIG.categories;
const CATEGORY_ORDER = ['tents', 'staging', 'lighting-av', 'power-climate', 'props-scenic'];

const LA_CATEGORY_PAGES = [
  {
    key: 'tents',
    slug: 'tent-and-canopy-rentals',
    legacySlug: 'tent-and-canopy-rentals-los-angeles',
    navLabel: 'Tents',
    title: 'Commercial Tent & Canopy Rentals in Los Angeles County',
    metaTitle: 'LA Tent & Clearspan Canopy Rentals (9 Yards)',
    metaDescription:
      'Link-checked LA County tent & clearspan canopy yards. Ballast vs. staking rules, LAFD 400/700 sq ft permit triggers, wind walls & strike fees.',
    eyebrow: 'LOS ANGELES COUNTY • CATEGORY 01 / TENTING & CLEARSPAN',
    h1: 'Los Angeles Commercial Tent & Clearspan Canopy Warehouses',
    intro:
      'Link-checked LA County tent yards supplying frame canopies, engineered clearspan structures, concrete/water ballast, and California State Fire Marshal (CSFM) flame-certified vinyl.',
    guideSections: [
      {
        heading: 'Ballast vs. Staking on LA Asphalt Lots',
        paragraphs: [
          'Most corporate lots, studio backlots, and hotel courtyards in Los Angeles prohibit driving stakes into asphalt or concrete. Non-penetrating installs require 400 lb water barrels or 500–2,000 lb concrete ballast blocks per leg.',
          'Water barrels require a verified on-site hose bib and fill lead time before load-in. Concrete blocks require forklift or liftgate access and add 15–25% to delivery and strike labor compared with staked grass installs.',
        ],
      },
      {
        heading: 'LAFD & County Fire Permit Thresholds (400 / 700 sq ft)',
        paragraphs: [
          'Under the California Fire Code as enforced by LAFD and LA County Fire, enclosed tents over 400 sq ft and open-sided canopies over 700 sq ft require a temporary membrane-structure permit before occupancy.',
          'Submit scaled site plans, egress widths, and CSFM flame-retardancy certificates 14 to 30 days ahead of load-in. Budget for lighted exit signs, 2A:10BC fire extinguishers, and clear fire-lane setbacks.',
        ],
      },
      {
        heading: 'Wind Walls, Clear Tops & Coastal Gusts',
        paragraphs: [
          'Coastal venues from Santa Monica to El Segundo and open Valley parking lots experience afternoon gusts. Clearspan aluminum structures handle wind loading better than standard pole tents and eliminate interior center poles.',
          'Specify solid or cathedral-window vinyl sidewalls with weighted base pipes when temperatures drop after sunset, and budget for forced-air tent heaters or silent patio heaters positioned outside egress paths.',
        ],
      },
      {
        heading: 'Setup, Overtime & Late-Night Strike Fees',
        paragraphs: [
          'Standard LA rental quotes assume weekday daytime delivery (8:00 AM–5:00 PM) with dock or driveway access within 75 feet of the build site.',
          'Exact-time load-in windows, post-midnight strikes, Sunday pickups, stair carries, and long pushes from street loading zones typically add $350 to $1,500+ in crew overtime and standby charges.',
        ],
      },
    ],
    faqs: [
      {
        q: 'When does a tent in Los Angeles require a Fire Department permit?',
        a: 'In Los Angeles City and County, enclosed tents exceeding 400 sq ft and open-sided canopies exceeding 700 sq ft require a temporary membrane-structure permit, CSFM flame certificates, exit signage, and fire extinguishers.',
      },
      {
        q: 'How much tent square footage do I need per corporate guest?',
        a: 'Plan 12–15 sq ft per guest for 60" seated rounds, 8 sq ft per guest for theater keynote rows, and 6–8 sq ft per guest for standing cocktail receptions, plus separate footprints for stages, dance floors, bars, and catering prep.',
      },
      {
        q: 'Can LA tent companies stake into a parking lot?',
        a: 'Almost never without written property-owner permission and asphalt patch bonds. Plan on concrete blocks or water barrels for asphalt and concrete surfaces.',
      },
      {
        q: 'How far in advance should clearspan tents be booked in LA?',
        a: 'Reserve 40ft+ clearspan structures 4 to 8 weeks ahead—especially during March–June awards/upfront season and September–December corporate holiday runs.',
      },
    ],
  },
  {
    key: 'staging',
    slug: 'stage-and-dance-floor-rentals',
    legacySlug: 'stage-and-dance-floor-rentals-los-angeles',
    navLabel: 'Staging',
    title: 'Event Staging, Risers & Dance Floor Rentals in Los Angeles',
    metaTitle: 'LA Stage, Riser & Dance Floor Rentals (13 Yards)',
    metaDescription:
      'Link-checked LA County staging & dance floor yards. Guide to Biljax/Steeldeck modular decks, 1:12 ADA ramps, pool covers & hillside leveling.',
    eyebrow: 'LOS ANGELES COUNTY • CATEGORY 02 / STAGING & FLOORING',
    h1: 'Los Angeles Staging, Keynote Riser & Dance Floor Warehouses',
    intro:
      'Commercial Los Angeles warehouses stocking modular staging decks, engineered subflooring, ADA access ramps, pool covers, and indoor/outdoor dance floors.',
    guideSections: [
      {
        heading: 'Biljax, Steeldeck & StageRight Modular Decks',
        paragraphs: [
          'Commercial LA staging warehouses standardize on 4ft x 4ft and 4ft x 8ft Biljax, Steeldeck, or StageRight modular decks. Standard keynote heights run 16", 24", and 36" with black pleat skirting or custom hard-fascia facing.',
          'Decks at 30" or higher require rear and side safety guardrails under California workplace and venue safety standards. Confirm deck live-load rating (typically 125 PSF) when placing heavy LED walls or grand pianos on stage.',
        ],
      },
      {
        heading: 'ADA Ramp Geometry (1:12 Slope)',
        paragraphs: [
          'ADA-compliant stage access requires a maximum 1:12 slope—meaning a 24" tall stage needs at least 24 linear feet of ramp run plus a 5ft x 5ft level landing platform and continuous handrails.',
          'Account for ramp footprint inside your tent or ballroom CAD layout early so ramps do not block fire exits or backstage catering lanes.',
        ],
      },
      {
        heading: 'Subfloor Leveling on Sloped LA Hills',
        paragraphs: [
          'Private estates and venues in the Hollywood Hills, Bel Air, Beverly Crest, and Pasadena foothills rarely have dead-flat lawns. Placing dance floors or dining tables directly on sloped turf causes wobble and trip hazards.',
          'Ring-lock scaffold subflooring with adjustable screw-jacks creates a level plywood deck over grade changes, stepped patios, or soft grass—typically requiring a dedicated site survey 2 to 3 weeks prior to load-in.',
        ],
      },
      {
        heading: 'Engineered Pool Covers & Acrylic Flooring',
        paragraphs: [
          'Covering a residential or hotel pool doubles usable courtyard capacity for 150–400 guest LA receptions. Safe pool covers use engineered steel truss or underwater scaffold towers resting on the pool floor—never unsupported spans.',
          'Expect clear acrylic pool covers to cost 2x to 3x standard carpeted plywood decks due to panel scratch maintenance, underwater dive/install labor, and structural sign-off.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What stage size works for a 300-guest corporate keynote?',
        a: 'A 12ft x 24ft deck at 24" height accommodates a podium, four-person panel lounge, confidence monitors, and dual side stairs without crowding sightlines.',
      },
      {
        q: 'How big should a dance floor be for corporate receptions?',
        a: 'Assume 40% of attendees dance at peak and allocate 4.5 sq ft per active dancer. A 200-guest reception needs roughly 360 sq ft—snapping cleanly to a 20ft x 20ft (400 sq ft) modular floor.',
      },
      {
        q: 'Can dance floors be installed directly on grass in LA?',
        a: 'Only over a flat, rigid subfloor. Laying interlocking dance tiles directly on turf causes seams to separate and heels to puncture panels.',
      },
      {
        q: 'Do LA staging warehouses supply certificates of insurance (COI)?',
        a: 'Yes. Commercial LA rental yards routinely issue $1M/$2M general liability COIs naming the venue and production company as additional insureds when requested 5+ business days before load-in.',
      },
    ],
  },
  {
    key: 'lighting-av',
    slug: 'corporate-event-lighting-and-av-rentals',
    legacySlug: 'corporate-event-lighting-and-av-rentals-los-angeles',
    navLabel: 'Lighting & Power',
    title: 'Corporate Event Lighting, Truss, AV & Whisper Generator Rentals in LA',
    metaTitle: 'LA Event Lighting, AV & Generator Rentals (9 Yards)',
    metaDescription:
      'Link-checked LA County lighting, box truss, LED wall, PA audio & whisper generator yards. Spec guide for 35–70 kW towable power vs. tie-ins.',
    eyebrow: 'LOS ANGELES COUNTY • CATEGORY 03 / LIGHTING, AV & POWER',
    h1: 'Los Angeles Lighting, Truss, AV & Whisper Generator Warehouses',
    intro:
      'Commercial Los Angeles lighting houses, AV production warehouses, and temporary power yards supplying DMX lighting rigs, box truss, LED walls, PA audio, and quiet towable generators.',
    guideSections: [
      {
        heading: 'Whisper Generators vs. Venue House Tie-Ins',
        paragraphs: [
          'Outdoor lots, parks, and historic LA mansions rarely have spare 100A–400A 3-phase house panels near the event footprint. Sound-attenuated "whisper" towable diesel generators (35 kW and 60–70 kW) run quietly enough for speeches and live audio when placed 75–100 feet away.',
          'Always separate audio/video circuits from catering warmers and coffee brewers to prevent breaker trips and ground-loop hum. Budget for cam-lock distribution boxes, 5-channel cable ramps, and Fire Marshal perimeter fencing around towable generators.',
        ],
      },
      {
        heading: 'Box Truss, Ground Support & Rigging Loads',
        paragraphs: [
          'When venues prohibit ceiling rigging—or inside clearspan tents with limited roof point loads—12" aluminum box truss totems and goal-post ground-support spans carry keynote wash lights, sponsor signage, and line-array speakers safely.',
          'Verify ballast baseplates and outriggers for any freestanding truss tower over 10 feet tall outdoors.',
        ],
      },
      {
        heading: 'Daylight LED Video Walls vs. Projection',
        paragraphs: [
          'For outdoor daytime activations or sunlit LA studio courtyards, standard projectors wash out immediately. Specify high-brightness outdoor-rated 2.6mm to 3.9mm pitch LED video walls (4,000+ nits) mounted on ballasted ground-support frames.',
          'Indoors or after dusk, dual 10,000–15,000 lumen laser projectors on fast-fold screens remain the cost-effective choice for slide decks and IMAG.',
        ],
      },
      {
        heading: 'Wireless Battery Uplighting & Bistro Runs',
        paragraphs: [
          'Wireless DMX battery-powered LED uplights eliminate taped cable runs across historic marble, hotel hallways, and museum walls, running 10–14 hours on a single charge.',
          'For outdoor tented receptions, warm-white (2700K) dimmable bistro string lights paired with dedicated stage key-lights give clean skin tones for corporate photography and broadcast cameras.',
        ],
      },
    ],
    faqs: [
      {
        q: 'What size whisper generator does a 300-guest tented corporate event need?',
        a: 'A 35 kW quiet towable generator covers PA audio, stage lighting, perimeter bistro lights, and basic catering loads. Add heavy kitchen ovens, HVAC, or a large LED video wall and step up to a 60–70 kW unit.',
      },
      {
        q: 'How much does a quiet towable event generator cost in Los Angeles?',
        a: 'Base equipment rates for 35–70 kW quiet diesel units typically start around $600–$1,200 per event day before fuel, cam-lock distribution cabling, cable ramps, and delivery/pickup.',
      },
      {
        q: 'Can lighting houses deliver and run the lighting console?',
        a: 'Yes. LA lighting and AV warehouses offer dry-hire dock pickup for experienced crews as well as turnkey delivery, rigging, programming, and on-site A1/L1 technicians.',
      },
      {
        q: 'Do outdoor generators require permits in Los Angeles?',
        a: 'Generators over specific horsepower/fuel-tank thresholds or operating in LA City streets/parks can trigger LAFD temporary permit and AQMD compliance requirements. Confirm unit Tier-4 Final compliance with your power vendor.',
      },
    ],
  },
  {
    key: 'props-scenic',
    slug: 'event-prop-and-scenic-warehouses',
    legacySlug: 'event-prop-and-scenic-warehouses-los-angeles',
    navLabel: 'Props',
    title: 'Film & Event Prop and Scenic Rental Warehouses in Los Angeles',
    metaTitle: 'LA Film & Event Prop Rental Warehouses (9 Yards)',
    metaDescription:
      'Link-checked Burbank, North Hollywood & Sun Valley prop and scenic warehouses. Guide to studio billing, COI insurance & dock pickup rules.',
    eyebrow: 'LOS ANGELES COUNTY • CATEGORY 04 / PROPS & SCENIC WAREHOUSES',
    h1: 'Los Angeles Film & Event Prop and Scenic Rental Warehouses',
    intro:
      'Working Los Angeles studio prop houses and cleared-art warehouses in Burbank, North Hollywood, Sun Valley, Mid-City, and DTLA open to corporate brand activations and event designers.',
    guideSections: [
      {
        heading: 'Studio Billing, Rental Weeks & Deposit Rules',
        paragraphs: [
          'Unlike party-rental companies that price by single event day, LA film prop houses typically price by a 1-week studio rental cycle (often 10%–25% of replacement value per week).',
          'First-time corporate event agencies without an established credit line should expect credit card authorization forms, refundable loss/damage deposits, and advance pull fees before items leave the dock.',
        ],
      },
      {
        heading: 'COI Insurance Certificates & Replacement Value',
        paragraphs: [
          'Every major Burbank, North Hollywood, and Central LA prop warehouse requires a Certificate of Insurance (COI) naming the prop house as Loss Payee and Additional Insured before release.',
          'Standard requirements include $1,000,000 General Liability plus Rented/Leased Equipment (Inland Marine) coverage matching the full replacement value of the pulled inventory—not just the rental fee.',
        ],
      },
      {
        heading: 'Dock Pickup vs. Box-Truck Delivery in Burbank & NoHo',
        paragraphs: [
          'Most studio prop houses do not run their own white-glove event delivery fleets. Producers typically send a 16ft or 26ft liftgate box truck with moving blankets, ratchet straps, and two crew members during weekday dock hours (typically 7:00 AM–4:00 PM M–F).',
          'Plan Friday pickups and Monday morning returns for weekend events, and confirm dock-height clearance and will-call cutoff times 48 hours ahead.',
        ],
      },
      {
        heading: 'Cleared Artwork & Brand-Safe Press Activations',
        paragraphs: [
          'If your corporate event or brand activation will be photographed for paid media, broadcast, or press distribution, avoid uncleared gallery artwork or trademarked vintage signage.',
          'Specialty LA houses such as Artery Props and studio graphics departments provide pre-cleared fine art, posters, and custom-fabricated brand graphics with written clearance paperwork.',
        ],
      },
    ],
    faqs: [
      {
        q: 'Can corporate event planners rent from Hollywood film prop houses?',
        a: 'Yes. Major LA prop houses including History For Hire, Prop Heaven, Omega Cinema Props, ISS, and Hand Prop Room rent to corporate event agencies and brand activations once a COI and payment authorization are on file.',
      },
      {
        q: 'Do LA prop warehouses deliver to event venues?',
        a: 'Some offer third-party courier referrals, but most operate on will-call loading-dock pickup using your own production box truck, cargo van, or hired art-handling crew.',
      },
      {
        q: 'What are typical prop house dock hours in Burbank and North Hollywood?',
        a: 'Most LA prop warehouses operate Monday through Friday, roughly 7:00 AM to 4:30 PM or 5:00 PM, and are closed on Saturdays and Sundays.',
      },
      {
        q: 'How early should props be tagged and reserved?',
        a: 'Tag physical items or submit online wishlists 1 to 2 weeks ahead of pickup. Film and TV productions pull large volumes on short notice, and holds without a confirmed order are usually released after 24–48 hours.',
      },
    ],
  },
];

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
}

function renderPartnerNote(extraClass = '') {
  const p = SITE_CONFIG.partnerPhotography;
  return `<div class="partner-note${extraClass ? ' ' + extraClass : ''}">
  ${escapeHtml(p.text)} <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener">${escapeHtml(p.name)} &rarr;</a>
</div>`;
}

function renderBreadcrumbs(items) {
  const crumbs = items
    .map((item, idx) => {
      const isLast = idx === items.length - 1;
      if (isLast) {
        return `<li aria-current="page">${escapeHtml(item.label)}</li>`;
      }
      return `<li><a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a></li>`;
    })
    .join('\n          ');
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">
      <ol>
          ${crumbs}
      </ol>
    </nav>`;
}

function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.label,
      item: `${SITE_URL}${item.href}`,
    })),
  };
}

function renderHeader(activePath) {
  const links = [
    { href: '/', label: 'Markets' },
    { href: '/calculator/', label: 'Calculator' },
    { href: '/permits/', label: 'Permit Guide' },
    { href: '/los-angeles/', label: 'Los Angeles' },
    { href: '/advertise/', label: `Advertise ($${SITE_CONFIG.featuredMonthlyPrice}/mo)`, cta: true },
  ];
  const navHtml = links
    .map((l) => {
      const current = activePath === l.href ? ' aria-current="page"' : '';
      const cls = l.cta ? ' class="nav-cta"' : '';
      return `<a href="${l.href}"${cls}${current}>${escapeHtml(l.label)}</a>`;
    })
    .join('\n          ');

  return `<header class="site-header">
    <div class="container header-inner">
      <a href="/" class="brand">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>${escapeHtml(SITE_CONFIG.siteName)}</span>
      </a>
      <nav class="site-nav" aria-label="Primary navigation">
          ${navHtml}
      </nav>
    </div>
  </header>`;
}

function renderFooter(markets, totalVendors, latestCheck) {
  const p = SITE_CONFIG.partnerPhotography;
  const marketLinks = markets
    .map((m) => `<li><a href="/${m.slug}/">${escapeHtml(m.shortName)}</a></li>`)
    .join('\n          ');

  return `<footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <strong style="color: var(--text);">${escapeHtml(SITE_CONFIG.siteName)}</strong>
        <p style="margin: 8px 0;">National B2B directory, permitting guide, and sizing reference for corporate event planners and production managers. ${totalVendors} link-checked warehouses indexed across ${markets.length} US markets (last automated HTTP link check: <span class="mono">${escapeHtml(latestCheck)}</span>).</p>
        <p style="margin: 8px 0 0;">${escapeHtml(p.text)} <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener">${escapeHtml(p.name)} &rarr;</a></p>
      </div>
      <div>
        <strong style="color: var(--text);">All ${markets.length} Event Markets</strong>
        <ul class="footer-links footer-cities-grid">
          ${marketLinks}
        </ul>
      </div>
      <div>
        <strong style="color: var(--text);">Tools &amp; Info</strong>
        <ul class="footer-links">
          <li><a href="/#markets">All ${markets.length} US Event Markets</a></li>
          <li><a href="/calculator/">National Sizing Calculator</a></li>
          <li><a href="/permits/">15-City Tent Permit Guide</a></li>
          <li><a href="/los-angeles/tent-and-canopy-rentals/">LA Tent &amp; Canopy Guide</a></li>
          <li><a href="/advertise/">Featured Slots &amp; LA Pilot</a></li>
          <li><a href="/about/">About</a> &bull; <a href="/contact/">Contact</a></li>
          <li><a href="/privacy/">Privacy Policy</a> &bull; <a href="/terms/">Terms</a></li>
        </ul>
      </div>
    </div>
  </footer>`;
}

function renderFeaturedSlotCard(marketLabel, advertiseHref) {
  return `<article class="vendor-card featured-slot-card">
    <div class="vendor-top">
      <div>
        <h3 class="vendor-name">Exclusive ${escapeHtml(marketLabel)} Featured Warehouse Partner Slot Available &mdash; $${SITE_CONFIG.featuredMonthlyPrice}/mo flat</h3>
      </div>
      <span class="badge slot">Open Partner Slot</span>
    </div>
    <div class="vendor-meta">
      <div><strong>Placement:</strong> Single exclusive pinned partner slot above standard rows</div>
      <div><strong>Lead Routing:</strong> Direct RFQ forwarding from the national sizing calculator</div>
      <div><strong>Requirement:</strong> Active local warehouse/yard with COI capability</div>
    </div>
    <p class="vendor-notes">No lead-broker commission cut and no pay-to-rank confusion. Standard directory rows stay free and factual; one exclusive Featured Partner slot per metro.</p>
    <div class="vendor-footer">
      <span class="mono" style="color: var(--accent);">$${SITE_CONFIG.featuredMonthlyPrice}/mo flat &bull; Cancel anytime</span>
      <a class="btn btn-primary" href="${escapeHtml(advertiseHref)}">Reserve Partner Slot &rarr;</a>
    </div>
  </article>`;
}

function renderVendorCard(v, badgeOverride = null) {
  const catBadges = v.categories
    .map((c) => `<span class="badge">${escapeHtml(CATEGORY_LABELS[c] || c)}</span>`)
    .join('');
  const isPinned = Boolean(badgeOverride || v.featured);
  const statusBadge = isPinned
    ? `<span class="badge verified">${escapeHtml(badgeOverride || 'Featured Partner')}</span>`
    : `<span class="badge">${escapeHtml(v.region)}</span>`;
  const phoneHtml = v.phone
    ? `<a href="tel:${escapeHtml(v.phone.replace(/[^0-9+]/g, ''))}" class="mono">${escapeHtml(v.phone)}</a>`
    : '<span class="mono">See website</span>';
  const searchBlob = [
    v.name,
    v.region,
    v.address,
    v.foundedOrScale,
    v.notes || '',
    ...v.capabilities,
    ...v.categories.map((c) => CATEGORY_LABELS[c] || c),
  ].join(' ');

  return `<article class="vendor-card${isPinned ? ' featured-card' : ''}" data-categories="${escapeHtml(v.categories.join(','))}" data-region="${escapeHtml(v.region)}" data-search="${escapeHtml(searchBlob)}">
    <div class="vendor-top">
      <div>
        <h3 class="vendor-name"><a href="${escapeHtml(v.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(v.name)}</a></h3>
      </div>
      ${statusBadge}
    </div>
    <div class="vendor-meta">
      <div><strong>Address:</strong> ${escapeHtml(v.address)}</div>
      <div><strong>Phone:</strong> ${phoneHtml} &bull; <strong>Area:</strong> ${escapeHtml(v.region)}</div>
      <div><strong>Scale / History:</strong> ${escapeHtml(v.foundedOrScale)}</div>
    </div>
    <ul class="cap-list">
      ${v.capabilities.map((item) => `<li>${escapeHtml(item)}</li>`).join('\n      ')}
    </ul>
    ${v.notes ? `<p class="vendor-notes">${escapeHtml(v.notes)}</p>` : ''}
    <div class="vendor-footer">
      <div class="tag-row">${catBadges}</div>
      <span class="mono" style="color: var(--verified);">HTTP ${v.httpStatus} &bull; ${escapeHtml(v.lastChecked)}</span>
    </div>
  </article>`;
}

function renderPageShell({
  metaTitle,
  metaDescription,
  canonicalPath,
  activePath,
  jsonLdBlocks,
  bodyHtml,
  markets,
  totalVendors,
  latestCheck,
  includeAppScript = false,
  inlineDataScript = '',
  robotsMeta = '',
}) {
  const canonicalUrl = `${SITE_URL}${canonicalPath}`;
  const robotsLine = robotsMeta ? `\n  <meta name="robots" content="${escapeHtml(robotsMeta)}">` : '';
  const ldHtml = jsonLdBlocks
    .map(
      (obj) =>
        `  <script type="application/ld+json">\n${safeJsonForScript(obj)}\n  </script>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(metaTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDescription)}">${robotsLine}
  <meta name="google-site-verification" content="IHaYftvOF3-6MnSL90Y9HjIdK1DslWVMv9Yukz7IFSA">
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${escapeHtml(SITE_CONFIG.siteName)}">
  <meta property="og:title" content="${escapeHtml(metaTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDescription)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:image" content="${SITE_URL}/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(metaTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDescription)}">
  <meta name="twitter:image" content="${SITE_URL}/og-image.png">
  <link rel="stylesheet" href="/styles.css?v=${ASSET_VERSIONS.css}">
${ldHtml}
</head>
<body>
  ${renderHeader(activePath)}
  <main>
${bodyHtml}
  </main>
  ${renderFooter(markets, totalVendors, latestCheck)}
  ${inlineDataScript}
  ${includeAppScript ? `<script src="/app.js?v=${ASSET_VERSIONS.js}" defer></script>` : ''}
</body>
</html>
`;
}

function buildHomepage(markets, vendorsByMarket, totalVendors, latestCheck) {
  const regionGroups = ['West', 'Southwest', 'Midwest', 'South', 'Northeast'];
  const marketCardsHtml = markets
    .map((m) => {
      const count = (vendorsByMarket.get(m.slug) || []).length;
      const topAnchor = m.conventionAnchors[0];
      const topCorridor = m.warehouseCorridors[0];
      const searchBlob = [
        m.name,
        m.shortName,
        m.state,
        m.stateName,
        m.regionGroup,
        ...m.conventionAnchors,
        ...m.warehouseCorridors,
      ].join(' ');
      return `<article class="market-card" data-region-group="${escapeHtml(m.regionGroup)}" data-search="${escapeHtml(searchBlob)}">
          <div class="market-card-top">
            <span class="mono" style="font-size:0.74rem;color:var(--accent);">${escapeHtml(m.regionGroup.toUpperCase())} &bull; ${escapeHtml(m.state)}</span>
            <span class="badge verified">${count} link-checked</span>
          </div>
          <h3><a href="/${m.slug}/">${escapeHtml(m.name)}</a></h3>
          <p class="vendor-notes" style="margin-bottom:10px;">${escapeHtml(m.heroSummary)}</p>
          <div class="market-card-meta">
            <div><strong>Anchor Venue:</strong> ${escapeHtml(topAnchor)}</div>
            <div><strong>Yard Corridor:</strong> ${escapeHtml(topCorridor)}</div>
          </div>
          <div class="vendor-footer">
            <a class="btn btn-secondary btn-sm" href="/calculator/?market=${escapeHtml(m.slug)}">Size &amp; Spec</a>
            <a class="btn btn-primary btn-sm" href="/${m.slug}/">View Market &rarr;</a>
          </div>
        </article>`;
    })
    .join('\n        ');

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        <p class="eyebrow">NATIONAL B2B TRADE INDEX &bull; ${markets.length} US CONVENTION MARKETS</p>
        <h1>Event Staging, Clearspan Tent &amp; Rigging Guide</h1>
        <p class="hero-sub">Direct commercial rental warehouse index, fire-marshal permitting references, and an interactive tent, stage, and whisper-generator sizing calculator across ${markets.length} major US corporate event metros.</p>
        <div class="btn-row" style="margin-top: 16px;">
          <a class="btn btn-primary" href="/calculator/">Open Sizing Calculator &rarr;</a>
          <a class="btn btn-secondary" href="#markets">Browse ${markets.length} Markets (${totalVendors} Warehouses)</a>
          <a class="btn btn-secondary" href="/advertise/">List Featured Warehouse ($${SITE_CONFIG.featuredMonthlyPrice}/mo)</a>
        </div>
      </div>
    </section>

    <section class="section" id="markets" aria-labelledby="markets-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 id="markets-heading" style="margin-bottom: 4px;">${markets.length} Major US Corporate Event Markets</h2>
            <p class="vendor-notes">Every market page pairs HTTP link-checked local warehouses with city-specific convention anchors, wind-load/ballast engineering notes, and fire-marshal permit guidance.</p>
          </div>
          <span class="section-meta" id="market-visible-count">${markets.length} of ${markets.length} markets &bull; ${totalVendors} link-checked warehouses</span>
        </div>

        <div class="filter-bar">
          <div class="filter-pills" role="group" aria-label="Filter markets by US region">
            <button type="button" class="pill-btn active" data-market-region="all" aria-pressed="true">All (${markets.length})</button>
            ${regionGroups
              .map(
                (r) =>
                  `<button type="button" class="pill-btn" data-market-region="${escapeHtml(r)}" aria-pressed="false">${escapeHtml(r)}</button>`
              )
              .join('\n            ')}
          </div>
          <div class="market-search-wrap">
            <label class="field-label" for="market-search">Search Metro, Venue or Industrial Corridor</label>
            <input id="market-search" type="search" placeholder="Search Las Vegas, McCormick, Javits, Doral, Miramar...">
          </div>
        </div>

        <div class="market-grid" id="market-grid">
        ${marketCardsHtml}
        </div>
        <p id="market-empty-state" class="panel vendor-notes" hidden>No markets match that filter. Reset region or search text to browse all ${markets.length} US corporate event markets.</p>
      </div>
    </section>

    <section class="section" aria-labelledby="why-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="why-heading" style="margin: 0;">Built for Production Managers &amp; Agencies</h2>
          <span class="section-meta">DIRECT WAREHOUSE DATA &bull; ZERO BROKER FEES</span>
        </div>
        <div class="guide-grid">
          <article class="guide-block">
            <h3>Direct Yard Listings, Zero Middlemen</h3>
            <p>Every listing links directly to the operating warehouse or production house website and dispatch phone line. Standard listings stay free and factual—no lead-broker markups or call-center rerouting.</p>
          </article>
          <article class="guide-block">
            <h3>City-Specific Engineering &amp; Permitting</h3>
            <p>Tent permitting and wind-load ballast change drastically between Miami HVHZ oceanfronts, Las Vegas desert caliche, Chicago lakefront winters, and Manhattan rooftops. Every metro guide reflects local conditions.</p>
            <p style="margin-top:10px;"><a href="/permits/">Compare All ${markets.length} City Tent Permit Rules &rarr;</a></p>
          </article>
          <article class="guide-block">
            <h3>Automated Monthly HTTP Auditing</h3>
            <p>Every vendor URL across all ${markets.length} markets is automatically probed each month via GitHub Actions so planners stop clicking dead domains during tight RFP deadlines. Last audit: <span class="mono">${escapeHtml(latestCheck)}</span>.</p>
          </article>
          <article class="guide-block">
            <h3>Interactive National Sizing Tool</h3>
            <p>Calculate square footage, standard clearspan footprints, keynote stages, dance floors, whisper-generator kW sizing, and ballast warnings before requesting quotes from local yards.</p>
            <p style="margin-top:10px;"><a href="/calculator/">Launch the National Sizing Calculator &rarr;</a></p>
          </article>
        </div>
        ${renderPartnerNote()}
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_CONFIG.siteName,
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/og-image.png`,
      email: 'kyle@rebuildmysitela.com',
      areaServed: 'US',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_CONFIG.siteName,
      url: `${SITE_URL}/`,
      description: `National B2B directory of ${totalVendors} link-checked event staging, clearspan tent, rigging, lighting, and AV warehouses across ${markets.length} US convention markets.`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Top 15 US Corporate Event Staging & Tent Markets',
      numberOfItems: markets.length,
      itemListElement: markets.map((m, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: m.name,
        url: `${SITE_URL}/${m.slug}/`,
      })),
    },
  ];

  return renderPageShell({
    metaTitle: 'Event Staging Guide — 15-City Tent & Stage Directory',
    metaDescription: `${totalVendors} link-checked tent, clearspan, staging, rigging & AV yards across ${markets.length} US metros. Compare local fire permits & use our free sizing tool.`,
    canonicalPath: '/',
    activePath: '/',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: true,
  });
}

function buildCalculatorPage(markets, vendorsByMarket, totalVendors, latestCheck) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Sizing Calculator', href: '/calculator/' },
  ];

  const defaultMarket = markets[0];
  const defaultCount = (vendorsByMarket.get(defaultMarket.slug) || []).length;

  const marketOptionsHtml = markets
    .map((m) => {
      const cnt = (vendorsByMarket.get(m.slug) || []).length;
      return `<option value="${escapeHtml(m.slug)}">${escapeHtml(m.name)} (${cnt} link-checked)</option>`;
    })
    .join('\n                  ');

  const marketsPayload = markets.map((m) => {
    const vList = vendorsByMarket.get(m.slug) || [];
    const heroSlot = m.inventory?.metroHero || { available: true, partnerId: null };
    const matchedPartner =
      !heroSlot.available && heroSlot.partnerId
        ? vList.find((v) => v.id === heroSlot.partnerId) || null
        : null;
    return {
      slug: m.slug,
      name: m.name,
      shortName: m.shortName,
      state: m.state,
      vendorCount: vList.length,
      permitShortFlag: m.permitShortFlag,
      featuredSlotAvailable: heroSlot.available,
      metroHero: {
        available: Boolean(heroSlot.available),
        partner: matchedPartner
          ? {
              name: matchedPartner.name,
              website: matchedPartner.website,
              phone: matchedPartner.phone || null,
            }
          : null,
      },
    };
  });

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">NATIONAL PRODUCTION TOOL &bull; 25&ndash;1,500 GUESTS</p>
        <h1>National Tent, Stage &amp; Power Sizing Calculator</h1>
        <p class="hero-sub">Calculate minimum square footage, standard clearspan tent dimensions, keynote risers, dance floors, whisper-generator kW loads, ballast warnings, and local metro permitting flags.</p>
      </div>
    </section>

    <section class="section" id="calculator" aria-labelledby="calc-heading">
      <div class="container">
        <div class="panel">
          <div class="section-header" style="margin-bottom: 14px;">
            <h2 id="calc-heading" style="margin: 0;">Interactive Production Spec Builder</h2>
            <span class="section-meta">IFC 400/700 SQ FT &bull; BALLAST &amp; POWER</span>
          </div>

          <div class="calc-grid">
            <div>
              <div class="form-group">
                <label class="field-label" for="calc-market">Select Metro for Link-Checked Warehouses</label>
                <select id="calc-market">
                  ${marketOptionsHtml}
                </select>
              </div>

              <div class="form-group">
                <label class="field-label" for="calc-guests-input">Guest Count (25 to 1,500)</label>
                <div class="range-row">
                  <label for="calc-guests-range" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);">Guest Count Slider</label>
                  <input id="calc-guests-range" type="range" min="25" max="1500" step="25" value="100">
                  <input id="calc-guests-input" type="number" min="25" max="1500" step="5" value="100">
                </div>
              </div>

              <div class="form-group">
                <label class="field-label" for="calc-layout">Floor Layout</label>
                <select id="calc-layout">
                  <option value="seated-rounds">Seated Rounds (60&quot; tables &bull; ~13.5 sq ft/guest)</option>
                  <option value="theater">Theater / Keynote Rows (~8 sq ft/guest)</option>
                  <option value="cocktail">Standing Cocktail / Brand Activation (~7 sq ft/guest)</option>
                  <option value="gala-stage-dance">Seated Gala + Stage + Dance Floor (~14 sq ft/guest)</option>
                </select>
              </div>

              <div class="form-group">
                <label class="field-label" for="calc-surface">Install Surface</label>
                <select id="calc-surface">
                  <option value="asphalt">Asphalt / Lot — requires concrete/water ballast</option>
                  <option value="grass">Grass / Park — staked</option>
                  <option value="rooftop">Rooftop / Venue Courtyard — check load &amp; elevator</option>
                </select>
              </div>

              <div class="form-group">
                <span class="field-label" style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:6px;">Production Infrastructure</span>
                <div class="checkbox-grid">
                  <label class="check-option" for="calc-stage">
                    <input id="calc-stage" type="checkbox" checked>
                    <span>Stage / Keynote Riser</span>
                  </label>
                  <label class="check-option" for="calc-dance">
                    <input id="calc-dance" type="checkbox">
                    <span>Dance Floor</span>
                  </label>
                  <label class="check-option" for="calc-lighting">
                    <input id="calc-lighting" type="checkbox" checked>
                    <span>Perimeter &amp; Bistro Lighting</span>
                  </label>
                  <label class="check-option" for="calc-generator">
                    <input id="calc-generator" type="checkbox">
                    <span>Whisper Generator Power</span>
                  </label>
                </div>
              </div>
            </div>

            <div class="spec-card" aria-live="polite">
              <div class="spec-kpis">
                <div class="kpi-box">
                  <div class="kpi-label">Minimum Footprint</div>
                  <div class="kpi-value" id="calc-sqft">1,626 sq ft min</div>
                </div>
                <div class="kpi-box">
                  <div class="kpi-label">Standard Tent Size</div>
                  <div class="kpi-value accent" id="calc-tent-size">30' &times; 60' (1,800 sq ft)</div>
                </div>
              </div>

              <div class="spec-list">
                <div class="spec-row">
                  <div class="spec-row-title">Recommended Stage</div>
                  <div class="mono" id="calc-stage-rec">8' &times; 16' at 16&quot; height (1 stair set + black skirting)</div>
                </div>
                <div class="spec-row">
                  <div class="spec-row-title">Dance Floor</div>
                  <div class="mono" id="calc-dance-rec">No dance floor selected</div>
                </div>
                <div class="spec-row">
                  <div class="spec-row-title">Power &amp; Lighting Spec</div>
                  <div class="mono" id="calc-power-rec">Venue house circuits (15A/20A standard)</div>
                </div>
                <div class="spec-row">
                  <div class="spec-row-title">Independent US Planning Estimate (Equip + Delivery/Install)</div>
                  <div class="kpi-value accent" id="calc-cost">$4,550 &ndash; $7,950</div>
                </div>
              </div>

              <div class="notice-box" id="calc-ballast">
                Asphalt / Concrete Lot: No staking allowed. Requires 400 lb water barrels or 500–2,000 lb concrete ballast blocks per tent leg.
              </div>
              <div class="notice-box" id="calc-permit">
                ${escapeHtml(defaultMarket.permitShortFlag)}
              </div>

              <div class="partner-calc-box" id="calc-partner-box" hidden></div>

              <div class="metro-cta-bar">
                <a class="btn btn-primary" id="calc-market-link" href="/${escapeHtml(defaultMarket.slug)}/">Browse ${defaultCount} Link-Checked ${escapeHtml(defaultMarket.shortName)} Warehouses &rarr;</a>
                <a class="btn btn-secondary" id="calc-market-advertise" href="/advertise/?market=${escapeHtml(defaultMarket.slug)}">${escapeHtml(defaultMarket.shortName)} Featured Slot ($${SITE_CONFIG.featuredMonthlyPrice}/mo)</a>
              </div>

              <p class="disclaimer">Independent planning estimate only—not a binding vendor quote. Regional union labor, overtime strikes, HVAC tonnage, PE-stamped wind drawings, and permitting fees change final bids.</p>

              <div class="btn-row">
                <button type="button" class="btn btn-primary" id="copy-spec-btn">Copy Spec to Clipboard</button>
                <button type="button" class="btn btn-secondary" id="rfq-toggle-btn" aria-expanded="true" aria-controls="rfq-drawer">Request Manual Match (Optional)</button>
              </div>
              <div class="status-msg" id="copy-spec-status" role="status"></div>
            </div>
          </div>

          <div class="rfq-panel" id="rfq-drawer">
            <h3>Request Manual Warehouse Match (Optional)</h3>
            <p class="vendor-notes" style="margin-bottom: 12px;">Fastest path: copy your spec above and email the local warehouses listed on your city page directly. If you prefer, submit below and our editorial desk will manually forward your spec to 2&ndash;3 matching local yards within 1 business day (we do not charge lead-broker commissions, and response times depend on individual warehouses).</p>
            <form action="${escapeHtml(SITE_CONFIG.RFQ_FORM_ENDPOINT)}" method="POST" class="rfq-grid" data-rfq-form="true">
              ${SITE_CONFIG.WEB3FORMS_ACCESS_KEY ? `<input type="hidden" name="access_key" value="${escapeHtml(SITE_CONFIG.WEB3FORMS_ACCESS_KEY)}">
              <input type="hidden" name="from_name" value="${escapeHtml(SITE_CONFIG.siteName)}">
              <input type="hidden" name="subject" value="New Event Staging Guide RFQ">` : ''}
              <input type="hidden" name="inquiryType" value="planner_rfq">
              <input type="hidden" id="rfq-market" name="market" value="${escapeHtml(defaultMarket.slug)}">
              <div class="hp-field" aria-hidden="true">
                <label for="rfq-hp">Leave this field empty</label>
                <input id="rfq-hp" name="website_url" type="text" tabindex="-1" autocomplete="off">
              </div>
              <div>
                <label class="field-label" for="rfq-name">Your Name</label>
                <input id="rfq-name" name="name" type="text" required placeholder="Alex Rivera">
              </div>
              <div>
                <label class="field-label" for="rfq-company">Company / Agency</label>
                <input id="rfq-company" name="company" type="text" required placeholder="Production Co. / Brand">
              </div>
              <div>
                <label class="field-label" for="rfq-date">Event Date</label>
                <input id="rfq-date" name="event_date" type="date" required>
              </div>
              <div>
                <label class="field-label" for="rfq-neighborhood">Venue / Neighborhood</label>
                <input id="rfq-neighborhood" name="venue_location" type="text" required placeholder="Downtown / Convention Center / Resort Lot">
              </div>
              <div class="rfq-full">
                <label class="field-label" for="rfq-contact">Email or Phone</label>
                <input id="rfq-contact" name="contact" type="text" required placeholder="producer@agency.com or (310) 000-0000">
              </div>
              <div class="rfq-full">
                <label class="field-label" for="rfq-spec">Auto-Filled Production Spec Summary</label>
                <textarea id="rfq-spec" name="spec_summary" rows="7" required></textarea>
              </div>
              <div class="rfq-full btn-row">
                <button type="submit" class="btn btn-primary">Send Spec to Editorial Desk</button>
                <a class="btn btn-secondary" href="/advertise/">Warehouse Owner? Join Free LA Pilot</a>
              </div>
              <div class="status-msg rfq-full" data-form-status role="status" aria-live="polite"></div>
            </form>
          </div>

          ${renderPartnerNote()}
        </div>
      </div>
    </section>

    <section class="section" id="sizing-reference">
      <div class="container">
        <div class="section-header">
          <h2 style="margin: 0;">Commercial Clearspan Tent, Stage &amp; Generator Quick-Reference</h2>
          <span class="section-meta">PLANNING BASELINES</span>
        </div>
        <div class="table-wrap" style="margin-bottom: 14px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Guest Count</th>
                <th>Seated Dining Sq Ft</th>
                <th>Typical Clearspan Size</th>
                <th>Modular Stage Size</th>
                <th>Whisper Generator</th>
                <th>Fire Permit Trigger</th>
              </tr>
            </thead>
            <tbody>
              <tr><td><strong>100 guests</strong></td><td>1,200–1,500 sq ft</td><td>30' &times; 50' / 40' &times; 40'</td><td>12' &times; 16' (192 sq ft)</td><td>25–45 kVA</td><td>Likely required (&gt;400/700 sq ft)</td></tr>
              <tr><td><strong>250 guests</strong></td><td>3,000–3,750 sq ft</td><td>40' &times; 100' / 50' &times; 80'</td><td>16' &times; 24' (384 sq ft)</td><td>70–100 kVA</td><td>Permit + NFPA 701 cert</td></tr>
              <tr><td><strong>500 guests</strong></td><td>6,000–7,500 sq ft</td><td>60' &times; 120' / 66' &times; 115'</td><td>20' &times; 32' (640 sq ft)</td><td>150–200 kVA</td><td>Permit + stamped drawings</td></tr>
              <tr><td><strong>1,000 guests</strong></td><td>12,000–15,000 sq ft</td><td>80' &times; 180' / 100' &times; 150'</td><td>24' &times; 40' (960 sq ft)</td><td>250–350 kVA</td><td>PE drawings + AHJ inspection</td></tr>
              <tr><td><strong>1,500 guests</strong></td><td>18,000–22,500 sq ft</td><td>100' &times; 210' / 130' &times; 175'</td><td>32' &times; 48' (1,536 sq ft)</td><td>400–500 kVA</td><td>PE drawings + exit plan</td></tr>
              <tr><td><strong>2,500 guests</strong></td><td>30,000–37,500 sq ft</td><td>130' &times; 260' / Multi-bay</td><td>40' &times; 60' (2,400 sq ft)</td><td>2 &times; 350–500 kVA</td><td>Multi-department review</td></tr>
            </tbody>
          </table>
        </div>
        <p class="vendor-notes">Note: Baselines allow 12–15 sq ft per seated dining guest plus circulation; cocktail receptions typically use 6–8 sq ft per guest. Always verify final footprints, ballast weight per leg, HVAC tonnage, and permitting with your local fire marshal (AHJ) and licensed tent engineer.</p>
      </div>
    </section>

    <section class="section" id="calc-faq" aria-labelledby="calc-faq-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="calc-faq-heading" style="margin: 0;">Event Tent, Stage &amp; Power Sizing FAQs</h2>
          <span class="section-meta">FIELD GUIDANCE</span>
        </div>
        <div class="faq-list">
          <article class="faq-item">
            <h3>How many square feet per guest do I need for a tented corporate event?</h3>
            <p>Plan 12–15 sq ft per guest for seated round-table dining, 6–8 sq ft for standing cocktail receptions, and 10–12 sq ft for theater seating—then add extra square footage for stages, bars, buffet lines, AV control (FOH), and ADA egress aisles.</p>
          </article>
          <article class="faq-item">
            <h3>When does a commercial tent require a fire marshal permit?</h3>
            <p>Under the International Fire Code (IFC), most US cities trigger permits at 400 sq ft for enclosed tents (with sidewalls) and 700 sq ft for open canopies. Some jurisdictions (such as LAFD, FDNY, and South Florida HVHZ) apply stricter wind-load or stamped engineering rules.</p>
          </article>
          <article class="faq-item">
            <h3>How much ballast do you need when staking into asphalt is prohibited?</h3>
            <p>Concrete jersey barriers, water barrels, or engineered block ballast depend on tent clearspan width, eave height, sidewalls, and local wind-speed ratings. Large clearspans routinely require 1,000–5,000+ lbs per leg—always follow the tent manufacturer&rsquo;s PE-stamped ballast chart.</p>
          </article>
          <article class="faq-item">
            <h3>What size whisper generator runs tent lighting, audio, catering, and HVAC?</h3>
            <p>A 25–45 kVA towable quiet generator covers small LED lighting and basic PA, while 150–350+ kVA units are typical once catering ovens, concert-grade audio/video, and package HVAC chillers are added. Balance loads across phases and confirm 4/0 Cam-Lok feeder distance.</p>
          </article>
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'How many square feet per guest do I need for a tented corporate event?',
          acceptedAnswer: { '@type': 'Answer', text: 'Plan 12–15 sq ft per guest for seated round-table dining, 6–8 sq ft for standing cocktail receptions, and 10–12 sq ft for theater seating—then add extra square footage for stages, bars, buffet lines, AV control (FOH), and ADA egress aisles.' },
        },
        {
          '@type': 'Question',
          name: 'When does a commercial tent require a fire marshal permit?',
          acceptedAnswer: { '@type': 'Answer', text: 'Under the International Fire Code (IFC), most US cities trigger permits at 400 sq ft for enclosed tents (with sidewalls) and 700 sq ft for open canopies. Some jurisdictions (such as LAFD, FDNY, and South Florida HVHZ) apply stricter wind-load or stamped engineering rules.' },
        },
        {
          '@type': 'Question',
          name: 'How much ballast do you need when staking into asphalt is prohibited?',
          acceptedAnswer: { '@type': 'Answer', text: 'Concrete jersey barriers, water barrels, or engineered block ballast depend on tent clearspan width, eave height, sidewalls, and local wind-speed ratings. Large clearspans routinely require 1,000–5,000+ lbs per leg—always follow the tent manufacturer\'s PE-stamped ballast chart.' },
        },
        {
          '@type': 'Question',
          name: 'What size whisper generator runs tent lighting, audio, catering, and HVAC?',
          acceptedAnswer: { '@type': 'Answer', text: 'A 25–45 kVA towable quiet generator covers small LED lighting and basic PA, while 150–350+ kVA units are typical once catering ovens, concert-grade audio/video, and package HVAC chillers are added. Balance loads across phases and confirm 4/0 Cam-Lok feeder distance.' },
        },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'National Event Tent, Stage & Power Sizing Calculator',
      url: `${SITE_URL}/calculator/`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      areaServed: {
        '@type': 'Country',
        name: 'United States',
      },
    },
  ];

  const inlineDataScript = `<script id="markets-data" type="application/json">\n${safeJsonForScript(marketsPayload)}\n  </script>`;

  return renderPageShell({
    metaTitle: 'Event Tent, Stage & Generator Sizing Calculator',
    metaDescription:
      'Free sizing calculator for clearspan tents, modular stages, dance floors, whisper generators, ballast warnings & 400/700 sq ft fire permit flags.',
    canonicalPath: '/calculator/',
    activePath: '/calculator/',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: true,
    inlineDataScript,
  });
}

function buildMarketPage(market, marketVendors, allMarkets, totalVendors, latestCheck) {
  const heroSlot = market.inventory?.metroHero || { available: true, partnerId: null };
  const heroPartner =
    !heroSlot.available && heroSlot.partnerId
      ? marketVendors.find((v) => v.id === heroSlot.partnerId) || null
      : null;

  const badgeById = new Map();
  if (heroPartner) {
    badgeById.set(heroPartner.id, 'Featured Metro Partner');
  }

  const ordered = [
    ...(heroPartner ? [heroPartner] : []),
    ...marketVendors.filter((v) => v.featured && (!heroPartner || v.id !== heroPartner.id)),
    ...marketVendors.filter((v) => !v.featured && (!heroPartner || v.id !== heroPartner.id)),
  ];

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: market.shortName, href: `/${market.slug}/` },
  ];

  const uniqueRegions = Array.from(new Set(ordered.map((v) => v.region))).sort();
  const presentCategories = CATEGORY_ORDER.filter((cat) =>
    ordered.some((v) => v.categories.includes(cat))
  );

  const featuredSlotHtml =
    heroSlot.available && !heroPartner
      ? renderFeaturedSlotCard(market.shortName, `/advertise/?market=${market.slug}`)
      : '';

  const rowsHtml = ordered
    .map((v) => {
      const phoneCell = v.phone
        ? `<a href="tel:${escapeHtml(v.phone.replace(/[^0-9+]/g, ''))}" class="mono">${escapeHtml(v.phone)}</a>`
        : '<span class="mono">See website</span>';
      return `<tr>
          <td><strong><a href="${escapeHtml(v.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(v.name)}</a></strong><div class="vendor-notes">${escapeHtml(v.foundedOrScale)}</div></td>
          <td>${escapeHtml(v.region)}</td>
          <td>${escapeHtml(v.address)}</td>
          <td>${phoneCell}</td>
          <td>${escapeHtml(v.capabilities.slice(0, 3).join('; '))}</td>
        </tr>`;
    })
    .join('\n        ');

  const laCategorySection =
    market.slug === 'los-angeles'
      ? `
    <section class="section" aria-labelledby="la-guides-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="la-guides-heading" style="margin: 0;">Los Angeles Technical Category Guides</h2>
          <span class="section-meta">DEEP-DIVE FIELD GUIDES</span>
        </div>
        <div class="cat-links-grid">
        ${LA_CATEGORY_PAGES.map((cat) => {
          const count = ordered.filter((v) => v.categories.includes(cat.key)).length;
          return `<a class="cat-link-card" href="/los-angeles/${cat.slug}/">
          <div class="mono" style="font-size:0.74rem;color:var(--accent);">${count} LINK-CHECKED WAREHOUSES</div>
          <h3 style="margin-top:4px;">${escapeHtml(CATEGORY_LABELS[cat.key] || cat.navLabel)}</h3>
          <p>${escapeHtml(cat.intro)}</p>
        </a>`;
        }).join('\n        ')}
        </div>
      </div>
    </section>`
      : '';

  const nearbyHtml = market.nearbyMarkets
    .map((slug) => allMarkets.find((m) => m.slug === slug))
    .filter(Boolean)
    .map((nm) => {
      const cnt = nm._count || 0;
      return `<a class="cat-link-card" href="/${nm.slug}/">
          <div class="mono" style="font-size:0.74rem;color:var(--accent);">${escapeHtml(nm.regionGroup.toUpperCase())} &bull; ${cnt} LINK-CHECKED</div>
          <h3 style="margin-top:4px;">${escapeHtml(nm.name)}</h3>
          <p>${escapeHtml(nm.conventionAnchors[0])}</p>
        </a>`;
    })
    .join('\n        ');

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">${escapeHtml(market.regionGroup.toUpperCase())} &bull; ${escapeHtml(market.stateName.toUpperCase())} &bull; ${ordered.length} LINK-CHECKED WAREHOUSES</p>
        <h1>${escapeHtml(market.shortName)} Event Staging, Clearspan Tent &amp; Rigging Rentals</h1>
        <p class="hero-sub">${escapeHtml(market.heroSummary)}</p>
        <div class="btn-row" style="margin-top: 16px;">
          <a class="btn btn-primary" href="/calculator/?market=${escapeHtml(market.slug)}">Open Sizing Calculator for ${escapeHtml(market.shortName)} &rarr;</a>
          <a class="btn btn-secondary" href="#directory">View ${ordered.length} Local Warehouses</a>
          <a class="btn btn-secondary" href="/advertise/?market=${escapeHtml(market.slug)}">Featured Slot &amp; Pilot</a>
        </div>
        <nav class="jump-nav" aria-label="Jump to section">
          <a href="#directory">Warehouses (${ordered.length})</a>
          <a href="#comparison">Quick Table</a>
          <a href="#logistics">Local Specs &amp; Union</a>
          <a href="#local-guide">Permits &amp; Ballast</a>
          <a href="#faq">FAQs (${market.faqs.length})</a>
          <a href="#nearby">Nearby Markets</a>
        </nav>
      </div>
    </section>

    <section class="section" id="directory" aria-labelledby="dir-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 id="dir-heading" style="margin-bottom: 4px;">Link-Checked ${escapeHtml(market.shortName)} Rental Warehouses</h2>
            <p class="vendor-notes">Every website link below was HTTP link-checked on <span class="mono">${escapeHtml(latestCheck)}</span> (automated URL check only&mdash;confirm inventory, pricing, and COI directly with each warehouse).</p>
          </div>
          <span class="section-meta" id="vendor-visible-count" data-market-label="${escapeHtml(market.shortName)}">${ordered.length} of ${ordered.length} link-checked ${escapeHtml(market.shortName)} warehouses</span>
        </div>

        <div class="filter-bar">
          <div class="filter-pills" role="group" aria-label="Filter by equipment category">
            <button type="button" class="pill-btn active" data-filter-category="all" aria-pressed="true">All (${ordered.length})</button>
            ${presentCategories
              .map(
                (cat) =>
                  `<button type="button" class="pill-btn" data-filter-category="${escapeHtml(cat)}" aria-pressed="false">${escapeHtml(CATEGORY_LABELS[cat] || cat)}</button>`
              )
              .join('\n            ')}
          </div>

          <div class="filter-controls">
            <div>
              <label class="field-label" for="filter-region">${escapeHtml(market.shortName)} Area / Corridor</label>
              <select id="filter-region">
                <option value="all">All Areas</option>
                ${uniqueRegions.map((r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`).join('\n                ')}
              </select>
            </div>
            <div>
              <label class="field-label" for="filter-search">Search Warehouses &amp; Capabilities</label>
              <input id="filter-search" type="search" placeholder="Search clearspan, truss, staging, rigging, generator...">
            </div>
          </div>
        </div>

        <div class="table-wrap" id="comparison" style="margin-bottom: 18px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Warehouse</th>
                <th>Area</th>
                <th>Address</th>
                <th>Phone</th>
                <th>Core Capabilities</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <div class="vendor-grid" id="vendor-grid">
          ${featuredSlotHtml}
          ${ordered.map((v) => renderVendorCard(v, badgeById.get(v.id) || null)).join('\n          ')}
        </div>
        <p id="vendor-empty-state" class="panel vendor-notes" hidden>No ${escapeHtml(market.shortName)} warehouses match the active filter combination. Reset category, area, or search text to view all ${ordered.length} listings.</p>
      </div>
    </section>

    <section class="section" id="logistics" aria-labelledby="logistics-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="logistics-heading" style="margin: 0;">${escapeHtml(market.shortName)} Production Specs &amp; Union Logistics</h2>
          <a href="/permits/" class="section-meta">COMPARE ALL ${allMarkets.length} CITIES &rarr;</a>
        </div>
        <div class="specs-grid">
          <div class="spec-kv">
            <div class="spec-kv-label">Fire Marshal / AHJ Authority</div>
            <div class="spec-kv-value">${escapeHtml(market.localLogistics.ahjAuthority)}</div>
          </div>
          <div class="spec-kv">
            <div class="spec-kv-label">Typical Permit Lead Time</div>
            <div class="spec-kv-value">${escapeHtml(market.localLogistics.permitLeadTime)}</div>
          </div>
          <div class="spec-kv">
            <div class="spec-kv-label">Peak Booking Crunch Seasons</div>
            <div class="spec-kv-value">${escapeHtml(market.localLogistics.peakSeasons)}</div>
          </div>
          <div class="spec-kv">
            <div class="spec-kv-label">Ballast &amp; Wind Summary</div>
            <div class="spec-kv-value">${escapeHtml(market.localLogistics.ballastAndWindSummary)}</div>
          </div>
        </div>
        <div class="guide-block">
          <h3>Convention Dock, Drayage &amp; Union Crew Notes</h3>
          <p>${escapeHtml(market.localLogistics.unionAndDockNotes)}</p>
          <p style="margin-top: 10px;"><a href="/permits/">Compare all ${allMarkets.length} US city tent permit thresholds &rarr;</a></p>
        </div>
      </div>
    </section>

    <section class="section" id="local-guide" aria-labelledby="local-guide-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="local-guide-heading" style="margin: 0;">${escapeHtml(market.shortName)} Production, Ballast &amp; Permitting Guide</h2>
          <span class="section-meta">LOCAL AHJ &amp; LOGISTICS REFERENCE</span>
        </div>
        <div class="guide-grid">
          <article class="guide-block">
            <h3>Primary Convention Centers &amp; Outdoor Zones</h3>
            <ul class="cap-list">
              ${market.conventionAnchors.map((a) => `<li>${escapeHtml(a)}</li>`).join('\n              ')}
            </ul>
          </article>
          <article class="guide-block">
            <h3>Weather, Wind-Load &amp; Ballast Engineering</h3>
            <p>${escapeHtml(market.weatherAndBallastNotes)}</p>
          </article>
          <article class="guide-block">
            <h3>Fire Marshal &amp; Tent Permitting Thresholds</h3>
            <p>${escapeHtml(market.permittingOverview)}</p>
          </article>
          <article class="guide-block">
            <h3>Industrial Warehouse &amp; Dispatch Corridors</h3>
            <ul class="cap-list">
              ${market.warehouseCorridors.map((c) => `<li>${escapeHtml(c)}</li>`).join('\n              ')}
            </ul>
          </article>
        </div>
      </div>
    </section>
    ${laCategorySection}

    <section class="section" id="faq" aria-labelledby="faq-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="faq-heading" style="margin: 0;">${escapeHtml(market.shortName)} Event Production FAQs</h2>
          <span class="section-meta">LOCAL PERMITTING &amp; DISPATCH</span>
        </div>
        <div class="faq-list">
          ${market.faqs
            .map(
              (f) => `<article class="faq-item">
          <h3>${escapeHtml(f.q)}</h3>
          <p>${escapeHtml(f.a)}</p>
        </article>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>

    <section class="section" id="nearby" aria-labelledby="nearby-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="nearby-heading" style="margin: 0;">Nearby &amp; Regional Event Markets</h2>
          <a href="/#markets" class="section-meta">ALL ${allMarkets.length} US MARKETS &rarr;</a>
        </div>
        <div class="cat-links-grid">
          ${nearbyHtml}
        </div>
        ${renderPartnerNote()}
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: market.metaTitle,
      url: `${SITE_URL}/${market.slug}/`,
      description: market.metaDescription,
      dateModified: latestCheck,
      inLanguage: 'en-US',
      about: `Commercial event staging, clearspan tent, and rigging rentals in ${market.name}`,
      areaServed: {
        '@type': 'City',
        name: market.shortName,
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: `${market.name} Link-Checked Event Staging, Tent & Rigging Warehouses`,
      numberOfItems: ordered.length,
      itemListElement: ordered.map((v, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'LocalBusiness',
          name: v.name,
          url: v.website,
          ...(v.phone ? { telephone: v.phone } : {}),
          address: {
            '@type': 'PostalAddress',
            streetAddress: v.address,
            addressRegion: market.state,
            addressCountry: 'US',
          },
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: market.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    },
  ];

  return renderPageShell({
    metaTitle: market.metaTitle,
    metaDescription: market.metaDescription,
    canonicalPath: `/${market.slug}/`,
    activePath: `/${market.slug}/`,
    jsonLdBlocks,
    bodyHtml,
    markets: allMarkets,
    totalVendors,
    latestCheck,
    includeAppScript: true,
  });
}

function buildLaCategoryPage(cat, laMarket, laVendors, allMarkets, totalVendors, latestCheck) {
  const matching = laVendors.filter((v) => v.categories.includes(cat.key));
  const catSlot = laMarket?.inventory?.categories?.[cat.slug] || { available: true, partnerId: null };
  const heroSlot = laMarket?.inventory?.metroHero || { available: true, partnerId: null };
  const catPartner =
    !catSlot.available && catSlot.partnerId
      ? matching.find((v) => v.id === catSlot.partnerId) || null
      : null;
  const heroPartner =
    !heroSlot.available && heroSlot.partnerId && (!catPartner || catPartner.id !== heroSlot.partnerId)
      ? matching.find((v) => v.id === heroSlot.partnerId) || null
      : null;

  const badgeById = new Map();
  if (catPartner) badgeById.set(catPartner.id, 'Featured Category Partner');
  if (heroPartner) badgeById.set(heroPartner.id, 'Featured Metro Partner');

  const pinnedIds = new Set(badgeById.keys());
  const ordered = [
    ...(catPartner ? [catPartner] : []),
    ...(heroPartner ? [heroPartner] : []),
    ...matching.filter((v) => v.featured && !pinnedIds.has(v.id)),
    ...matching.filter((v) => !v.featured && !pinnedIds.has(v.id)),
  ];

  const openSlotCard = catSlot.available
    ? renderFeaturedSlotCard(`Los Angeles ${cat.navLabel}`, `/advertise/?market=los-angeles&category=${cat.slug}`)
    : '';

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Los Angeles', href: '/los-angeles/' },
    { label: cat.navLabel, href: `/los-angeles/${cat.slug}/` },
  ];

  const rowsHtml = ordered
    .map((v) => {
      const phoneCell = v.phone
        ? `<a href="tel:${escapeHtml(v.phone.replace(/[^0-9+]/g, ''))}" class="mono">${escapeHtml(v.phone)}</a>`
        : '<span class="mono">See website</span>';
      return `<tr>
          <td><strong><a href="${escapeHtml(v.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(v.name)}</a></strong><div class="vendor-notes">${escapeHtml(v.foundedOrScale)}</div></td>
          <td>${escapeHtml(v.region)}</td>
          <td>${escapeHtml(v.address)}</td>
          <td>${phoneCell}</td>
          <td>${escapeHtml(v.capabilities.slice(0, 3).join('; '))}</td>
        </tr>`;
    })
    .join('\n        ');

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">${escapeHtml(cat.eyebrow)}</p>
        <h1>${escapeHtml(cat.h1)}</h1>
        <p class="hero-sub">${escapeHtml(cat.intro)}</p>
        <div class="btn-row" style="margin-top: 14px;">
          <a class="btn btn-primary" href="/calculator/?market=los-angeles">Open Sizing Calculator &rarr;</a>
          <a class="btn btn-secondary" href="/los-angeles/">All ${laVendors.length} LA Warehouses</a>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="cat-vendors-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="cat-vendors-heading" style="margin: 0;">Link-Checked LA Warehouses (${matching.length})</h2>
          <span class="section-meta">HTTP LINK CHECK &bull; ${escapeHtml(latestCheck)}</span>
        </div>

        <div class="table-wrap" id="comparison" style="margin-bottom: 18px;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Warehouse</th>
                <th>Region</th>
                <th>Address</th>
                <th>Phone</th>
                <th>Core Capabilities</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <div class="vendor-grid">
          ${openSlotCard}
          ${ordered.map((v) => renderVendorCard(v, badgeById.get(v.id) || null)).join('\n          ')}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="cat-guide-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="cat-guide-heading" style="margin: 0;">Los Angeles Field Production Notes</h2>
          <span class="section-meta">TECHNICAL SPECS &amp; COMPLIANCE</span>
        </div>
        <div class="guide-grid">
          ${cat.guideSections
            .map(
              (s) => `<article class="guide-block">
          <h3>${escapeHtml(s.heading)}</h3>
          ${s.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n          ')}
        </article>`
            )
            .join('\n          ')}
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="cat-faq-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="cat-faq-heading" style="margin: 0;">Frequently Asked Questions</h2>
          <span class="section-meta">LA COUNTY B2B RENTALS</span>
        </div>
        <div class="faq-list">
          ${cat.faqs
            .map(
              (f) => `<article class="faq-item">
          <h3>${escapeHtml(f.q)}</h3>
          <p>${escapeHtml(f.a)}</p>
        </article>`
            )
            .join('\n          ')}
        </div>
        ${renderPartnerNote()}
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: cat.metaTitle,
      url: `${SITE_URL}/los-angeles/${cat.slug}/`,
      description: cat.metaDescription,
      dateModified: latestCheck,
      inLanguage: 'en-US',
      about: cat.title,
      areaServed: {
        '@type': 'City',
        name: 'Los Angeles',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: cat.title,
      numberOfItems: ordered.length,
      itemListElement: ordered.map((v, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'LocalBusiness',
          name: v.name,
          url: v.website,
          ...(v.phone ? { telephone: v.phone } : {}),
          address: {
            '@type': 'PostalAddress',
            streetAddress: v.address,
            addressRegion: 'CA',
            addressCountry: 'US',
          },
        },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: cat.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    },
  ];

  return renderPageShell({
    metaTitle: cat.metaTitle,
    metaDescription: cat.metaDescription,
    canonicalPath: `/los-angeles/${cat.slug}/`,
    activePath: '/los-angeles/',
    jsonLdBlocks,
    bodyHtml,
    markets: allMarkets,
    totalVendors,
    latestCheck,
    includeAppScript: false,
  });
}

function buildAdvertisePage(markets, totalVendors, latestCheck) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Advertise', href: '/advertise/' },
  ];

  const heroTier = ADVERTISING_CONFIG.tiers.hero;
  const catTier = ADVERTISING_CONFIG.tiers.category;
  const defaultMarket = markets[0];
  const defaultHeroOpen = Boolean(defaultMarket.inventory?.metroHero?.available);

  const marketOptionsHtml = markets
    .map((m) => `<option value="${escapeHtml(m.slug)}">${escapeHtml(m.name)}</option>`)
    .join('\n                  ');

  const categoryOptionsHtml = CATEGORY_SLOTS.map(
    (c) => `<option value="${escapeHtml(c.slug)}">${escapeHtml(c.label)}</option>`
  ).join('\n                  ');

  const initialAvailHtml = [
    { label: `${defaultMarket.shortName} Metro Hero ($${heroTier.monthlyPrice}/mo)`, open: defaultHeroOpen },
    ...CATEGORY_SLOTS.map((c) => ({
      label: c.label,
      open: Boolean(defaultMarket.inventory?.categories?.[c.slug]?.available),
    })),
  ]
    .map(
      (item) => `<div class="avail-pill">
              <div class="avail-pill-label">${escapeHtml(item.label)}</div>
              <div class="avail-pill-status ${item.open ? 'open' : 'claimed'}">${item.open ? 'OPEN (1 of 1)' : 'CLAIMED'}</div>
            </div>`
    )
    .join('\n            ');

  const slotRowsHtml = markets
    .map((m) => {
      const heroOpen = Boolean(m.inventory?.metroHero?.available);
      const openCats = CATEGORY_SLOTS.filter((c) => m.inventory?.categories?.[c.slug]?.available).length;
      return `<tr>
          <td><a href="/${m.slug}/"><strong>${escapeHtml(m.name)}</strong></a></td>
          <td>${escapeHtml(m.regionGroup)}</td>
          <td><span class="badge ${heroOpen ? 'verified' : ''}">${heroOpen ? `OPEN &mdash; $${heroTier.monthlyPrice}/mo` : 'CLAIMED'}</span></td>
          <td class="mono">${openCats} of ${CATEGORY_SLOTS.length} open ($${catTier.monthlyPrice}/mo)</td>
        </tr>`;
    })
    .join('\n              ');

  const faqs = [
    {
      q: 'What is the difference between Metro Hero ($199/mo) and Category Featured ($149/mo)?',
      a: 'Metro Hero locks in the single pinned partner slot at the top of a city hub page and inside the national sizing calculator when producers pick that metro. Category Featured pins your warehouse #1 for one specific equipment category in that metro.',
    },
    {
      q: 'How does physical warehouse verification work?',
      a: 'Within 1 business day of reservation or checkout, we verify your operating yard address, active website, commercial inventory, and B2B COI capability. Lead brokers and non-stocking middlemen are declined and refunded immediately.',
    },
    {
      q: 'Are there long-term contracts or per-lead commissions?',
      a: 'No. Monthly plans are flat-rate and cancel anytime with zero per-lead fees or commission cuts. Annual billing gives 2 months free—saving $398/yr on Metro Hero and $298/yr on Category Featured.',
    },
    {
      q: 'How are direct RFQs routed to Featured Partners?',
      a: 'Every Featured Partner card displays a direct outbound link to your website and a click-to-call dispatch phone number. Specs submitted through /calculator/ for your metro route straight to your contact email without broker markups.',
    },
  ];

  const advertisePayload = {
    advertising: ADVERTISING_CONFIG,
    categorySlots: CATEGORY_SLOTS,
    markets: markets.map((m) => ({
      slug: m.slug,
      name: m.name,
      shortName: m.shortName,
      inventory: m.inventory,
    })),
  };

  const inlineDataScript = `<script id="advertise-data" type="application/json">\n${safeJsonForScript(advertisePayload)}\n  </script>`;

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">TWO-TIER B2B PLACEMENT &bull; 1/1 EXCLUSIVITY PER METRO</p>
        <h1>Featured Warehouse Slots ($${heroTier.monthlyPrice}/mo Hero &bull; $${catTier.monthlyPrice}/mo Category)</h1>
        <p class="hero-sub">Claim exclusive pinned placement across our ${markets.length}-market US corporate event staging, tent, rigging, and AV directory. Direct outbound RFQs, zero lead-broker commissions, cancel anytime.</p>
      </div>
    </section>

    <section class="section" aria-labelledby="slots-heading">
      <div class="container">
        <div class="panel" style="margin-bottom: 22px;">
          <h2 id="slots-heading" style="margin-bottom: 12px;">Check Live Metro Slot Availability</h2>
          <div class="adv-controls-bar">
            <div>
              <label class="field-label" for="adv-market">Select Metro Market (${markets.length} Markets)</label>
              <select id="adv-market">
                ${marketOptionsHtml}
              </select>
            </div>
            <div>
              <span class="field-label" style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:6px;">Billing Cycle</span>
              <div class="billing-toggle" role="group" aria-label="Billing cycle">
                <button type="button" class="billing-btn active" data-billing="monthly" aria-pressed="true">Monthly</button>
                <button type="button" class="billing-btn" data-billing="annual" aria-pressed="false">Annual (2 Months Free)</button>
              </div>
            </div>
          </div>

          <div class="avail-matrix" id="adv-availability" aria-live="polite">
            ${initialAvailHtml}
          </div>
        </div>

        <div class="tier-grid">
          <article class="tier-card tier-hero">
            <div class="tier-card-top">
              <span class="badge slot">Tier 1 &bull; Metro Exclusivity</span>
              <span class="badge verified" id="hero-status">${defaultHeroOpen ? 'OPEN (1 of 1)' : 'CLAIMED'}</span>
            </div>
            <h2>${escapeHtml(heroTier.name)}</h2>
            <div class="price-figure"><span id="hero-price">$${heroTier.monthlyPrice}</span><span id="hero-period" style="font-size:0.95rem;color:var(--muted);font-weight:400;"> / month flat</span></div>
            <p class="tier-savings" id="hero-savings">Or $${heroTier.annualPrice.toLocaleString('en-US')}/yr (save $${heroTier.annualSavings}/yr)</p>
            <ul class="cap-list" style="margin-bottom: 16px;">
              <li>1/1 metro exclusivity — never shared with competing yards in your city.</li>
              <li>Pinned #1 above standard directory rows on your <code>/[city]/</code> hub.</li>
              <li>Highlighted Featured Metro Partner recommendation inside <code>/calculator/</code> when producers pick your metro.</li>
              <li>Direct outbound website link, click-to-call dispatch phone, and direct RFQ forwarding.</li>
              <li>Zero lead-broker commissions; monthly automated HTTP health verification.</li>
            </ul>
            <div class="tier-cta-wrap">
              <a class="btn btn-primary" id="hero-cta" href="#reserve">Reserve ${escapeHtml(defaultMarket.shortName)} Hero ($${heroTier.monthlyPrice}/mo) &rarr;</a>
            </div>
          </article>

          <article class="tier-card">
            <div class="tier-card-top">
              <span class="badge">Tier 2 &bull; Category Exclusivity</span>
              <span class="badge verified" id="cat-status">OPEN (1 of 1)</span>
            </div>
            <h2>${escapeHtml(catTier.name)}</h2>
            <div class="price-figure"><span id="cat-price">$${catTier.monthlyPrice}</span><span id="cat-period" style="font-size:0.95rem;color:var(--muted);font-weight:400;"> / month flat</span></div>
            <p class="tier-savings" id="cat-savings">Or $${catTier.annualPrice.toLocaleString('en-US')}/yr (save $${catTier.annualSavings}/yr)</p>
            <div class="form-group">
              <label class="field-label" for="adv-category">Equipment Category Slot</label>
              <select id="adv-category">
                ${categoryOptionsHtml}
              </select>
            </div>
            <ul class="cap-list" style="margin-bottom: 16px;">
              <li>1/1 exclusivity for one equipment category inside your chosen metro.</li>
              <li>Pinned #1 for that category view with a highlighted capability badge.</li>
              <li>Direct outbound click-through to your commercial quote page and phone line.</li>
              <li>Monthly HTTP health monitoring and zero per-lead markup fees.</li>
            </ul>
            <div class="tier-cta-wrap">
              <a class="btn btn-secondary" id="cat-cta" href="#reserve">Reserve Category Slot ($${catTier.monthlyPrice}/mo) &rarr;</a>
            </div>
          </article>
        </div>

        <section style="margin-bottom: 28px;" aria-labelledby="preview-heading">
          <div class="section-header">
            <h2 id="preview-heading" style="margin: 0;">Live Placement Preview</h2>
            <span class="section-meta">HOW YOUR PINNED CARD APPEARS</span>
          </div>
          <div class="preview-frame">
            <article class="vendor-card featured-card">
              <div class="vendor-top">
                <div>
                  <h3 class="vendor-name">Your Commercial Warehouse Name</h3>
                </div>
                <span class="badge verified">Featured Metro Partner</span>
              </div>
              <div class="vendor-meta">
                <div><strong>Address:</strong> Verified Physical Yard / Dock Address in Target Metro</div>
                <div><strong>Phone:</strong> <span class="mono">Click-to-call dispatch line</span> &bull; <strong>Area:</strong> Primary Industrial Corridor</div>
                <div><strong>Scale / History:</strong> Operating year, fleet size &amp; COI capability</div>
              </div>
              <ul class="cap-list">
                <li>Clearspan aluminum structures with PE-stamped wind drawings</li>
                <li>Modular staging decks, ADA ramps, and concrete ballast delivery</li>
                <li>24/7 commercial load-in and COI issuance for corporate venues</li>
              </ul>
              <p class="vendor-notes">Pinned #1 above standard directory rows with direct outbound website links and zero broker rerouting.</p>
              <div class="vendor-footer">
                <div class="tag-row">
                  <span class="badge">Clearspan &amp; Frame Tents</span>
                  <span class="badge">Modular Staging &amp; Decks</span>
                </div>
                <span class="mono" style="color: var(--verified);">HTTP 200 &bull; ${escapeHtml(latestCheck)}</span>
              </div>
            </article>
          </div>
        </section>

        <section style="margin-bottom: 28px;" aria-labelledby="terms-heading">
          <div class="section-header">
            <h2 id="terms-heading" style="margin: 0;">3-Step Warehouse Verification &amp; Activation</h2>
            <span class="section-meta">1 BUSINESS DAY REVIEW &bull; NO BROKERS</span>
          </div>
          <div class="steps-grid">
            <article class="step-card">
              <div class="step-num">STEP 01</div>
              <h3>Reserve Your Metro Slot</h3>
              <p class="vendor-notes">Select your metro, tier, and billing cycle, then click Reserve above for instant Stripe checkout&mdash;or use the form below for invoicing or LA pilot questions.</p>
            </article>
            <article class="step-card">
              <div class="step-num">STEP 02</div>
              <h3>1-Business-Day Yard Verification</h3>
              <p class="vendor-notes">We confirm your physical commercial warehouse, active website, and B2B COI capability. Lead brokers and non-stocking middlemen are refunded immediately.</p>
            </article>
            <article class="step-card">
              <div class="step-num">STEP 03</div>
              <h3>Go Live Pinned #1</h3>
              <p class="vendor-notes">Your warehouse pins #1 with a Featured Partner badge and receives direct calculator RFQs. Monthly plans cancel anytime with zero exit penalties.</p>
            </article>
          </div>
        </section>

        <div class="panel" id="reserve" style="margin-bottom: 28px;">
          <h2>Fast-Track Slot Reservation</h2>
          <p class="notice-box neutral" style="margin-bottom: 14px;"><strong>Founding Los Angeles Warehouse Pilot:</strong> Los Angeles commercial rental yards can request a free 60-day lead trial before paying anything&mdash;just note &ldquo;LA 60-day pilot&rdquo; with your warehouse name below.</p>
          <p class="vendor-notes" style="margin-bottom: 16px;">Prefer to confirm warehouse eligibility, request an invoice, or ask about a founding LA pilot before checking out via Stripe above? Submit your yard details below&mdash;zero obligation.</p>
          <form action="${escapeHtml(SITE_CONFIG.RFQ_FORM_ENDPOINT)}" method="POST" class="rfq-grid" data-rfq-form="true">
            ${SITE_CONFIG.WEB3FORMS_ACCESS_KEY ? `<input type="hidden" name="access_key" value="${escapeHtml(SITE_CONFIG.WEB3FORMS_ACCESS_KEY)}">
            <input type="hidden" name="from_name" value="${escapeHtml(SITE_CONFIG.siteName)}">
            <input type="hidden" name="subject" value="New Featured Warehouse Slot Reservation">` : ''}
            <input type="hidden" name="inquiryType" value="featured-slot">
            <div class="hp-field" aria-hidden="true">
              <label for="feat-hp">Leave this field empty</label>
              <input id="feat-hp" name="website_url" type="text" tabindex="-1" autocomplete="off">
            </div>
            <div>
              <label class="field-label" for="feat-market">Target Metro Market</label>
              <select id="feat-market" name="market" required>
                ${marketOptionsHtml}
              </select>
            </div>
            <div>
              <label class="field-label" for="feat-tier">Placement Tier</label>
              <select id="feat-tier" name="tier" required>
                <option value="metro-hero">Exclusive Metro Hero ($${heroTier.monthlyPrice}/mo | $${heroTier.annualPrice.toLocaleString('en-US')}/yr)</option>
                <option value="category-featured">Category Featured ($${catTier.monthlyPrice}/mo | $${catTier.annualPrice.toLocaleString('en-US')}/yr)</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="feat-billing">Billing Cycle</label>
              <select id="feat-billing" name="billing_cycle" required>
                <option value="monthly">Monthly (Cancel anytime)</option>
                <option value="annual">Annual (2 months free)</option>
              </select>
            </div>
            <div>
              <label class="field-label" for="feat-category">Equipment Category (for Category Tier)</label>
              <select id="feat-category" name="primary_category" required>
                ${categoryOptionsHtml}
              </select>
            </div>
            <div>
              <label class="field-label" for="feat-company">Warehouse / Company Name</label>
              <input id="feat-company" name="warehouse_name" type="text" required placeholder="Exact legal or DBA name">
            </div>
            <div>
              <label class="field-label" for="feat-url">Warehouse Website URL</label>
              <input id="feat-url" name="warehouse_url" type="url" required placeholder="https://yourwarehouse.com">
            </div>
            <div class="rfq-full">
              <label class="field-label" for="feat-email">Dispatch / RFQ Contact Email</label>
              <input id="feat-email" name="contact_email" type="email" required placeholder="quotes@yourwarehouse.com">
            </div>
            <div class="rfq-full btn-row">
              <button type="submit" class="btn btn-primary">Submit Slot Reservation &rarr;</button>
              <a class="btn btn-secondary" href="/#markets">Browse All ${markets.length} Markets</a>
            </div>
            <div class="status-msg rfq-full" data-form-status role="status" aria-live="polite"></div>
          </form>
        </div>

        <section style="margin-bottom: 28px;" aria-labelledby="slot-table-heading">
          <div class="section-header">
            <h2 id="slot-table-heading" style="margin:0;">Slot Inventory Across All ${markets.length} Markets</h2>
            <span class="section-meta">1 HERO &bull; ${CATEGORY_SLOTS.length} CATEGORIES PER METRO</span>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Metro Market</th>
                  <th>Region</th>
                  <th>Metro Hero ($${heroTier.monthlyPrice}/mo)</th>
                  <th>Category Slots ($${catTier.monthlyPrice}/mo)</th>
                </tr>
              </thead>
              <tbody>
                ${slotRowsHtml}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="adv-faq-heading">
          <div class="section-header">
            <h2 id="adv-faq-heading" style="margin: 0;">Partner Placement FAQs</h2>
            <span class="section-meta">ELIGIBILITY &amp; BILLING</span>
          </div>
          <div class="faq-list">
            ${faqs
              .map(
                (f) => `<article class="faq-item">
              <h3>${escapeHtml(f.q)}</h3>
              <p>${escapeHtml(f.a)}</p>
            </article>`
              )
              .join('\n            ')}
          </div>
          ${renderPartnerNote()}
        </section>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Advertise — Two-Tier Featured Warehouse Slots | ${SITE_CONFIG.siteName}`,
      url: `${SITE_URL}/advertise/`,
      description: `Reserve an exclusive $${heroTier.monthlyPrice}/mo Metro Hero or $${catTier.monthlyPrice}/mo Category Featured warehouse slot across ${markets.length} US corporate event markets.`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    },
  ];

  return renderPageShell({
    metaTitle: `Featured Warehouse Slots ($${heroTier.monthlyPrice}/mo) & Free LA Pilot`,
    metaDescription: `Reserve 1/1 Metro Hero ($${heroTier.monthlyPrice}/mo) or Category ($${catTier.monthlyPrice}/mo) placement across ${markets.length} US event markets, or apply for the free LA pilot.`,
    canonicalPath: '/advertise/',
    activePath: '/advertise/',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: true,
    inlineDataScript,
  });
}

function buildAdvertiseWelcomePage(markets, totalVendors, latestCheck) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Advertise', href: '/advertise/' },
    { label: 'Welcome', href: '/advertise/welcome/' },
  ];

  const bodyHtml = `
    <section class="hero">
      <div class="container" style="max-width: 760px;">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">PARTNER ONBOARDING &bull; NEXT STEPS</p>
        <h1>Reservation Confirmed &mdash; Verification Underway</h1>
        <p class="hero-sub">Thank you for reserving a Featured Warehouse slot on ${escapeHtml(SITE_CONFIG.siteName)}. We verify every physical commercial yard within 1 business day before pinning your card live.</p>
      </div>
    </section>

    <section class="section">
      <div class="container" style="max-width: 760px;">
        <div class="panel">
          <h2>What Happens Next</h2>
          <ul class="cap-list" style="margin-bottom: 18px;">
            <li><strong>Step 1 &mdash; Physical Yard Check (1 Business Day):</strong> We confirm your operating warehouse address, website HTTP status, and commercial event inventory. Lead brokers or non-stocking middlemen are refunded in full.</li>
            <li><strong>Step 2 &mdash; Dispatch &amp; Capability Details:</strong> Reply to your confirmation email if you want a custom dispatch phone number, 3&ndash;5 bullet capabilities, or preferred equipment category highlighted.</li>
            <li><strong>Step 3 &mdash; Live Pin &amp; RFQ Routing:</strong> Once verified, your slot switches to <strong>CLAIMED</strong>, pins #1 above standard directory rows, and routes direct specs from <code>/calculator/</code> straight to your inbox.</li>
          </ul>
          <p class="vendor-notes" style="margin-bottom: 18px;">Need to update billing or cancel a monthly subscription? Use the self-serve Stripe billing link included on your receipt at any time.</p>
          <div class="btn-row">
            <a class="btn btn-primary" href="/">Return to National Index &rarr;</a>
            <a class="btn btn-secondary" href="/advertise/">Back to Slot Availability</a>
          </div>
          ${renderPartnerNote()}
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Partner Onboarding — ${SITE_CONFIG.siteName}`,
      url: `${SITE_URL}/advertise/welcome/`,
      description: `Post-checkout onboarding and 1-business-day physical warehouse verification steps for ${SITE_CONFIG.siteName} Featured Partners.`,
    },
  ];

  return renderPageShell({
    metaTitle: `Welcome Partner | ${SITE_CONFIG.siteName}`,
    metaDescription: `Post-checkout onboarding and verification checklist for Featured Warehouse Partners on ${SITE_CONFIG.siteName}.`,
    canonicalPath: '/advertise/welcome/',
    activePath: '/advertise/',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: false,
    robotsMeta: 'noindex, nofollow',
  });
}

function buildAboutPage(markets, totalVendors, latestCheck) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about/' },
  ];

  const bodyHtml = `
    <section class="hero">
      <div class="container" style="max-width: 780px;">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">ABOUT THE DIRECTORY &bull; BUILT IN LOS ANGELES</p>
        <h1>About Event Staging Guide</h1>
        <p class="hero-sub">An independent reference index built in Los Angeles for corporate event planners, producers, and production managers comparing commercial tent, staging, rigging, and AV rental warehouses.</p>
      </div>
    </section>

    <section class="section">
      <div class="container" style="max-width: 780px;">
        <div class="panel">
          <h2>What &ldquo;Link-Checked&rdquo; Means</h2>
          <p>We currently index ${totalVendors} commercial rental companies across ${markets.length} US metros. Once a month, an automated script checks that each listed website URL loads cleanly (HTTP 200&ndash;399). Automated link checks do <strong>not</strong> confirm warehouse inventory, equipment certifications, insurance limits, or live phone lines—always confirm those details directly with the company before booking.</p>

          <h2 style="margin-top: 22px;">Editorial Independence &amp; Direct Links</h2>
          <p>Standard listings are free, link directly to the operating company&rsquo;s own website, and carry zero lead-broker commissions. Sizing estimates in our calculator are independent planning ranges—not binding vendor quotes, stamped structural drawings, or official Fire Marshal approvals.</p>

          <h2 style="margin-top: 22px;">Corrections &amp; Removals</h2>
          <p>Spot a wrong website URL, closed yard, or outdated phone number? Send a quick note via our <a href="/contact/">Contact page</a> and we will update or remove the listing promptly.</p>

          <p class="vendor-notes" style="margin-top: 18px;">Last automated link check: <span class="mono">${escapeHtml(latestCheck)}</span>.</p>
          ${renderPartnerNote()}
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: `About — ${SITE_CONFIG.siteName}`,
      url: `${SITE_URL}/about/`,
      description: `How ${SITE_CONFIG.siteName} compiles and link-checks commercial event staging, tent, rigging, and AV warehouse listings.`,
    },
  ];

  return renderPageShell({
    metaTitle: `About & Link-Check Policy | ${SITE_CONFIG.siteName}`,
    metaDescription: `About ${SITE_CONFIG.siteName}: an independent Los Angeles-built event staging and tent warehouse index explaining monthly HTTP link checks and editorial policy.`,
    canonicalPath: '/about/',
    activePath: '/about/',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: false,
  });
}

function buildContactPage(markets, totalVendors, latestCheck) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Contact', href: '/contact/' },
  ];

  const bodyHtml = `
    <section class="hero">
      <div class="container" style="max-width: 780px;">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">LISTING UPDATES &bull; LA PILOT &bull; CORRECTIONS</p>
        <h1>Contact Event Staging Guide</h1>
        <p class="hero-sub">Report a broken or wrong website URL, request a listing update or removal, or ask about the free 60-day Los Angeles warehouse lead pilot.</p>
      </div>
    </section>

    <section class="section">
      <div class="container" style="max-width: 780px;">
        <div class="panel">
          <p class="vendor-notes" style="margin-bottom: 16px;">Direct email: <a href="mailto:kyle@rebuildmysitela.com" class="mono">kyle@rebuildmysitela.com</a></p>
          <form action="${escapeHtml(SITE_CONFIG.RFQ_FORM_ENDPOINT)}" method="POST" class="rfq-grid" data-rfq-form="true">
            ${SITE_CONFIG.WEB3FORMS_ACCESS_KEY ? `<input type="hidden" name="access_key" value="${escapeHtml(SITE_CONFIG.WEB3FORMS_ACCESS_KEY)}">
            <input type="hidden" name="from_name" value="${escapeHtml(SITE_CONFIG.siteName)}">
            <input type="hidden" name="subject" value="[Contact | Event Staging Guide] Website Inquiry">` : ''}
            <input type="hidden" name="inquiryType" value="contact">
            <div class="hp-field" aria-hidden="true">
              <label for="contact-hp">Leave this field empty</label>
              <input id="contact-hp" name="website_url" type="text" tabindex="-1" autocomplete="off">
            </div>
            <div>
              <label class="field-label" for="contact-name">Your Name</label>
              <input id="contact-name" name="name" type="text" required placeholder="Alex Rivera">
            </div>
            <div>
              <label class="field-label" for="contact-email">Email Address</label>
              <input id="contact-email" name="email" type="email" required placeholder="you@company.com">
            </div>
            <div class="rfq-full">
              <label class="field-label" for="contact-message">Message (URL fix, removal request, or LA pilot inquiry)</label>
              <textarea id="contact-message" name="message" rows="5" required placeholder="Share the listing name, correction, or question..."></textarea>
            </div>
            <div class="rfq-full btn-row">
              <button type="submit" class="btn btn-primary">Send Message</button>
              <a class="btn btn-secondary" href="/">Back to Directory</a>
            </div>
            <div class="status-msg rfq-full" data-form-status role="status" aria-live="polite"></div>
          </form>
          ${renderPartnerNote()}
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: `Contact — ${SITE_CONFIG.siteName}`,
      url: `${SITE_URL}/contact/`,
      description: `Contact ${SITE_CONFIG.siteName} for listing corrections, removal requests, or Los Angeles warehouse pilot inquiries.`,
    },
  ];

  return renderPageShell({
    metaTitle: `Contact Editorial Desk | ${SITE_CONFIG.siteName}`,
    metaDescription: `Contact ${SITE_CONFIG.siteName} to fix a listing URL, request removal, ask a directory question, or join the free 60-day Los Angeles pilot.`,
    canonicalPath: '/contact/',
    activePath: '/contact/',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: true,
  });
}

function buildPrivacyPage(markets, totalVendors, latestCheck) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Privacy Policy', href: '/privacy/' },
  ];

  const bodyHtml = `
    <section class="hero">
      <div class="container" style="max-width: 780px;">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">LEGAL &bull; LAST UPDATED ${escapeHtml(latestCheck)}</p>
        <h1>Privacy Policy</h1>
        <p class="hero-sub">Plain-English summary of what information Event Staging Guide collects when you browse or submit a form.</p>
      </div>
    </section>

    <section class="section">
      <div class="container" style="max-width: 780px;">
        <div class="panel">
          <h2>Information You Submit</h2>
          <p>When you use the optional calculator match form, featured-slot reservation form, or contact form, we collect only the details you enter (such as your name, company name, email address or phone number, event date/location, and message).</p>

          <h2 style="margin-top: 22px;">How Forms Are Delivered &amp; Hosted</h2>
          <p>Form submissions are transmitted over HTTPS through Web3Forms solely to deliver your message to our editorial inbox (<code>kyle@rebuildmysitela.com</code>). The static website is hosted on Cloudflare Pages, which processes standard network request metadata (such as IP address and browser headers) for security and delivery.</p>

          <h2 style="margin-top: 22px;">No Sale of Personal Data</h2>
          <p>We do not sell, rent, or trade your contact details to third-party lead brokers or ad networks. If you ask our editorial desk to forward a production spec, we share it only with matching local warehouses you asked to be matched with.</p>

          <h2 style="margin-top: 22px;">Deletion Requests</h2>
          <p>To request a copy of or delete any message you submitted, email <a href="mailto:kyle@rebuildmysitela.com">kyle@rebuildmysitela.com</a> or send a note through our <a href="/contact/">Contact page</a>.</p>
          ${renderPartnerNote()}
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Privacy Policy — ${SITE_CONFIG.siteName}`,
      url: `${SITE_URL}/privacy/`,
      description: `Privacy policy for ${SITE_CONFIG.siteName} covering form submissions, Web3Forms delivery, Cloudflare hosting, and data deletion requests.`,
    },
  ];

  return renderPageShell({
    metaTitle: `Privacy Policy | ${SITE_CONFIG.siteName}`,
    metaDescription: `Plain-English privacy policy for ${SITE_CONFIG.siteName}: what form details we collect, how Web3Forms and Cloudflare process them, and how to request deletion.`,
    canonicalPath: '/privacy/',
    activePath: '/privacy/',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: false,
  });
}

function buildTermsPage(markets, totalVendors, latestCheck) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Terms of Use', href: '/terms/' },
  ];

  const bodyHtml = `
    <section class="hero">
      <div class="container" style="max-width: 780px;">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">LEGAL &bull; LAST UPDATED ${escapeHtml(latestCheck)}</p>
        <h1>Terms of Use</h1>
        <p class="hero-sub">Simple terms governing your use of the Event Staging Guide directory, sizing calculator, and featured partner listings.</p>
      </div>
    </section>

    <section class="section">
      <div class="container" style="max-width: 780px;">
        <div class="panel">
          <h2>Planning Estimates Only</h2>
          <p>Outputs from the sizing calculator and local permitting notes are general planning references only. They are not stamped structural engineering, electrical design, legal advice, or official Authority Having Jurisdiction (AHJ) approvals. Always confirm final wind-load engineering, ballast weights, egress, flame certificates, and permits with your licensed rental vendor and local Fire Marshal.</p>

          <h2 style="margin-top: 22px;">Directory Accuracy &amp; Independent Check</h2>
          <p>Automated monthly checks confirm only that a listed website URL responded with an HTTP 200&ndash;399 status code on the date shown. We do not guarantee inventory availability, pricing, licensing, insurance coverage (COI), or workmanship of any listed company. Confirm all terms directly with the vendor before executing a contract or deposit.</p>

          <h2 style="margin-top: 22px;">Featured Listings &amp; Refunds</h2>
          <p>Paid featured placements require an operating commercial warehouse or rental business (lead brokers are declined and refunded in full). Monthly plans may be canceled anytime without exit fees. Founding Los Angeles pilot trials carry zero charge unless you opt in to continue after the trial period.</p>

          <h2 style="margin-top: 22px;">Questions &amp; Listing Corrections</h2>
          <p>If you represent a listed business and want information corrected or removed, reach out via our <a href="/contact/">Contact page</a>.</p>
          ${renderPartnerNote()}
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Terms of Use — ${SITE_CONFIG.siteName}`,
      url: `${SITE_URL}/terms/`,
      description: `Terms of use for ${SITE_CONFIG.siteName} covering calculator estimates, link-checked directory disclaimers, and featured listing rules.`,
    },
  ];

  return renderPageShell({
    metaTitle: `Terms of Use | ${SITE_CONFIG.siteName}`,
    metaDescription: `Terms of use for ${SITE_CONFIG.siteName}: planning estimate disclaimers, link-checked listing policy, and featured partner refund terms.`,
    canonicalPath: '/terms/',
    activePath: '/terms/',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: false,
  });
}

function buildNotFoundPage(markets, totalVendors, latestCheck) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Page Not Found', href: '/404.html' },
  ];

  const bodyHtml = `
    <section class="hero">
      <div class="container" style="max-width: 720px;">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">HTTP 404 &bull; PAGE NOT FOUND</p>
        <h1>Page Not Found</h1>
        <p class="hero-sub">That URL does not exist on ${escapeHtml(SITE_CONFIG.siteName)}. Use the links below to jump back to the directory or sizing calculator.</p>
        <div class="btn-row" style="margin-top: 18px;">
          <a class="btn btn-primary" href="/">Browse All ${markets.length} Markets &rarr;</a>
          <a class="btn btn-secondary" href="/los-angeles/">Los Angeles Directory</a>
          <a class="btn btn-secondary" href="/calculator/">Sizing Calculator</a>
          <a class="btn btn-secondary" href="/contact/">Contact</a>
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [breadcrumbJsonLd(breadcrumbs)];

  return renderPageShell({
    metaTitle: `Page Not Found (404) | ${SITE_CONFIG.siteName}`,
    metaDescription: `The requested page could not be found on ${SITE_CONFIG.siteName}.`,
    canonicalPath: '/404.html',
    activePath: '',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: false,
    robotsMeta: 'noindex, nofollow',
  });
}

function buildPermitsGuidePage(markets, totalVendors, latestCheck) {
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Tent Permit & Wind-Load Guide', href: '/permits/' },
  ];

  const rowsHtml = markets
    .map(
      (m) => `<tr>
          <td><a href="/${m.slug}/"><strong>${escapeHtml(m.shortName)}, ${escapeHtml(m.state)}</strong></a></td>
          <td>${escapeHtml(m.localLogistics.ahjAuthority)}</td>
          <td class="mono">${escapeHtml(m.localLogistics.permitLeadTime)}</td>
          <td>${escapeHtml(m.localLogistics.ballastAndWindSummary)}</td>
          <td>${escapeHtml(m.localLogistics.peakSeasons)}</td>
        </tr>`
    )
    .join('\n              ');

  const faqs = [
    {
      q: 'What is the standard US fire permit size threshold for event tents?',
      a: 'Under the International Fire Code (IFC) adopted by most US cities, enclosed tents over 400 sq ft and open-sided canopies over 700 sq ft require a temporary membrane-structure permit. Always confirm local amendments with your city Fire Marshal (AHJ) before load-in.',
    },
    {
      q: 'What flame-retardancy certificate do US Fire Marshals ask for?',
      a: 'Most jurisdictions require NFPA 701 flame-retardancy certificates stitched or attached to each tent top and sidewall panel (California also requires California State Fire Marshal / CSFM registration labels).',
    },
    {
      q: 'When are PE-stamped wind-load drawings required?',
      a: 'Large clearspan structures, High-Velocity Hurricane Zone (HVHZ) installs in South Florida, multi-day public festivals, and municipal park builds often require site-specific drawings stamped by a licensed Professional Engineer (PE) confirming ballast and wind uplift ratings.',
    },
    {
      q: 'How far ahead should corporate planners file tent permits?',
      a: 'File 14–30 days prior to load-in for most US cities. Plan 30–45 days ahead in New York City (DOB/FDNY), Miami-Dade (HVHZ), and on federal National Park Service sites in Washington, D.C.',
    },
  ];

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">NATIONAL PERMITTING REFERENCE &bull; ${markets.length} US EVENT MARKETS</p>
        <h1>US Event Tent Permit &amp; Wind-Load Guide (${markets.length} Cities)</h1>
        <p class="hero-sub">Compare Fire Marshal authorities, filing lead times, concrete/water ballast engineering notes, and peak booking crunch seasons across ${markets.length} major US corporate event markets.</p>
        <div class="btn-row" style="margin-top: 16px;">
          <a class="btn btn-primary" href="/calculator/">Open Tent &amp; Permit Calculator &rarr;</a>
          <a class="btn btn-secondary" href="#comparison-table">Jump to ${markets.length}-City Table</a>
        </div>
      </div>
    </section>

    <section class="section" id="comparison-table" aria-labelledby="permits-table-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="permits-table-heading" style="margin: 0;">${markets.length}-City AHJ Authority &amp; Wind-Ballast Matrix</h2>
          <span class="section-meta">PLANNING REFERENCE &bull; CONFIRM WITH LOCAL AHJ</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>City Market</th>
                <th>Fire Marshal / AHJ</th>
                <th>Filing Lead Time</th>
                <th>Wind &amp; Ballast Summary</th>
                <th>Peak Crunch Seasons</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
        <p class="disclaimer" style="margin-top: 12px;">Planning guidance only—not stamped structural engineering or legal approval. Municipal amendments, park overlays, and private venue rules change permit triggers and filing fees.</p>
      </div>
    </section>

    <section class="section" aria-labelledby="permit-rules-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="permit-rules-heading" style="margin: 0;">4 Core Tent Permitting Rules Every Producer Checks</h2>
          <span class="section-meta">IFC &bull; NFPA 701 &bull; BALLAST</span>
        </div>
        <div class="guide-grid">
          <article class="guide-block">
            <h3>1. IFC 400 sq ft vs. 700 sq ft Thresholds</h3>
            <p>Across most US municipalities following the International Fire Code, any tent with sidewalls exceeding 400 sq ft—or open-sided canopy exceeding 700 sq ft—triggers a temporary membrane-structure permit. Multiple adjacent canopies separated by less than 12 ft are often summed as one structure.</p>
          </article>
          <article class="guide-block">
            <h3>2. NFPA 701 &amp; CSFM Flame Certificates</h3>
            <p>Fire inspectors require legible flame-retardancy documentation (NFPA 701 nationally; CSFM tags in California) attached to vinyl tops and sidewalls, alongside illuminated EXIT signage, 2A:10BC fire extinguishers, and unobstructed egress lanes.</p>
          </article>
          <article class="guide-block">
            <h3>3. Concrete / Water Ballast vs. Staking</h3>
            <p>Asphalt lots, concrete plazas, historic sites, and rooftops prohibit stakes. Non-penetrating installs require 400 lb water barrels or 500–2,000 lb concrete ballast blocks per leg—increasing forklift/liftgate weight and install labor over grass staking.</p>
          </article>
          <article class="guide-block">
            <h3>4. PE-Stamped Drawings &amp; HVHZ Rules</h3>
            <p>High-wind coastal zones (especially Miami-Dade HVHZ), large clearspan spans, desert dust-storm zones, and winter snow-load regions frequently require Professional Engineer (PE) stamped drawings specifying anchor pull-out strength and wind-gust evacuation triggers.</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="permits-faq-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="permits-faq-heading" style="margin: 0;">National Event Tent Permit FAQs</h2>
          <span class="section-meta">COMPLIANCE &amp; LEAD TIMES</span>
        </div>
        <div class="faq-list">
          ${faqs
            .map(
              (f) => `<article class="faq-item">
          <h3>${escapeHtml(f.q)}</h3>
          <p>${escapeHtml(f.a)}</p>
        </article>`
            )
            .join('\n          ')}
        </div>
        ${renderPartnerNote()}
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `US Event Tent Permit & Wind-Load Guide (${markets.length} Cities)`,
      url: `${SITE_URL}/permits/`,
      dateModified: latestCheck,
      inLanguage: 'en-US',
      description: `Compare commercial event tent permit thresholds (400/700 sq ft), Fire Marshal authorities, filing windows, and wind-ballast rules across ${markets.length} US cities.`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.a,
        },
      })),
    },
  ];

  return renderPageShell({
    metaTitle: `US Event Tent Permit & Wind-Load Guide (${markets.length} Cities)`,
    metaDescription: `Compare commercial event tent permit thresholds (400/700 sq ft), Fire Marshal authorities, filing windows & wind-ballast rules across ${markets.length} US cities.`,
    canonicalPath: '/permits/',
    activePath: '/permits/',
    jsonLdBlocks,
    bodyHtml,
    markets,
    totalVendors,
    latestCheck,
    includeAppScript: false,
  });
}

function buildTechnicalSeo(markets, latestCheck) {
  const routes = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/calculator/', changefreq: 'monthly', priority: '0.9' },
    { path: '/permits/', changefreq: 'monthly', priority: '0.85' },
    ...markets.map((m) => ({
      path: `/${m.slug}/`,
      changefreq: 'weekly',
      priority: '0.8',
    })),
    ...LA_CATEGORY_PAGES.map((c) => ({
      path: `/los-angeles/${c.slug}/`,
      changefreq: 'monthly',
      priority: '0.7',
    })),
    { path: '/advertise/', changefreq: 'monthly', priority: '0.6' },
    { path: '/about/', changefreq: 'monthly', priority: '0.5' },
    { path: '/contact/', changefreq: 'monthly', priority: '0.5' },
    { path: '/privacy/', changefreq: 'yearly', priority: '0.3' },
    { path: '/terms/', changefreq: 'yearly', priority: '0.3' },
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${latestCheck}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

  const headers = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/*.css
  Cache-Control: public, max-age=86400, must-revalidate

/*.js
  Cache-Control: public, max-age=86400, must-revalidate

/*.html
  Cache-Control: public, max-age=0, must-revalidate
`;

  const redirects = [
    'https://www.eventstagingguide.com/* https://eventstagingguide.com/:splat 301',
    '/tent-and-canopy-rentals-los-angeles /los-angeles/tent-and-canopy-rentals/ 301',
    '/tent-and-canopy-rentals-los-angeles/ /los-angeles/tent-and-canopy-rentals/ 301',
    '/stage-and-dance-floor-rentals-los-angeles /los-angeles/stage-and-dance-floor-rentals/ 301',
    '/stage-and-dance-floor-rentals-los-angeles/ /los-angeles/stage-and-dance-floor-rentals/ 301',
    '/corporate-event-lighting-and-av-rentals-los-angeles /los-angeles/corporate-event-lighting-and-av-rentals/ 301',
    '/corporate-event-lighting-and-av-rentals-los-angeles/ /los-angeles/corporate-event-lighting-and-av-rentals/ 301',
    '/event-prop-and-scenic-warehouses-los-angeles /los-angeles/event-prop-and-scenic-warehouses/ 301',
    '/event-prop-and-scenic-warehouses-los-angeles/ /los-angeles/event-prop-and-scenic-warehouses/ 301',
    '/get-featured /advertise/ 301',
    '/get-featured/ /advertise/ 301',
  ].join('\n') + '\n';

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robots, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headers, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, '_redirects'), redirects, 'utf8');
}

function writePage(relPath, html) {
  const full = path.join(DIST_DIR, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
}

function main() {
  const markets = JSON.parse(fs.readFileSync(MARKETS_PATH, 'utf8'));
  const vendorsByMarket = new Map();
  let totalVendors = 0;
  const allDates = [];

  for (const m of markets) {
    const filePath = path.join(VENDORS_DIR, `${m.slug}.json`);
    const arr = fs.existsSync(filePath)
      ? JSON.parse(fs.readFileSync(filePath, 'utf8'))
      : [];
    vendorsByMarket.set(m.slug, arr);
    m._count = arr.length;
    totalVendors += arr.length;
    for (const v of arr) {
      if (v.lastChecked) allDates.push(v.lastChecked);
    }
  }

  const latestCheck = allDates.sort().at(-1) || new Date().toISOString().slice(0, 10);

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  fs.copyFileSync(path.join(SRC_DIR, 'styles.css'), path.join(DIST_DIR, 'styles.css'));
  fs.copyFileSync(path.join(SRC_DIR, 'app.js'), path.join(DIST_DIR, 'app.js'));
  fs.copyFileSync(path.join(SRC_DIR, 'favicon.svg'), path.join(DIST_DIR, 'favicon.svg'));
  fs.copyFileSync(path.join(SRC_DIR, 'og-image.png'), path.join(DIST_DIR, 'og-image.png'));

  // 1. National homepage
  writePage('index.html', buildHomepage(markets, vendorsByMarket, totalVendors, latestCheck));

  // 2. National sizing calculator
  writePage(
    'calculator/index.html',
    buildCalculatorPage(markets, vendorsByMarket, totalVendors, latestCheck)
  );

  // 3. 15 city hub pages
  for (const m of markets) {
    writePage(
      `${m.slug}/index.html`,
      buildMarketPage(m, vendorsByMarket.get(m.slug) || [], markets, totalVendors, latestCheck)
    );
  }

  // 4. 4 deep LA category pages under /los-angeles/[category]/
  const laMarket = markets.find((m) => m.slug === 'los-angeles');
  const laVendors = vendorsByMarket.get('los-angeles') || [];
  for (const cat of LA_CATEGORY_PAGES) {
    writePage(
      `los-angeles/${cat.slug}/index.html`,
      buildLaCategoryPage(cat, laMarket, laVendors, markets, totalVendors, latestCheck)
    );
  }

  // 5. National advertise page + post-checkout welcome (noindex)
  writePage('advertise/index.html', buildAdvertisePage(markets, totalVendors, latestCheck));
  writePage('advertise/welcome/index.html', buildAdvertiseWelcomePage(markets, totalVendors, latestCheck));

  // 6. National permitting pillar + Info, legal & 404 pages
  writePage('permits/index.html', buildPermitsGuidePage(markets, totalVendors, latestCheck));
  writePage('about/index.html', buildAboutPage(markets, totalVendors, latestCheck));
  writePage('contact/index.html', buildContactPage(markets, totalVendors, latestCheck));
  writePage('privacy/index.html', buildPrivacyPage(markets, totalVendors, latestCheck));
  writePage('terms/index.html', buildTermsPage(markets, totalVendors, latestCheck));
  writePage('404.html', buildNotFoundPage(markets, totalVendors, latestCheck));

  // Technical SEO & redirects
  buildTechnicalSeo(markets, latestCheck);

  const pageCount = 10 + markets.length + LA_CATEGORY_PAGES.length;
  console.log(
    `Built ${pageCount} static HTML pages + sitemap.xml, robots.txt, _headers, _redirects into dist/ (${markets.length} markets, ${totalVendors} link-checked warehouses, SITE_URL=${SITE_URL}).`
  );
}

main();
