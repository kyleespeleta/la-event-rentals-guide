#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SITE_CONFIG } from './config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const DIST_DIR = path.join(ROOT, 'dist');
const SRC_DIR = path.join(ROOT, 'src');
const VENDORS_PATH = path.join(ROOT, 'data', 'vendors.json');

const CATEGORY_LABELS = {
  tents: 'Tents & Canopies',
  staging: 'Staging & Dance Floors',
  'lighting-av': 'Lighting, AV & Power',
  'props-scenic': 'Props & Scenic',
};

const REGIONS = [
  'Burbank / NoHo',
  'San Fernando Valley',
  'Westside / Central LA',
  'San Gabriel Valley',
  'South Bay / Harbor',
];

const CATEGORY_PAGES = [
  {
    key: 'tents',
    slug: 'tent-and-canopy-rentals-los-angeles',
    navLabel: 'Tents',
    title: 'Commercial Tent & Canopy Rentals in Los Angeles County',
    metaTitle: 'Commercial Tent & Clearspan Canopy Rentals Los Angeles | LA Event Staging & Tent Guide',
    metaDescription:
      'Verified Los Angeles County tent and clearspan canopy warehouses. Compare ballast vs. staking rules, LAFD 400/700 sq ft permit thresholds, wind walls, and strike fees.',
    eyebrow: 'LOS ANGELES COUNTY • CATEGORY 01 / TENTING & CLEARSPAN',
    h1: 'Los Angeles Commercial Tent & Clearspan Canopy Warehouses',
    intro:
      'Verified LA County tent yards supplying frame canopies, engineered clearspan structures, concrete/water ballast, and California State Fire Marshal (CSFM) flame-certified vinyl.',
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
    slug: 'stage-and-dance-floor-rentals-los-angeles',
    navLabel: 'Staging',
    title: 'Event Staging, Risers & Dance Floor Rentals in Los Angeles',
    metaTitle: 'Stage, Riser & Dance Floor Rentals Los Angeles | LA Event Staging & Tent Guide',
    metaDescription:
      'Verified LA County staging and dance floor rental warehouses. Technical guide to Biljax/Steeldeck modular decks, 1:12 ADA ramps, pool covers, and hillside subfloor leveling.',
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
    slug: 'corporate-event-lighting-and-av-rentals-los-angeles',
    navLabel: 'Lighting & Power',
    title: 'Corporate Event Lighting, Truss, AV & Whisper Generator Rentals in LA',
    metaTitle: 'Corporate Event Lighting, AV & Whisper Generator Rentals Los Angeles | LA Event Staging & Tent Guide',
    metaDescription:
      'Verified Los Angeles County lighting, box truss, LED wall, PA audio, and whisper generator warehouses. Spec guide for 35–70 kW towable power vs. venue tie-ins.',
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
    slug: 'event-prop-and-scenic-warehouses-los-angeles',
    navLabel: 'Props',
    title: 'Film & Event Prop and Scenic Rental Warehouses in Los Angeles',
    metaTitle: 'Film & Event Prop and Scenic Warehouses Los Angeles | LA Event Staging & Tent Guide',
    metaDescription:
      'Verified Burbank, North Hollywood, Sun Valley, and Central LA prop houses and scenic warehouses. Guide to studio billing, COI insurance, and dock pickup vs. box-truck delivery.',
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

function renderPartnerNote(extraClass = '') {
  const p = SITE_CONFIG.partnerPhotography;
  return `<div class="partner-note${extraClass ? ' ' + extraClass : ''}">
  ${escapeHtml(p.text)} <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener">${escapeHtml(p.name)} &rarr;</a>
</div>`;
}

function renderHeader(activePath) {
  const links = [
    { href: '/', label: 'Calculator & Directory' },
    { href: '/tent-and-canopy-rentals-los-angeles/', label: 'Tents' },
    { href: '/stage-and-dance-floor-rentals-los-angeles/', label: 'Staging' },
    { href: '/corporate-event-lighting-and-av-rentals-los-angeles/', label: 'Lighting & Power' },
    { href: '/event-prop-and-scenic-warehouses-los-angeles/', label: 'Props' },
    { href: '/get-featured/', label: 'Get Featured', cta: true },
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

function renderFooter(vendorCount, latestCheck) {
  const p = SITE_CONFIG.partnerPhotography;
  return `<footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <strong style="color: var(--text);">${escapeHtml(SITE_CONFIG.siteName)}</strong>
        <p style="margin: 8px 0;">Independent B2B infrastructure guide and sizing reference for Los Angeles County corporate event planners and production managers. ${vendorCount} verified LA warehouses indexed (last automated HTTP audit: <span class="mono">${escapeHtml(latestCheck)}</span>).</p>
        <p style="margin: 8px 0 0;">${escapeHtml(p.text)} <a href="${escapeHtml(p.url)}" target="_blank" rel="noopener">${escapeHtml(p.name)} &rarr;</a></p>
      </div>
      <div>
        <strong style="color: var(--text);">Category Guides</strong>
        <ul class="footer-links">
          <li><a href="/tent-and-canopy-rentals-los-angeles/">Tent &amp; Canopy Rentals LA</a></li>
          <li><a href="/stage-and-dance-floor-rentals-los-angeles/">Stage &amp; Dance Floor Rentals LA</a></li>
          <li><a href="/corporate-event-lighting-and-av-rentals-los-angeles/">Lighting, AV &amp; Whisper Generators LA</a></li>
          <li><a href="/event-prop-and-scenic-warehouses-los-angeles/">Prop &amp; Scenic Warehouses LA</a></li>
        </ul>
      </div>
      <div>
        <strong style="color: var(--text);">Warehouse Listings</strong>
        <ul class="footer-links">
          <li><a href="/#calculator">Tent &amp; Stage Sizing Calculator</a></li>
          <li><a href="/#directory">Filter All ${vendorCount} LA Warehouses</a></li>
          <li><a href="/get-featured/">Claim a Featured Warehouse Slot ($${SITE_CONFIG.featuredMonthlyPrice}/mo)</a></li>
        </ul>
      </div>
    </div>
  </footer>`;
}

function renderFeaturedSlotCard(categoryContext = 'All Categories') {
  return `<article class="vendor-card featured-slot-card">
    <div class="vendor-top">
      <div>
        <h3 class="vendor-name">Featured Warehouse Slot Available ($${SITE_CONFIG.featuredMonthlyPrice}/mo)</h3>
      </div>
      <span class="badge slot">Open Partner Slot</span>
    </div>
    <div class="vendor-meta">
      <div><strong>Placement:</strong> Top 3 pinned above standard rows (${escapeHtml(categoryContext)})</div>
      <div><strong>Lead Routing:</strong> Direct RFQ forwarding from the LA sizing calculator</div>
      <div><strong>Requirement:</strong> Active LA County warehouse/yard with COI capability</div>
    </div>
    <p class="vendor-notes">No unpaid endorsements or pay-to-rank confusion. Standard directory rows stay free and factual; paid Featured slots are clearly badged and capped at ${SITE_CONFIG.featuredSlotsPerCategory} per category.</p>
    <div class="vendor-footer">
      <span class="mono" style="color: var(--accent);">$${SITE_CONFIG.featuredMonthlyPrice}/mo flat &bull; Cancel anytime</span>
      <a class="btn btn-primary" href="/get-featured/">Reserve Featured Slot &rarr;</a>
    </div>
  </article>`;
}

function renderVendorCard(v) {
  const catBadges = v.categories
    .map((c) => `<span class="badge">${escapeHtml(CATEGORY_LABELS[c] || c)}</span>`)
    .join('');
  const statusBadge = v.featured
    ? '<span class="badge verified">Verified Warehouse</span>'
    : `<span class="badge">${escapeHtml(v.region)}</span>`;
  const phoneHtml = v.phone
    ? `<a href="tel:${escapeHtml(v.phone.replace(/[^0-9+]/g, ''))}" class="mono">${escapeHtml(v.phone)}</a>`
    : '<span class="mono">Unlisted</span>';
  const searchBlob = [
    v.name,
    v.region,
    v.address,
    v.foundedOrScale,
    v.notes || '',
    ...v.capabilities,
    ...v.categories.map((c) => CATEGORY_LABELS[c] || c),
  ].join(' ');

  return `<article class="vendor-card${v.featured ? ' featured-card' : ''}" data-categories="${escapeHtml(v.categories.join(','))}" data-region="${escapeHtml(v.region)}" data-search="${escapeHtml(searchBlob)}">
    <div class="vendor-top">
      <div>
        <h3 class="vendor-name"><a href="${escapeHtml(v.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(v.name)}</a></h3>
      </div>
      ${statusBadge}
    </div>
    <div class="vendor-meta">
      <div><strong>Address:</strong> ${escapeHtml(v.address)}</div>
      <div><strong>Phone:</strong> ${phoneHtml} &bull; <strong>Region:</strong> ${escapeHtml(v.region)}</div>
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
  vendorCount,
  latestCheck,
  includeAppScript = false,
}) {
  const canonicalUrl = `${SITE_CONFIG.siteUrl}${canonicalPath}`;
  const ldHtml = jsonLdBlocks
    .map(
      (obj) =>
        `  <script type="application/ld+json">\n${JSON.stringify(obj, null, 2)}\n  </script>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(metaTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDescription)}">
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${escapeHtml(SITE_CONFIG.siteName)}">
  <meta property="og:title" content="${escapeHtml(metaTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDescription)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta name="twitter:card" content="summary">
  <meta name="twitter:title" content="${escapeHtml(metaTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDescription)}">
  <link rel="stylesheet" href="/styles.css">
${ldHtml}
</head>
<body>
  ${renderHeader(activePath)}
  <main>
${bodyHtml}
  </main>
  ${renderFooter(vendorCount, latestCheck)}
  ${includeAppScript ? '<script src="/app.js" defer></script>' : ''}
</body>
</html>
`;
}

function buildHomepage(vendors, latestCheck) {
  const featured = vendors.filter((v) => v.featured);
  const standard = vendors.filter((v) => !v.featured);
  const orderedVendors = [...featured, ...standard];

  const featuredSlotHtml =
    featured.length < SITE_CONFIG.featuredSlotsPerCategory
      ? renderFeaturedSlotCard('All LA Event Categories')
      : '';

  const vendorCardsHtml = [
    featuredSlotHtml,
    ...orderedVendors.map((v) => renderVendorCard(v)),
  ]
    .filter(Boolean)
    .join('\n        ');

  const regionOptionsHtml = REGIONS.map(
    (r) => `<option value="${escapeHtml(r)}">${escapeHtml(r)}</option>`
  ).join('\n              ');

  const categoryGuideCardsHtml = CATEGORY_PAGES.map((cat) => {
    const count = vendors.filter((v) => v.categories.includes(cat.key)).length;
    return `<a class="cat-link-card" href="/${cat.slug}/">
          <div class="mono" style="font-size:0.74rem;color:var(--accent);">${count} VERIFIED WAREHOUSES</div>
          <h3 style="margin-top:4px;">${escapeHtml(CATEGORY_LABELS[cat.key])}</h3>
          <p>${escapeHtml(cat.intro)}</p>
        </a>`;
  }).join('\n        ');

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        <p class="eyebrow">LOS ANGELES COUNTY &bull; B2B PRODUCTION INFRASTRUCTURE</p>
        <h1>LA Event Staging &amp; Tent Guide</h1>
        <p class="hero-sub">Tent, stage, and whisper-generator sizing calculator plus a verified directory of ${vendors.length} real Los Angeles County rental warehouses.</p>
      </div>
    </section>

    <section class="section" id="calculator" aria-labelledby="calc-heading">
      <div class="container">
        <div class="panel">
          <div class="section-header" style="margin-bottom: 14px;">
            <h2 id="calc-heading" style="margin: 0;">LA Tent, Stage &amp; Power Sizing Calculator</h2>
            <span class="section-meta">25–1,500 GUESTS &bull; LAFD 400/700 SQ FT RULES</span>
          </div>

          <div class="calc-grid">
            <div>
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
                  <div class="spec-row-title">Independent LA Planning Estimate (Equip + Delivery/Install)</div>
                  <div class="kpi-value accent" id="calc-cost">$4,550 – $7,950</div>
                </div>
              </div>

              <div class="notice-box" id="calc-ballast">
                Asphalt / Concrete Lot: No staking allowed. Requires 400 lb water barrels or 500–2,000 lb concrete ballast blocks per tent leg.
              </div>
              <div class="notice-box" id="calc-permit">
                LA Fire Permit Flag: Enclosed tents over 400 sq ft and open-sided canopies over 700 sq ft require LAFD / LA County Fire temporary membrane-structure permits and CSFM flame certs.
              </div>

              <p class="disclaimer">Independent planning estimate only—not a binding vendor quote. Overtime strikes, hillside subflooring, union venues, and permit expediting change final bids.</p>

              <div class="btn-row">
                <button type="button" class="btn btn-primary" id="rfq-toggle-btn" aria-expanded="true" aria-controls="rfq-drawer">Send Spec to LA Warehouses</button>
                <button type="button" class="btn btn-secondary" id="copy-spec-btn">Copy Spec to Clipboard</button>
              </div>
              <div class="status-msg" id="copy-spec-status" role="status"></div>
            </div>
          </div>

          <div class="rfq-panel" id="rfq-drawer">
            <h3>Send Spec to LA Warehouses (Direct RFQ)</h3>
            <p class="vendor-notes" style="margin-bottom: 12px;">Your calculated tent, stage, surface, and power spec auto-fills below. Submit to route to featured LA County warehouses or copy the text block directly into your own vendor emails.</p>
            <form action="${escapeHtml(SITE_CONFIG.RFQ_FORM_ENDPOINT)}" method="POST" class="rfq-grid">
              <input type="hidden" name="inquiryType" value="planner_rfq">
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
                <label class="field-label" for="rfq-neighborhood">LA Neighborhood or Venue</label>
                <input id="rfq-neighborhood" name="venue_location" type="text" required placeholder="Culver City / Burbank Lot / DTLA">
              </div>
              <div class="rfq-full">
                <label class="field-label" for="rfq-contact">Email or Phone</label>
                <input id="rfq-contact" name="contact" type="text" required placeholder="producer@agency.com or (310) 000-0000">
              </div>
              <div class="rfq-full">
                <label class="field-label" for="rfq-spec">Auto-Filled Production Spec Summary</label>
                <textarea id="rfq-spec" name="spec_summary" rows="6" required></textarea>
              </div>
              <div class="rfq-full btn-row">
                <button type="submit" class="btn btn-primary">Send RFQ Spec</button>
                <a class="btn btn-secondary" href="/get-featured/">Warehouse Owner? Receive RFQs ($${SITE_CONFIG.featuredMonthlyPrice}/mo)</a>
              </div>
            </form>
          </div>

          ${renderPartnerNote()}
        </div>
      </div>
    </section>

    <section class="section" id="directory" aria-labelledby="dir-heading">
      <div class="container">
        <div class="section-header">
          <div>
            <h2 id="dir-heading" style="margin-bottom: 4px;">Verified Los Angeles County Rental Warehouses</h2>
            <p class="vendor-notes">Every listing below is a real LA County warehouse with live HTTP verification. Zero brokers, zero lead-gen call centers.</p>
          </div>
          <span class="section-meta" id="vendor-visible-count">${vendors.length} of ${vendors.length} verified LA warehouses</span>
        </div>

        <div class="filter-bar">
          <div class="filter-pills" role="group" aria-label="Filter by equipment category">
            <button type="button" class="pill-btn active" data-filter-category="all" aria-pressed="true">All (${vendors.length})</button>
            <button type="button" class="pill-btn" data-filter-category="tents" aria-pressed="false">Tents &amp; Canopies</button>
            <button type="button" class="pill-btn" data-filter-category="staging" aria-pressed="false">Staging &amp; Dance Floors</button>
            <button type="button" class="pill-btn" data-filter-category="lighting-av" aria-pressed="false">Lighting, AV &amp; Power</button>
            <button type="button" class="pill-btn" data-filter-category="props-scenic" aria-pressed="false">Props &amp; Scenic</button>
          </div>

          <div class="filter-controls">
            <div>
              <label class="field-label" for="filter-region">LA County Region</label>
              <select id="filter-region">
                <option value="all">All Regions</option>
                ${regionOptionsHtml}
              </select>
            </div>
            <div>
              <label class="field-label" for="filter-search">Search Warehouses &amp; Capabilities</label>
              <input id="filter-search" type="search" placeholder="Search clearspan, Biljax, whisper generator, Burbank, neon...">
            </div>
          </div>
        </div>

        <div class="vendor-grid" id="vendor-grid">
        ${vendorCardsHtml}
        </div>
        <p id="vendor-empty-state" class="panel vendor-notes" hidden>No warehouses match the active filter combination. Reset region or search text to view all ${vendors.length} verified LA County vendors.</p>
      </div>
    </section>

    <section class="section" aria-labelledby="guides-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="guides-heading" style="margin: 0;">LA Technical Category Guides</h2>
          <span class="section-meta">PERMITS, RIGGING, POWER &amp; STUDIO BILLING</span>
        </div>
        <div class="cat-links-grid">
        ${categoryGuideCardsHtml}
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_CONFIG.siteName,
      url: `${SITE_CONFIG.siteUrl}/`,
      description:
        'B2B directory and interactive tent, stage, and whisper-generator sizing calculator for Los Angeles County corporate event planners and production managers.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'LA Event Tent, Stage & Power Sizing Calculator',
      url: `${SITE_CONFIG.siteUrl}/#calculator`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Any',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      areaServed: {
        '@type': 'AdministrativeArea',
        name: 'Los Angeles County, CA',
      },
    },
  ];

  return renderPageShell({
    metaTitle: 'LA Event Staging & Tent Guide — Sizing Calculator & Verified LA Warehouse Directory',
    metaDescription:
      'Interactive Los Angeles tent, stage, and whisper-generator sizing calculator plus a verified directory of 24 real LA County event rental warehouses and prop houses.',
    canonicalPath: '/',
    activePath: '/',
    jsonLdBlocks,
    bodyHtml,
    vendorCount: vendors.length,
    latestCheck,
    includeAppScript: true,
  });
}

