#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { CATEGORY_SLOTS, SITE_URL } from './config.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const DIST_DIR = process.env.CHECK_DIST_DIR
  ? path.resolve(process.env.CHECK_DIST_DIR)
  : path.join(ROOT, 'dist');
const MARKETS_PATH = path.join(ROOT, 'data', 'markets.json');
const VENDORS_DIR = path.join(ROOT, 'data', 'vendors');
const ARTIFACTS_DIR = process.env.CHECK_ARTIFACTS_DIR
  ? path.resolve(process.env.CHECK_ARTIFACTS_DIR)
  : path.join(ROOT, 'artifacts');

const BANNED_WORDS = [
  'seamless',
  'elevate',
  'unlock',
  'premier',
  'revolutionary',
  'cutting-edge',
  'unparalleled',
  'bespoke solutions',
  'look no further',
  "whether you're planning",
  'dive in',
  'delve',
];

const PLACEHOLDER_TOKENS = [
  'TODO',
  'REPLACE_',
  'Lorem ipsum',
  'example.com',
  'YOURDOMAIN.COM',
  '[Insert',
  'configure-your-',
];

const VALID_CATEGORIES = ['tents', 'staging', 'lighting-av', 'power-climate', 'props-scenic'];
const REQUIRED_LA_CATEGORIES = ['tents', 'staging', 'lighting-av', 'props-scenic'];
const LA_CAT_SLUGS = CATEGORY_SLOTS.map((c) => c.slug);

const failures = [];

