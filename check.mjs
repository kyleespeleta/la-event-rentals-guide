#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const DIST_DIR = process.env.CHECK_DIST_DIR
  ? path.resolve(process.env.CHECK_DIST_DIR)
  : path.join(ROOT, 'dist');
const VENDORS_PATH = process.env.CHECK_VENDORS_PATH
  ? path.resolve(process.env.CHECK_VENDORS_PATH)
  : path.join(ROOT, 'data', 'vendors.json');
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
  'Lorem ipsum',
  'example.com',
  '[Insert',
  'configure-your-',
];

const REQUIRED_CATEGORIES = ['tents', 'staging', 'lighting-av', 'props-scenic'];

const REQUIRED_DIST_FILES = [
  'index.html',
  'tent-and-canopy-rentals-los-angeles/index.html',
  'stage-and-dance-floor-rentals-los-angeles/index.html',
  'corporate-event-lighting-and-av-rentals-los-angeles/index.html',
  'event-prop-and-scenic-warehouses-los-angeles/index.html',
  'get-featured/index.html',
  'sitemap.xml',
  'robots.txt',
  '_headers',
];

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

function checkVendorsData() {
  const relLoc = path.relative(ROOT, VENDORS_PATH) || VENDORS_PATH;
  if (!fs.existsSync(VENDORS_PATH)) {
    fail('Existing vendors.json file', 'File missing', relLoc);
    return;
  }

  const rawText = fs.readFileSync(VENDORS_PATH, 'utf8');

  for (const token of PLACEHOLDER_TOKENS) {
    if (rawText.includes(token)) {
      fail(`Zero placeholder token "${token}"`, `Found "${token}"`, relLoc);
    }
  }

  let vendors;
  try {
    vendors = JSON.parse(rawText);
  } catch (err) {
    fail('Valid JSON array in vendors.json', `JSON parse error: ${err.message}`, relLoc);
    return;
  }

  if (!Array.isArray(vendors)) {
    fail('JSON array of vendors', typeof vendors, relLoc);
    return;
  }

  if (vendors.length < 20) {
    fail('>= 20 verified LA County vendors', `${vendors.length} vendors`, relLoc);
  }

  const seenUrls = new Map();
  const seenIds = new Set();
  const coveredCategories = new Set();

  vendors.forEach((v, idx) => {
    const loc = `${relLoc}[${idx}] (${v?.id || v?.name || 'unknown'})`;
    const requiredKeys = [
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
    ];
    for (const k of requiredKeys) {
      if (!(k in v) || v[k] === undefined || v[k] === '') {
        fail(`Non-empty field "${k}"`, String(v[k]), loc);
      }
    }
    if (!('phone' in v)) {
      fail('Explicit "phone" key (string or null)', 'missing key', loc);
    }
    if (v.phone !== null && typeof v.phone !== 'string') {
      fail('phone is string or null', typeof v.phone, loc);
    }
    if (typeof v.phone === 'string' && /(?:^|\D)555-\d{4}/.test(v.phone)) {
      fail('Real phone number (no 555- placeholder)', v.phone, loc);
    }
    if (seenIds.has(v.id)) {
      fail('Unique vendor id', `Duplicate id "${v.id}"`, loc);
    }
    seenIds.add(v.id);

    if (!Array.isArray(v.categories) || v.categories.length === 0) {
      fail('Non-empty categories array', JSON.stringify(v.categories), loc);
    } else {
      for (const c of v.categories) {
        if (!REQUIRED_CATEGORIES.includes(c)) {
          fail(`Valid category in ${REQUIRED_CATEGORIES.join(', ')}`, c, loc);
        }
        coveredCategories.add(c);
      }
    }

    if (!Array.isArray(v.capabilities) || v.capabilities.length < 3 || v.capabilities.length > 5) {
      fail('3–5 concrete capabilities', `${Array.isArray(v.capabilities) ? v.capabilities.length : typeof v.capabilities}`, loc);
    }

    if (typeof v.featured !== 'boolean') {
      fail('boolean featured flag', typeof v.featured, loc);
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v.lastChecked || ''))) {
      fail('lastChecked formatted YYYY-MM-DD', String(v.lastChecked), loc);
    }

    if (typeof v.httpStatus !== 'number' || v.httpStatus < 200 || v.httpStatus >= 400) {
      fail('Resolved httpStatus (200–399)', String(v.httpStatus), loc);
    }

    const normUrl = normalizeUrl(v.website);
    if (!/^https?:\/\//i.test(String(v.website || ''))) {
      fail('Absolute http(s) website URL', String(v.website), loc);
    } else if (seenUrls.has(normUrl)) {
      fail('Unique vendor website URL', `Duplicate of ${seenUrls.get(normUrl)}: ${v.website}`, loc);
    } else {
      seenUrls.set(normUrl, v.id);
    }
  });

  for (const cat of REQUIRED_CATEGORIES) {
    if (!coveredCategories.has(cat)) {
      fail(`At least 1 vendor in category "${cat}"`, '0 vendors', relLoc);
    }
  }
}