function buildCategoryPage(cat, allVendors, latestCheck) {
  const matching = allVendors.filter((v) => v.categories.includes(cat.key));
  const featured = matching.filter((v) => v.featured);
  const standard = matching.filter((v) => !v.featured);
  const ordered = [...featured, ...standard];

  const featuredSlotHtml =
    featured.length < SITE_CONFIG.featuredSlotsPerCategory
      ? renderFeaturedSlotCard(CATEGORY_LABELS[cat.key])
      : '';

  const rowsHtml = ordered
    .map((v) => {
      const phoneCell = v.phone
        ? `<a href="tel:${escapeHtml(v.phone.replace(/[^0-9+]/g, ''))}" class="mono">${escapeHtml(v.phone)}</a>`
        : '<span class="mono">Unlisted</span>';
      return `<tr>
          <td><strong><a href="${escapeHtml(v.website)}" target="_blank" rel="noopener noreferrer">${escapeHtml(v.name)}</a></strong><div class="vendor-notes">${escapeHtml(v.foundedOrScale)}</div></td>
          <td>${escapeHtml(v.region)}</td>
          <td>${escapeHtml(v.address)}</td>
          <td>${phoneCell}</td>
          <td>${escapeHtml(v.capabilities.slice(0, 3).join('; '))}</td>
        </tr>`;
    })
    .join('\n        ');

  const guideHtml = cat.guideSections
    .map(
      (s) => `<article class="guide-block">
          <h3>${escapeHtml(s.heading)}</h3>
          ${s.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('\n          ')}
        </article>`
    )
    .join('\n        ');

  const faqHtml = cat.faqs
    .map(
      (f) => `<article class="faq-item">
          <h3>${escapeHtml(f.q)}</h3>
          <p>${escapeHtml(f.a)}</p>
        </article>`
    )
    .join('\n        ');

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        <p class="eyebrow">${escapeHtml(cat.eyebrow)}</p>
        <h1>${escapeHtml(cat.h1)}</h1>
        <p class="hero-sub">${escapeHtml(cat.intro)}</p>
        <div class="btn-row" style="margin-top: 14px;">
          <a class="btn btn-primary" href="/#calculator">Open Sizing Calculator &rarr;</a>
          <a class="btn btn-secondary" href="/#directory">All ${allVendors.length} LA Warehouses</a>
        </div>
      </div>
    </section>

    <section class="section" aria-labelledby="cat-vendors-heading">
      <div class="container">
        <div class="section-header">
          <h2 id="cat-vendors-heading" style="margin: 0;">Verified LA Warehouses (${matching.length})</h2>
          <span class="section-meta">LIVE HTTP VERIFIED &bull; ${escapeHtml(latestCheck)}</span>
        </div>

        <div class="table-wrap" style="margin-bottom: 18px;">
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
          ${featuredSlotHtml}
          ${ordered.map((v) => renderVendorCard(v)).join('\n          ')}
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
          ${guideHtml}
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
          ${faqHtml}
        </div>
        ${renderPartnerNote()}
      </div>
    </section>
  `;

  const jsonLdBlocks = [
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
          telephone: v.phone || undefined,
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
    canonicalPath: `/${cat.slug}/`,
    activePath: `/${cat.slug}/`,
    jsonLdBlocks,
    bodyHtml,
    vendorCount: allVendors.length,
    latestCheck,
    includeAppScript: false,
  });
}

function buildGetFeaturedPage(vendors, latestCheck) {
  const hasStripeLink = Boolean(
    SITE_CONFIG.STRIPE_FEATURED_CHECKOUT_URL &&
      SITE_CONFIG.STRIPE_FEATURED_CHECKOUT_URL.trim()
  );
  const primaryCtaHtml = hasStripeLink
    ? `<a class="btn btn-primary" href="${escapeHtml(SITE_CONFIG.STRIPE_FEATURED_CHECKOUT_URL)}" target="_blank" rel="noopener">Subscribe via Stripe ($${SITE_CONFIG.featuredMonthlyPrice}/mo) &rarr;</a>`
    : `<a class="btn btn-primary" href="#featured-onboarding">Claim a Featured Slot ($${SITE_CONFIG.featuredMonthlyPrice}/mo) &rarr;</a>`;
  const billingNote = hasStripeLink
    ? 'Billed monthly via Stripe. Cancel anytime from your Stripe receipt link. No long-term agency retainers or per-lead markups.'
    : 'Flat monthly billing via Stripe invoice once your LA County warehouse slot is confirmed. Cancel anytime—no retainers or per-lead markups.';

  const bodyHtml = `
    <section class="hero">
      <div class="container">
        <p class="eyebrow">SELF-SERVE WAREHOUSE PLACEMENT &bull; ZERO CONTRACTS</p>
        <h1>Featured Warehouse Placement ($${SITE_CONFIG.featuredMonthlyPrice}/mo)</h1>
        <p class="hero-sub">Capped at ${SITE_CONFIG.featuredSlotsPerCategory} Featured Warehouse slots per category. Pinned above standard directory rows and routed direct RFQ specs from the sizing calculator.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="price-hero">
          <div class="panel">
            <span class="badge verified">Verified Warehouse Tier</span>
            <div class="price-figure">$${SITE_CONFIG.featuredMonthlyPrice}<span style="font-size:1rem;color:var(--muted);font-weight:400;"> / month flat</span></div>
            <p class="vendor-notes" style="margin-bottom: 14px;">${escapeHtml(billingNote)}</p>

            <h3>What Is Included</h3>
            <ul class="cap-list" style="margin-bottom: 16px;">
              <li>Pinned in the top ${SITE_CONFIG.featuredSlotsPerCategory} slots on the homepage directory and your selected category page(s).</li>
              <li>Green &ldquo;Verified Warehouse&rdquo; status badge with direct click-through to your website and dispatch phone.</li>
              <li>Included in direct RFQ email routing whenever an event producer submits a calculated tent/stage/power spec.</li>
              <li>Automated monthly HTTP health verification so your listing stays current.</li>
            </ul>

            <h3>Eligibility Requirements</h3>
            <ul class="cap-list" style="margin-bottom: 18px;">
              <li>Active physical warehouse, rental yard, or prop house in Los Angeles County.</li>
              <li>Commercial delivery or loading-dock pickup capability for B2B corporate productions.</li>
              <li>Ability to issue standard Certificates of Insurance (COI) for LA venues and studios.</li>
            </ul>

            <div class="btn-row">
              ${primaryCtaHtml}
              <a class="btn btn-secondary" href="/#directory">View Live Directory</a>
            </div>
          </div>

          <div class="panel" id="featured-onboarding">
            <h2>Claim a Featured Slot &mdash; $${SITE_CONFIG.featuredMonthlyPrice}/mo</h2>
            <p class="vendor-notes" style="margin-bottom: 16px;">Submit your LA County warehouse details below to confirm open category slot availability and activate direct RFQ routing.</p>
            <form action="${escapeHtml(SITE_CONFIG.RFQ_FORM_ENDPOINT)}" method="POST">
              <input type="hidden" name="inquiryType" value="featured_slot_199">
              <div class="hp-field" aria-hidden="true">
                <label for="feat-hp">Leave this field empty</label>
                <input id="feat-hp" name="website_url" type="text" tabindex="-1" autocomplete="off">
              </div>
              <div class="form-group">
                <label class="field-label" for="feat-company">Warehouse / Company Name</label>
                <input id="feat-company" name="warehouse_name" type="text" required placeholder="Exact legal or DBA name in LA County">
              </div>
              <div class="form-group">
                <label class="field-label" for="feat-category">Primary Category Slot</label>
                <select id="feat-category" name="primary_category" required>
                  <option value="tents">Tenting &amp; Clearspan Canopies</option>
                  <option value="staging">Staging, Risers &amp; Dance Floors</option>
                  <option value="lighting-av">Event Lighting, Truss, AV &amp; Whisper Generators</option>
                  <option value="props-scenic">Film / Event Prop &amp; Scenic Warehouse</option>
                </select>
              </div>
              <div class="form-group">
                <label class="field-label" for="feat-email">Dispatch / RFQ Contact Email</label>
                <input id="feat-email" name="contact_email" type="email" required placeholder="quotes@yourwarehouse.com">
              </div>
              <div class="btn-row" style="margin-top: 16px;">
                <button type="submit" class="btn btn-primary">Claim Featured Slot ($${SITE_CONFIG.featuredMonthlyPrice}/mo)</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;

  const jsonLdBlocks = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Featured Warehouse Placement — ${SITE_CONFIG.siteName}`,
      url: `${SITE_CONFIG.siteUrl}/get-featured/`,
      description:
        'Self-serve $199/month Featured Warehouse listing on LA Event Staging & Tent Guide. Top 3 placement per category plus direct calculator RFQ routing.',
    },
  ];

  return renderPageShell({
    metaTitle: `Get Featured ($${SITE_CONFIG.featuredMonthlyPrice}/mo) | ${SITE_CONFIG.siteName}`,
    metaDescription:
      'Self-serve $199/month Featured Warehouse placement for verified Los Angeles County tent, staging, lighting/AV, and prop rental warehouses.',
    canonicalPath: '/get-featured/',
    activePath: '/get-featured/',
    jsonLdBlocks,
    bodyHtml,
    vendorCount: vendors.length,
    latestCheck,
    includeAppScript: false,
  });
}

function buildTechnicalSeo(latestCheck) {
  const routes = [
    '/',
    ...CATEGORY_PAGES.map((c) => `/${c.slug}/`),
    '/get-featured/',
  ];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (r) => `  <url>
    <loc>${SITE_CONFIG.siteUrl}${r}</loc>
    <lastmod>${latestCheck}</lastmod>
    <changefreq>${r === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${r === '/' ? '1.0' : r === '/get-featured/' ? '0.6' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;

  const robots = `User-agent: *
Allow: /

Sitemap: ${SITE_CONFIG.siteUrl}/sitemap.xml
`;

  const headers = `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()

/*.css
  Cache-Control: public, max-age=31536000, immutable

/*.js
  Cache-Control: public, max-age=31536000, immutable

/*.html
  Cache-Control: public, max-age=0, must-revalidate
`;

  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robots, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), headers, 'utf8');
}