function fail(expected, saw, location) {
  failures.push({ expected, saw, location });
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function walkHtmlFiles(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results.sort();
}

function normalizeUrl(raw) {
  try {
    const u = new URL(raw);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    const pathname = u.pathname.replace(/\/+$/, '');
    return `${host}${pathname}`;
  } catch {
    return String(raw || '').trim().toLowerCase();
  }
}

function stripTagsAndScriptsForProse(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"');
}

function checkMarketsAndVendors() {
  if (!fs.existsSync(MARKETS_PATH)) {
    fail('Existing data/markets.json', 'File missing', MARKETS_PATH);
    return [];
  }

  const rawMarkets = fs.readFileSync(MARKETS_PATH, 'utf8');
  for (const token of PLACEHOLDER_TOKENS) {
    if (rawMarkets.includes(token)) {
      fail(`Zero placeholder token "${token}"`, `Found "${token}"`, 'data/markets.json');
    }
  }

  let markets;
  try {
    markets = JSON.parse(rawMarkets);
  } catch (err) {
    fail('Valid JSON in data/markets.json', err.message, 'data/markets.json');
    return [];
  }

  if (!Array.isArray(markets) || markets.length !== 15) {
    fail('15 markets in data/markets.json', `${Array.isArray(markets) ? markets.length : typeof markets}`, 'data/markets.json');
  }

  const marketSlugs = new Set(markets.map((m) => m.slug));
  if (marketSlugs.size !== markets.length) {
    fail('Unique market slugs', `${marketSlugs.size} unique of ${markets.length}`, 'data/markets.json');
  }

  for (const m of markets) {
    const loc = `data/markets.json (${m.slug})`;
    for (const k of [
      'slug',
      'name',
      'shortName',
      'state',
      'stateName',
      'regionGroup',
      'metaTitle',
      'metaDescription',
      'heroSummary',
      'weatherAndBallastNotes',
      'permittingOverview',
      'permitShortFlag',
    ]) {
      if (!m[k] || typeof m[k] !== 'string' || !m[k].trim()) {
        fail(`Non-empty "${k}"`, String(m[k]), loc);
      }
    }

    // Validate slot inventory block
    if (!m.inventory || !m.inventory.metroHero || typeof m.inventory.metroHero.available !== 'boolean') {
      fail('inventory.metroHero.available boolean', JSON.stringify(m.inventory?.metroHero), loc);
    }
    if (!m.inventory?.categories || typeof m.inventory.categories !== 'object') {
      fail('inventory.categories map', String(m.inventory?.categories), loc);
    } else {
      for (const catSlug of LA_CAT_SLUGS) {
        const slot = m.inventory.categories[catSlug];
        if (!slot || typeof slot.available !== 'boolean' || !('partnerId' in slot)) {
          fail(`inventory.categories["${catSlug}"] { available, partnerId }`, JSON.stringify(slot), loc);
        }
      }
    }

    if (!Array.isArray(m.conventionAnchors) || m.conventionAnchors.length < 3) {
      fail('>= 3 conventionAnchors', `${m.conventionAnchors?.length}`, loc);
    }
    if (!Array.isArray(m.warehouseCorridors) || m.warehouseCorridors.length < 3) {
      fail('>= 3 warehouseCorridors', `${m.warehouseCorridors?.length}`, loc);
    }
    if (!Array.isArray(m.faqs) || m.faqs.length < 3) {
      fail('>= 3 city-specific FAQs', `${m.faqs?.length}`, loc);
    }
    if (!m.localLogistics || typeof m.localLogistics !== 'object') {
      fail('localLogistics object present', String(m.localLogistics), loc);
    } else {
      for (const lk of ['ahjAuthority', 'permitLeadTime', 'peakSeasons', 'unionAndDockNotes', 'ballastAndWindSummary']) {
        if (!m.localLogistics[lk] || typeof m.localLogistics[lk] !== 'string' || !m.localLogistics[lk].trim()) {
          fail(`Non-empty localLogistics.${lk}`, String(m.localLogistics[lk]), loc);
        }
      }
    }
    if (!Array.isArray(m.nearbyMarkets) || m.nearbyMarkets.length < 2) {
      fail('>= 2 nearbyMarkets', `${m.nearbyMarkets?.length}`, loc);
    } else {
      for (const nm of m.nearbyMarkets) {
        if (!marketSlugs.has(nm) || nm === m.slug) {
          fail('Valid distinct nearbyMarket slug', nm, loc);
        }
      }
    }

    const vPath = path.join(VENDORS_DIR, `${m.slug}.json`);
    if (!fs.existsSync(vPath)) {
      fail(`Existing vendor file for ${m.slug}`, 'File missing', vPath);
      continue;
    }

    const rawVendors = fs.readFileSync(vPath, 'utf8');
    for (const token of PLACEHOLDER_TOKENS) {
      if (rawVendors.includes(token)) {
        fail(`Zero placeholder token "${token}"`, `Found "${token}"`, `data/vendors/${m.slug}.json`);
      }
    }

    let vendors;
    try {
      vendors = JSON.parse(rawVendors);
    } catch (err) {
      fail('Valid JSON array', err.message, `data/vendors/${m.slug}.json`);
      continue;
    }

    const minCount = m.slug === 'los-angeles' ? 24 : 5;
    if (!Array.isArray(vendors) || vendors.length < minCount) {
      fail(`>= ${minCount} verified vendors for ${m.slug}`, `${Array.isArray(vendors) ? vendors.length : typeof vendors}`, `data/vendors/${m.slug}.json`);
      continue;
    }

    const seenIds = new Set();
    const seenUrls = new Map();
    const coveredCats = new Set();

    vendors.forEach((v, idx) => {
      const vloc = `data/vendors/${m.slug}.json[${idx}] (${v?.id || v?.name || 'unknown'})`;
      for (const k of [
        'id',
        'name',
        'categories',
        'region',
        'address',
        'website',
        'foundedOrScale',
        'capabilities',
        'featured',
        'lastChecked',
        'httpStatus',
      ]) {
        if (!(k in v) || v[k] === undefined || v[k] === '') {
          fail(`Non-empty field "${k}"`, String(v[k]), vloc);
        }
      }
      if (!('phone' in v) || (v.phone !== null && typeof v.phone !== 'string')) {
        fail('phone is string or null', String(v.phone), vloc);
      }
      if (typeof v.phone === 'string' && /(?:^|\D)555-\d{4}/.test(v.phone)) {
        fail('Real phone number (no 555-)', v.phone, vloc);
      }
      if (seenIds.has(v.id)) fail('Unique vendor id', `Duplicate "${v.id}"`, vloc);
      seenIds.add(v.id);

      if (!Array.isArray(v.categories) || v.categories.length === 0) {
        fail('Non-empty categories array', JSON.stringify(v.categories), vloc);
      } else {
        for (const c of v.categories) {
          if (!VALID_CATEGORIES.includes(c)) fail('Valid category', c, vloc);
          coveredCats.add(c);
        }
      }

      if (!Array.isArray(v.capabilities) || v.capabilities.length < 3 || v.capabilities.length > 5) {
        fail('3–5 capabilities', `${v.capabilities?.length}`, vloc);
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v.lastChecked || ''))) {
        fail('lastChecked YYYY-MM-DD', String(v.lastChecked), vloc);
      }
      if (typeof v.httpStatus !== 'number' || v.httpStatus < 200 || v.httpStatus >= 400) {
        fail('httpStatus 200–399', String(v.httpStatus), vloc);
      }

      const normUrl = normalizeUrl(v.website);
      if (!/^https?:\/\//i.test(String(v.website || ''))) {
        fail('Absolute http(s) URL', String(v.website), vloc);
      } else if (seenUrls.has(normUrl)) {
        fail('Unique vendor URL within market', `Duplicate of ${seenUrls.get(normUrl)}: ${v.website}`, vloc);
      } else {
        seenUrls.set(normUrl, v.id);
      }
    });

    if (m.slug === 'los-angeles') {
      for (const reqCat of REQUIRED_LA_CATEGORIES) {
        if (!coveredCats.has(reqCat)) fail(`LA category "${reqCat}" covered`, '0 vendors', 'data/vendors/los-angeles.json');
      }
    }
  }

  return markets;
}