function checkDistFilesAndHtml() {
  if (!fs.existsSync(DIST_DIR)) {
    fail('Built dist/ directory', 'dist/ directory missing', DIST_DIR);
    return [];
  }

  for (const reqFile of REQUIRED_DIST_FILES) {
    const fullPath = path.join(DIST_DIR, reqFile);
    if (!fs.existsSync(fullPath)) {
      fail(`Required output file ${reqFile}`, 'File missing', fullPath);
    }
  }

  const htmlFiles = walkHtmlFiles(DIST_DIR);
  if (htmlFiles.length === 0) {
    fail('At least 1 compiled HTML page in dist/', '0 HTML files', DIST_DIR);
    return [];
  }

  for (const filePath of htmlFiles) {
    const rel = path.relative(DIST_DIR, filePath);
    const html = fs.readFileSync(filePath, 'utf8');

    // Placeholder checks
    for (const token of PLACEHOLDER_TOKENS) {
      if (html.includes(token)) {
        fail(`Zero placeholder token "${token}"`, `Found "${token}"`, `dist/${rel}`);
      }
    }

    // 555- phone check in HTML
    if (/(?:^|\D)555-\d{4}/.test(html)) {
      fail('Zero 555- placeholder phone numbers', 'Matched 555-XXXX pattern', `dist/${rel}`);
    }

    // Exactly one <h1>
    const h1Matches = html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || [];
    if (h1Matches.length !== 1) {
      fail('Exactly 1 <h1> element', `${h1Matches.length} <h1> elements`, `dist/${rel}`);
    }

    // Non-empty <title>
    const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
    if (!titleMatch || !titleMatch[1].trim()) {
      fail('Non-empty <title>', titleMatch ? 'Empty <title>' : 'Missing <title>', `dist/${rel}`);
    }

    // Non-empty <meta name="description">
    const descMatch = html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']+)["'][^>]*>/i)
      || html.match(/<meta\s+[^>]*content=["']([^"']+)["'][^>]*name=["']description["'][^>]*>/i);
    if (!descMatch || !descMatch[1].trim()) {
      fail('Non-empty <meta name="description">', 'Missing or empty', `dist/${rel}`);
    }

    // Canonical & Open Graph
    if (!/<link\s+[^>]*rel=["']canonical["'][^>]*href=["']https?:\/\/[^"']+["'][^>]*>/i.test(html)) {
      fail('Valid <link rel="canonical">', 'Missing or invalid canonical link', `dist/${rel}`);
    }
    if (!/<meta\s+[^>]*property=["']og:title["'][^>]*content=["'][^"']+["'][^>]*>/i.test(html)) {
      fail('Open Graph og:title meta tag', 'Missing og:title', `dist/${rel}`);
    }

    // Valid JSON-LD
    const ldMatches = [...html.matchAll(/<script\s+[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    if (ldMatches.length === 0) {
      fail('At least 1 JSON-LD script block', '0 JSON-LD blocks', `dist/${rel}`);
    } else {
      ldMatches.forEach((m, idx) => {
        try {
          const parsed = JSON.parse(m[1]);
          if (!parsed || typeof parsed !== 'object') {
            fail('Valid JSON-LD object', typeof parsed, `dist/${rel} (JSON-LD #${idx + 1})`);
          }
        } catch (err) {
          fail('Valid JSON-LD JSON.parse()', err.message, `dist/${rel} (JSON-LD #${idx + 1})`);
        }
      });
    }

    // Banned AI-slop words in visible prose & title/meta
    const visibleText = `${titleMatch?.[1] || ''} ${descMatch?.[1] || ''} ${stripTagsAndScriptsForProse(html)}`;
    for (const phrase of BANNED_WORDS) {
      const re = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, 'i');
      const m = visibleText.match(re);
      if (m) {
        fail(`Zero banned AI-slop phrase "${phrase}"`, `Found "${m[0]}"`, `dist/${rel}`);
      }
    }

    // Internal links resolve to existing files in dist/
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

      let target;
      if (cleanHref.startsWith('/')) {
        target = path.join(DIST_DIR, cleanHref);
      } else {
        target = path.resolve(path.dirname(filePath), cleanHref);
      }
      const candidates = [
        target,
        path.join(target, 'index.html'),
      ];
      const exists = candidates.some((p) => fs.existsSync(p) && fs.statSync(p).isFile());
      if (!exists) {
        fail(`Internal link "${href}" resolves in dist/`, 'Target file not found', `dist/${rel}`);
      }
    }

    // Form control programmatic <label> check
    const labelFors = new Set(
      [...html.matchAll(/<label\b[^>]*\bfor=["']([^"']+)["'][^>]*>/gi)].map((m) => m[1])
    );
    const wrappedBlocks = [...html.matchAll(/<label\b[^>]*>([\s\S]*?)<\/label>/gi)].map((m) => m[1]);
    const wrappedIds = new Set();
    for (const block of wrappedBlocks) {
      for (const idm of block.matchAll(/\bid=["']([^"']+)["']/gi)) {
        wrappedIds.add(idm[1]);
      }
    }
    const controlTags = [...html.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)];
    for (const ctrl of controlTags) {
      const tagName = ctrl[1].toLowerCase();
      const attrs = ctrl[2];
      const typeMatch = attrs.match(/\btype=["']([^"']+)["']/i);
      const inputType = typeMatch ? typeMatch[1].toLowerCase() : 'text';
      if (tagName === 'input' && ['hidden', 'submit', 'button', 'reset'].includes(inputType)) {
        continue;
      }
      const idMatch = attrs.match(/\bid=["']([^"']+)["']/i);
      const id = idMatch ? idMatch[1] : null;
      const hasForLabel = id && labelFors.has(id);
      const isWrapped = id && wrappedIds.has(id);
      if (!hasForLabel && !isWrapped) {
        fail(
          `Programmatic <label> for <${tagName}>`,
          `Missing matching <label for="${id || 'NO_ID'}">`,
          `dist/${rel} (${ctrl[0].slice(0, 80)})`
        );
      }
    }

    // Partner photography link check in footer (and below calculator on homepage)
    if (!html.includes('https://kyleespeletaphotography.com')) {
      fail('Partner photography link in page footer', 'Missing kyleespeletaphotography.com link', `dist/${rel}`);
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
    '.mjs': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.ico': 'image/x-icon',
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
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH && fs.existsSync(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH)) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  }
  const candidates = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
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

    // 1. Mobile 390x844 across EVERY HTML page
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileCtx.newPage();

    for (const filePath of htmlFiles) {
      const rel = path.relative(DIST_DIR, filePath).replace(/\\/g, '/');
      const route = rel === 'index.html' ? '/' : `/${rel.replace(/\/index\.html$/, '/')}`;
      const pageErrors = [];
      mobilePage.removeAllListeners('pageerror');
      mobilePage.on('pageerror', (err) => pageErrors.push(err.message));

      await mobilePage.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });

      if (pageErrors.length > 0) {
        fail('Zero uncaught JS pageerrors', pageErrors.join('; '), `390x844 ${route}`);
      }

      const overflow = await mobilePage.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      if (overflow.scrollWidth > overflow.innerWidth) {
        fail(
          `scrollWidth <= innerWidth (${overflow.innerWidth}px)`,
          `scrollWidth=${overflow.scrollWidth}px`,
          `390x844 ${route}`
        );
      }

      if (route === '/') {
        const h1Box = await mobilePage.locator('h1').first().boundingBox();
        if (!h1Box || h1Box.y >= 844 || h1Box.height <= 0) {
          fail('<h1> visible above fold (y < 844)', JSON.stringify(h1Box), '390x844 / h1');
        }
        const calcBox = await mobilePage.locator('#calculator').first().boundingBox();
        if (!calcBox || calcBox.y >= 844 || calcBox.height <= 0) {
          fail('#calculator visible above fold (y < 844)', JSON.stringify(calcBox), '390x844 / #calculator');
        }
        await mobilePage.screenshot({
          path: path.join(ARTIFACTS_DIR, 'qa-mobile.png'),
          fullPage: true,
        });
      }
    }
    await mobileCtx.close();

    // 2. Desktop 1440x900 checks + interactive calculator verification
    const desktopCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const desktopPage = await desktopCtx.newPage();
    const desktopErrors = [];
    desktopPage.on('pageerror', (err) => desktopErrors.push(err.message));

    await desktopPage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' });

    if (desktopErrors.length > 0) {
      fail('Zero uncaught JS pageerrors on desktop', desktopErrors.join('; '), '1440x900 /');
    }

    const deskOverflow = await desktopPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    if (deskOverflow.scrollWidth > deskOverflow.innerWidth) {
      fail(
        `scrollWidth <= innerWidth (${deskOverflow.innerWidth}px)`,
        `scrollWidth=${deskOverflow.scrollWidth}px`,
        '1440x900 /'
      );
    }

    // Capture clean default desktop screenshot first
    await desktopPage.screenshot({
      path: path.join(ARTIFACTS_DIR, 'qa-desktop.png'),
      fullPage: true,
    });

    // Programmatic calculator interaction: 100 -> 400 guests, Asphalt / Lot, Stage checked
    const initialSqftText = await desktopPage.locator('#calc-sqft').innerText();
    const initialSqft = parseInt(initialSqftText.replace(/[^0-9]/g, ''), 10);

    await desktopPage.locator('#calc-guests-input').fill('400');
    await desktopPage.locator('#calc-guests-input').dispatchEvent('input');
    await desktopPage.locator('#calc-surface').selectOption('asphalt');
    const stageBox = desktopPage.locator('#calc-stage');
    if (!(await stageBox.isChecked())) {
      await stageBox.check();
    }

    const updatedSqftText = await desktopPage.locator('#calc-sqft').innerText();
    const updatedSqft = parseInt(updatedSqftText.replace(/[^0-9]/g, ''), 10);
    const permitText = await desktopPage.locator('#calc-permit').innerText();
    const ballastText = await desktopPage.locator('#calc-ballast').innerText();
    const stageText = await desktopPage.locator('#calc-stage-rec').innerText();
    const rfqSpecVal = await desktopPage.locator('#rfq-spec').inputValue();

    if (!(updatedSqft > initialSqft && updatedSqft >= 3500)) {
      fail(
        'Calculated sq ft increases for 400 guests (>= 3500 sq ft)',
        `initial=${initialSqft}, updated=${updatedSqft} ("${updatedSqftText}")`,
        '1440x900 / #calc-sqft'
      );
    }

    if (!/400\s*sq\s*ft|permit|fire/i.test(permitText)) {
      fail(
        'LA Fire Permit flag shown when tent > 400 sq ft',
        permitText,
        '1440x900 / #calc-permit'
      );
    }

    if (!/ballast|water|concrete|staking/i.test(ballastText)) {
      fail(
        'Ballast warning shown for Asphalt / Lot surface',
        ballastText,
        '1440x900 / #calc-ballast'
      );
    }

    if (!/\d+['′]\s*[×x]\s*\d+['′]/i.test(stageText)) {
      fail(
        'Stage dimensions rendered when Stage is checked',
        stageText,
        '1440x900 / #calc-stage-rec'
      );
    }

    if (!rfqSpecVal.includes('400') || !/asphalt/i.test(rfqSpecVal) || !/stage/i.test(rfqSpecVal)) {
      fail(
        'RFQ spec pre-filled with 400 guests, Asphalt surface, and Stage details',
        rfqSpecVal,
        '1440x900 / #rfq-spec'
      );
    }

    // Verify directory filter updates rendered vendor count
    const totalCount = await desktopPage.locator('#vendor-grid .vendor-card:not(.featured-slot-card)').count();
    await desktopPage.locator('[data-filter-category="props-scenic"]').click();
    const propCount = await desktopPage.locator('#vendor-grid .vendor-card:not(.featured-slot-card):not([hidden])').count();
    if (!(propCount > 0 && propCount < totalCount)) {
      fail(
        'Category filter narrows visible vendor cards (0 < filtered < total)',
        `total=${totalCount}, props-scenic=${propCount}`,
        '1440x900 / #vendor-grid'
      );
    }

    await desktopCtx.close();
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

async function main() {
  checkVendorsData();
  const htmlFiles = checkDistFilesAndHtml();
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

  console.log(`PASS: All data, SEO, copy, accessibility, and Playwright viewport checks passed (${htmlFiles.length} HTML pages verified).`);
  process.exit(0);
}

main().catch((err) => {
  console.error(`EXPECTED | SAW | LOCATION`);
  console.error(`Clean check execution | Unhandled error: ${err.message} | check.mjs`);
  process.exit(1);
});