function writePage(relPath, html) {
  const full = path.join(DIST_DIR, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, html, 'utf8');
}

function main() {
  const vendors = JSON.parse(fs.readFileSync(VENDORS_PATH, 'utf8'));
  const latestCheck =
    vendors
      .map((v) => v.lastChecked)
      .filter(Boolean)
      .sort()
      .at(-1) || new Date().toISOString().slice(0, 10);

  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  fs.mkdirSync(DIST_DIR, { recursive: true });

  // Copy static assets
  fs.copyFileSync(path.join(SRC_DIR, 'styles.css'), path.join(DIST_DIR, 'styles.css'));
  fs.copyFileSync(path.join(SRC_DIR, 'app.js'), path.join(DIST_DIR, 'app.js'));

  // Compile pages
  writePage('index.html', buildHomepage(vendors, latestCheck));
  for (const cat of CATEGORY_PAGES) {
    writePage(`${cat.slug}/index.html`, buildCategoryPage(cat, vendors, latestCheck));
  }
  writePage('get-featured/index.html', buildGetFeaturedPage(vendors, latestCheck));

  // Technical SEO
  buildTechnicalSeo(latestCheck);

  console.log(
    `Built ${CATEGORY_PAGES.length + 2} static HTML pages + SEO assets into dist/ from ${vendors.length} verified LA vendors.`
  );
}

main();