function checkDistFilesAndHtml(markets) {
  if (!fs.existsSync(DIST_DIR)) {
    fail('Built dist/ directory', 'dist/ missing', DIST_DIR);
    return [];
  }

  const requiredFiles = [
    'index.html',
    'calculator/index.html',
    'permits/index.html',
    'advertise/index.html',
    'advertise/welcome/index.html',
    'about/index.html',
    'contact/index.html',
    'privacy/index.html',
    'terms/index.html',
    '404.html',
    'favicon.svg',
    'og-image.png',
    'sitemap.xml',
    'robots.txt',
    '_headers',
    '_redirects',
    ...markets.map((m) => `${m.slug}/index.html`),
    ...LA_CAT_SLUGS.map((s) => `los-angeles/${s}/index.html`),
  ];

  for (const reqFile of requiredFiles) {
    const full = path.join(DIST_DIR, reqFile);
    if (!fs.existsSync(full)) {
      fail(`Required output file ${reqFile}`, 'File missing', full);
    }
  }

  // Verify sitemap lists canonical URLs and EXCLUDES /advertise/welcome/
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    const sm = fs.readFileSync(sitemapPath, 'utf8');
    if (!sm.includes(`${SITE_URL}/`)) fail('sitemap.xml contains SITE_URL', 'Missing', 'dist/sitemap.xml');
    if (sm.includes('/advertise/welcome/')) {
      fail('sitemap.xml excludes /advertise/welcome/', 'Found welcome route in sitemap.xml', 'dist/sitemap.xml');
    }
    if (sm.includes('/404.html')) {
      fail('sitemap.xml excludes /404.html', 'Found 404.html in sitemap.xml', 'dist/sitemap.xml');
    }
    for (const m of markets) {
      if (!sm.includes(`${SITE_URL}/${m.slug}/`)) {
        fail(`sitemap.xml contains /${m.slug}/`, 'Missing', 'dist/sitemap.xml');
      }
    }
  }

  // Verify _redirects has legacy LA 301s
  const redirectsPath = path.join(DIST_DIR, '_redirects');
  if (fs.existsSync(redirectsPath)) {
    const rd = fs.readFileSync(redirectsPath, 'utf8');
    if (!rd.includes('/tent-and-canopy-rentals-los-angeles /los-angeles/tent-and-canopy-rentals/ 301')) {
      fail('Legacy LA 301 redirects in _redirects', 'Missing redirect rule', 'dist/_redirects');
    }
    if (!rd.includes('/get-featured /advertise/ 301')) {
      fail('Legacy /get-featured 301 redirect in _redirects', 'Missing redirect rule', 'dist/_redirects');
    }
  }

  const htmlFiles = walkHtmlFiles(DIST_DIR);
  const seenTitles = new Map();
  const seenDescs = new Map();
  const seenCanonicals = new Map();
  const marketSlugSet = new Set(markets.map((m) => m.slug));

  for (const filePath of htmlFiles) {
    const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
    const html = fs.readFileSync(filePath, 'utf8');

    for (const token of PLACEHOLDER_TOKENS) {
      if (html.includes(token)) {
        fail(`Zero placeholder token "${token}"`, `Found "${token}"`, `dist/${rel}`);
      }
    }
    if (/(?:^|\D)555-\d{4}/.test(html)) {
      fail('Zero 555- placeholder phone numbers', 'Matched 555-XXXX', `dist/${rel}`);
    }

    if (rel === 'advertise/welcome/index.html' || rel === '404.html') {
      if (!/<meta\s+[^>]*name=["']robots["'][^>]*content=["']noindex,\s*nofollow["']/i.test(html)) {
        fail(`noindex, nofollow meta tag on ${rel}`, 'Missing or incorrect robots meta', `dist/${rel}`);
      }
    }

    const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
    if (h1Matches.length !== 1) {
      fail('Exactly 1 <h1> element', `${h1Matches.length} <h1>`, `dist/${rel}`);
    }

    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].trim() : '';
    if (!title) {
      fail('Non-empty <title>', 'Missing/empty', `dist/${rel}`);
    } else if (seenTitles.has(title)) {
      fail('Unique <title>', `Duplicate of ${seenTitles.get(title)}`, `dist/${rel}`);
    } else {
      seenTitles.set(title, rel);
    }

    const descMatch =
      html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']+)["'][^>]*>/i) ||
      html.match(/<meta\s+[^>]*content=["']([^"']+)["'][^>]*name=["']description["'][^>]*>/i);
    const desc = descMatch ? descMatch[1].trim() : '';
    if (!desc) {
      fail('Non-empty <meta name="description">', 'Missing/empty', `dist/${rel}`);
    } else if (seenDescs.has(desc)) {
      fail('Unique <meta name="description">', `Duplicate of ${seenDescs.get(desc)}`, `dist/${rel}`);
    } else {
      seenDescs.set(desc, rel);
    }

    const canonMatch = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i);
    const canonical = canonMatch ? canonMatch[1].trim() : '';
    const expectedPath =
      rel === 'index.html'
        ? '/'
        : rel === '404.html'
          ? '/404.html'
          : `/${rel.replace(/\/index\.html$/, '/')}`;
    const expectedCanon = `${SITE_URL}${expectedPath}`;
    if (canonical !== expectedCanon) {
      fail(`Canonical equals ${expectedCanon}`, canonical || 'missing', `dist/${rel}`);
    } else if (seenCanonicals.has(canonical)) {
      fail('Unique canonical tag', `Duplicate of ${seenCanonicals.get(canonical)}`, `dist/${rel}`);
    } else {
      seenCanonicals.set(canonical, rel);
    }

    for (const og of ['og:title', 'og:description', 'og:url', 'og:type', 'og:image']) {
      if (!new RegExp(`<meta\\s+[^>]*property=["']${og}["'][^>]*content=["'][^"']+["']`, 'i').test(html)) {
        fail(`OpenGraph ${og}`, 'Missing', `dist/${rel}`);
      }
    }

    const isNoindex = rel === '404.html' || rel === 'advertise/welcome/index.html';
    if (!isNoindex) {
      const decodedTitle = title.replace(/&amp;/g, '&').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—');
      const decodedDesc = desc.replace(/&amp;/g, '&').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—');
      if (decodedTitle.length > 62) {
        fail('SERP <title> <= 62 chars', `${decodedTitle.length} chars ("${decodedTitle}")`, `dist/${rel}`);
      }
      if (decodedDesc.length < 110 || decodedDesc.length > 160) {
        fail('SERP meta description 110–160 chars', `${decodedDesc.length} chars`, `dist/${rel}`);
      }
    }

    const ldMatches = [...html.matchAll(/<script\s+[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    const ldTypes = new Set();
    if (ldMatches.length === 0) {
      fail('>= 1 JSON-LD block', '0', `dist/${rel}`);
    } else {
      ldMatches.forEach((m, idx) => {
        try {
          const parsed = JSON.parse(m[1]);
          if (parsed && parsed['@type']) ldTypes.add(parsed['@type']);
        } catch (err) {
          fail('Valid JSON-LD', err.message, `dist/${rel} (#${idx + 1})`);
        }
      });
    }

    const topSlug = expectedPath.replace(/^\/|\/$/g, '');
    if (marketSlugSet.has(topSlug)) {
      for (const reqType of ['BreadcrumbList', 'ItemList', 'FAQPage']) {
        if (!ldTypes.has(reqType)) {
          fail(`JSON-LD @type "${reqType}" on city hub`, `Found: ${Array.from(ldTypes).join(', ')}`, `dist/${rel}`);
        }
      }
    }

    if (rel === 'advertise/index.html' || rel === 'permits/index.html') {
      for (const reqType of ['BreadcrumbList', 'WebPage', 'FAQPage']) {
        if (!ldTypes.has(reqType)) {
          fail(`JSON-LD @type "${reqType}" on /${rel.replace('/index.html', '/')}`, `Found: ${Array.from(ldTypes).join(', ')}`, `dist/${rel}`);
        }
      }
    }

    const visibleText = `${title} ${desc} ${stripTagsAndScriptsForProse(html)}`;
    for (const phrase of BANNED_WORDS) {
      const re = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, 'i');
      const m = visibleText.match(re);
      if (m) {
        fail(`Zero banned phrase "${phrase}"`, `Found "${m[0]}"`, `dist/${rel}`);
      }
    }

    const hrefMatches = [...html.matchAll(/\bhref=["']([^"']+)["']/gi)];
    for (const m of hrefMatches) {
      const href = m[1].trim();
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:')
      ) {
        continue;
      }
      const cleanHref = href.split('#')[0].split('?')[0];
      if (!cleanHref) continue;
      const target = cleanHref.startsWith('/')
        ? path.join(DIST_DIR, cleanHref)
        : path.resolve(path.dirname(filePath), cleanHref);
      const exists = [target, path.join(target, 'index.html')].some(
        (p) => fs.existsSync(p) && fs.statSync(p).isFile()
      );
      if (!exists) {
        fail(`Internal link "${href}" resolves`, 'Not found in dist/', `dist/${rel}`);
      }
    }

    const labelFors = new Set(
      [...html.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["'][^>]*>/gi)].map((m) => m[1])
    );
    const wrappedIds = new Set();
    for (const block of [...html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/gi)].map((m) => m[1])) {
      for (const idm of block.matchAll(/\bid=["']([^"']+)["']/gi)) wrappedIds.add(idm[1]);
    }
    for (const ctrl of [...html.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)]) {
      const tagName = ctrl[1].toLowerCase();
      const attrs = ctrl[2];
      const typeMatch = attrs.match(/\btype=["']([^"']+)["']/i);
      const inputType = typeMatch ? typeMatch[1].toLowerCase() : 'text';
      if (tagName === 'input' && ['hidden', 'submit', 'button', 'reset'].includes(inputType)) continue;
      const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      const id = idMatch ? idMatch[1] : null;
      if (!(id && (labelFors.has(id) || wrappedIds.has(id)))) {
        fail(`Programmatic <label> for <${tagName}>`, `id="${id || 'NO_ID'}"`, `dist/${rel}`);
      }
    }

    if (!html.includes('https://kyleespeletaphotography.com')) {
      fail('Partner photography link in footer', 'Missing', `dist/${rel}`);
    }
  }

  return htmlFiles;
}

function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
  };
  return map[ext] || 'application/octet-stream';
}

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      const safePath = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '');
      let filePath = path.join(rootDir, safePath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': getMimeType(filePath) });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

function resolveChromeExecutable() {
  if (
    process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH &&
    fs.existsSync(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)
  ) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return undefined;
}

async function checkBrowserViewports(htmlFiles) {
  if (htmlFiles.length === 0) return;

  fs.mkdirSync(ARTIFACTS_DIR, { recursive: true });
  const { server, baseUrl } = await startStaticServer(DIST_DIR);
  const executablePath = resolveChromeExecutable();
  const launchOpts = { headless: true };
  if (executablePath) launchOpts.executablePath = executablePath;

  let browser;
  try {
    browser = await chromium.launch(launchOpts);

    // 1. Mobile 390x844 across ALL HTML pages
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileCtx.newPage();

    for (const filePath of htmlFiles) {
      const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
      const route = rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '/')}`;
      const pageErrors = [];
      mobilePage.removeAllListeners('pageerror');
      mobilePage.on('pageerror', (err) => pageErrors.push(err.message));

      const res = await mobilePage.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
      if (!res || res.status() !== 200) {
        fail('HTTP 200', String(res?.status()), `390x844 ${route}`);
      }
      if (pageErrors.length > 0) {
        fail('Zero uncaught JS pageerrors', pageErrors.join('; '), `390x844 ${route}`);
      }

      const overflow = await mobilePage.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      if (overflow.scrollWidth > overflow.innerWidth) {
        fail(`scrollWidth <= ${overflow.innerWidth}px`, `scrollWidth=${overflow.scrollWidth}px`, `390x844 ${route}`);
      }

      if (route === '/' || route === '/calculator/') {
        const h1Box = await mobilePage.locator('h1').first().boundingBox();
        if (!h1Box || h1Box.y >= 844 || h1Box.height <= 0) {
          fail('<h1> visible above fold (y < 844)', JSON.stringify(h1Box), `390x844 ${route} h1`);
        }
      }

      if (route === '/') {
        await mobilePage.screenshot({
          path: path.join(ARTIFACTS_DIR, 'qa-mobile.png'),
          fullPage: true,
        });
      }
    }
    await mobileCtx.close();

    // 2. Desktop 1440x900 checks + interactive calculator + /advertise/ + filters
    const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const desktopPage = await desktopCtx.newPage();
    const desktopErrors = [];
    desktopPage.on('pageerror', (err) => desktopErrors.push(err.message));

    for (const route of ['/', '/calculator/', '/permits/', '/los-angeles/', '/chicago/', '/advertise/', '/advertise/welcome/']) {
      await desktopPage.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
      const ov = await desktopPage.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      if (ov.scrollWidth > ov.innerWidth) {
        fail(`Desktop scrollWidth <= ${ov.innerWidth}px`, `scrollWidth=${ov.scrollWidth}px`, `1440x900 ${route}`);
      }
      if (route === '/') {
        await desktopPage.screenshot({
          path: path.join(ARTIFACTS_DIR, 'qa-desktop.png'),
          fullPage: true,
        });
      }
      if (route === '/advertise/') {
        await desktopPage.screenshot({
          path: path.join(ARTIFACTS_DIR, 'qa-advertise-desktop.png'),
          fullPage: true,
        });
      }
    }

    // Calculator interaction test
    await desktopPage.goto(`${baseUrl}/calculator/`, { waitUntil: 'networkidle' });
    const initialSqft = parseInt((await desktopPage.locator('#calc-sqft').innerText()).replace(/[^0-9]/g, ''), 10);
    await desktopPage.locator('#calc-guests-input').fill('400');
    await desktopPage.locator('#calc-guests-input').dispatchEvent('input');
    await desktopPage.locator('#calc-surface').selectOption('asphalt');
    await desktopPage.locator('#calc-market').selectOption('chicago');
    const stageBox = desktopPage.locator('#calc-stage');
    if (!(await stageBox.isChecked())) await stageBox.check();

    const updatedSqft = parseInt((await desktopPage.locator('#calc-sqft').innerText()).replace(/[^0-9]/g, ''), 10);
    const permitText = await desktopPage.locator('#calc-permit').innerText();
    const ballastText = await desktopPage.locator('#calc-ballast').innerText();
    const stageText = await desktopPage.locator('#calc-stage-rec').innerText();
    const rfqSpecVal = await desktopPage.locator('#rfq-spec').inputValue();
    const marketHref = await desktopPage.locator('#calc-market-link').getAttribute('href');

    if (!(updatedSqft > initialSqft && updatedSqft >= 3500)) {
      fail('Calculated sq ft >= 3500 for 400 guests', `${updatedSqft}`, '/calculator/ #calc-sqft');
    }
    if (!/chicago/i.test(permitText)) {
      fail('Chicago permit flag shown when Chicago selected', permitText, '/calculator/ #calc-permit');
    }
    if (!/ballast|staking/i.test(ballastText)) {
      fail('Ballast warning shown for asphalt', ballastText, '/calculator/ #calc-ballast');
    }
    if (!/\d+['′]\s*[×x]\s*\d+['′]/i.test(stageText)) {
      fail('Stage dimensions shown', stageText, '/calculator/ #calc-stage-rec');
    }
    if (!rfqSpecVal.includes('400') || !/chicago/i.test(rfqSpecVal)) {
      fail('RFQ spec includes 400 guests and Chicago', rfqSpecVal, '/calculator/ #rfq-spec');
    }
    if (marketHref !== '/chicago/') {
      fail('#calc-market-link href updates to /chicago/', String(marketHref), '/calculator/ #calc-market-link');
    }

    // Deep-link test: /calculator/?market=miami
    await desktopPage.goto(`${baseUrl}/calculator/?market=miami`, { waitUntil: 'networkidle' });
    const miamiVal = await desktopPage.locator('#calc-market').inputValue();
    const miamiHref = await desktopPage.locator('#calc-market-link').getAttribute('href');
    if (miamiVal !== 'miami' || miamiHref !== '/miami/') {
      fail('Query param ?market=miami selects Miami', `val=${miamiVal}, href=${miamiHref}`, '/calculator/?market=miami');
    }

    // Two-tier /advertise/?market=chicago interactive test
    await desktopPage.goto(`${baseUrl}/advertise/?market=chicago`, { waitUntil: 'networkidle' });
    const advMarketVal = await desktopPage.locator('#adv-market').inputValue();
    const featMarketVal = await desktopPage.locator('#feat-market').inputValue();
    const availText = await desktopPage.locator('#adv-availability').innerText();
    const heroMonthlyText = await desktopPage.locator('#hero-price').innerText();
    const catMonthlyText = await desktopPage.locator('#cat-price').innerText();

    if (advMarketVal !== 'chicago' || featMarketVal !== 'chicago') {
      fail('/advertise/?market=chicago pre-selects chicago', `adv=${advMarketVal}, feat=${featMarketVal}`, '/advertise/?market=chicago');
    }
    if (!availText.includes('OPEN (1 of 1)')) {
      fail('Availability matrix shows OPEN (1 of 1)', availText, '/advertise/ #adv-availability');
    }
    if (heroMonthlyText.trim() !== '$199' || catMonthlyText.trim() !== '$149') {
      fail('Monthly prices are $199 and $149', `hero=${heroMonthlyText}, cat=${catMonthlyText}`, '/advertise/');
    }

    const heroMonthlyHref = await desktopPage.locator('#hero-cta').getAttribute('href');
    const catMonthlyHref = await desktopPage.locator('#cat-cta').getAttribute('href');
    if (!heroMonthlyHref?.startsWith('https://buy.stripe.com/dRm7sNgjhckjbZf2iWbEA08?client_reference_id=')) {
      fail('Monthly #hero-cta points to live Stripe Hero Monthly link', heroMonthlyHref, '/advertise/ #hero-cta');
    }
    if (!catMonthlyHref?.startsWith('https://buy.stripe.com/dRm8wRgjhbgf4wNe1EbEA0a?client_reference_id=')) {
      fail('Monthly #cat-cta points to live Stripe Cat Monthly link', catMonthlyHref, '/advertise/ #cat-cta');
    }

    await desktopPage.locator('[data-billing="annual"]').click();
    const heroAnnualText = await desktopPage.locator('#hero-price').innerText();
    const catAnnualText = await desktopPage.locator('#cat-price').innerText();
    const featBillingVal = await desktopPage.locator('#feat-billing').inputValue();
    if (heroAnnualText.trim() !== '$1,990' || catAnnualText.trim() !== '$1,490' || featBillingVal !== 'annual') {
      fail('Annual toggle updates prices to $1,990/$1,490 and form billing', `hero=${heroAnnualText}, cat=${catAnnualText}, billing=${featBillingVal}`, '/advertise/');
    }

    const heroAnnualHref = await desktopPage.locator('#hero-cta').getAttribute('href');
    const catAnnualHref = await desktopPage.locator('#cat-cta').getAttribute('href');
    if (!heroAnnualHref?.startsWith('https://buy.stripe.com/3cIcN7eb90BBfbraPsbEA0k?client_reference_id=')) {
      fail('Annual #hero-cta points to live Stripe Hero Annual link', heroAnnualHref, '/advertise/ #hero-cta');
    }
    if (!catAnnualHref?.startsWith('https://buy.stripe.com/14A3cx8QP5VV2oF8HkbEA0b?client_reference_id=')) {
      fail('Annual #cat-cta points to live Stripe Cat Annual link', catAnnualHref, '/advertise/ #cat-cta');
    }

    // Directory filter test on /los-angeles/ and /las-vegas/
    await desktopPage.goto(`${baseUrl}/los-angeles/`, { waitUntil: 'networkidle' });
    const laTotal = await desktopPage.locator('#vendor-grid .vendor-card:not(.featured-slot-card)').count();
    await desktopPage.locator('[data-filter-category="props-scenic"]').click();
    const laProps = await desktopPage.locator('#vendor-grid .vendor-card:not(.featured-slot-card):not([hidden])').count();
    if (!(laProps > 0 && laProps < laTotal)) {
      fail('LA category filter narrows cards', `total=${laTotal}, props=${laProps}`, '/los-angeles/');
    }

    await desktopPage.goto(`${baseUrl}/las-vegas/`, { waitUntil: 'networkidle' });
    const lvTotal = await desktopPage.locator('#vendor-grid .vendor-card:not(.featured-slot-card)').count();
    await desktopPage.locator('[data-filter-category="tents"]').click();
    const lvTents = await desktopPage.locator('#vendor-grid .vendor-card:not(.featured-slot-card):not([hidden])').count();
    if (!(lvTents > 0 && lvTents < lvTotal)) {
      fail('Las Vegas category filter narrows cards', `total=${lvTotal}, tents=${lvTents}`, '/las-vegas/');
    }

    if (desktopErrors.length > 0) {
      fail('Zero uncaught JS pageerrors on desktop', desktopErrors.join('; '), '1440x900');
    }

    await desktopCtx.close();
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

async function main() {
  const markets = checkMarketsAndVendors();
  const htmlFiles = checkDistFilesAndHtml(markets);
  if (!process.env.SKIP_BROWSER_CHECK) {
    await checkBrowserViewports(htmlFiles);
  }

  if (failures.length > 0) {
    console.error(`\nFAIL: ${failures.length} check(s) failed:\n`);
    console.error('EXPECTED | SAW | LOCATION');
    console.error('---|---|---');
    for (const f of failures) {
      console.error(`${f.expected} | ${f.saw} | ${f.location}`);
    }
    process.exit(1);
  }

  console.log(
    `PASS: All ${markets.length} markets, inventory schema, unique SEO/canonical/JSON-LD, /advertise/ two-tier & welcome noindex, copy, accessibility, redirects, and Playwright viewport checks passed (${htmlFiles.length} HTML pages verified).`
  );
  process.exit(0);
}

main().catch((err) => {
  console.error('EXPECTED | SAW | LOCATION');
  console.error(`Clean check execution | Unhandled error: ${err.message} | check.mjs`);
  process.exit(1);
});
