#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const MARKETS_PATH = path.join(ROOT, 'data', 'markets.json');
const VENDORS_DIR = path.join(ROOT, 'data', 'vendors');
const REPORT_PATH = path.join(ROOT, 'artifacts', 'vendor-health-report.md');

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function curlProbe(url, timeoutSec = 12) {
  try {
    const { stdout } = await execFileAsync('curl', [
      '-sS',
      '-L',
      '--max-time',
      String(timeoutSec),
      '-A',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
      '-o',
      '/dev/null',
      '-w',
      '%{http_code} %{url_effective}',
      url,
    ]);
    const parts = stdout.trim().split(/\s+/);
    const status = Number(parts[0]) || 0;
    const finalUrl = parts.slice(1).join(' ') || url;
    if (status >= 200 && status < 400) {
      return { status, finalUrl, error: null };
    }
    return { status, finalUrl, error: `HTTP ${status}` };
  } catch (err) {
    return { status: 0, finalUrl: url, error: err.message || 'curl error' };
  }
}

async function probeUrl(url, timeoutMs = 12000) {
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: ctrl.signal,
        headers: {
          'User-Agent': USER_AGENT,
          Accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
        },
      });
      clearTimeout(timer);
      const result = { status: res.status, finalUrl: res.url, error: null };
      if (result.status >= 200 && result.status < 400) {
        return result;
      }
      if (attempt === 2) return await curlProbe(url);
    } catch (err) {
      clearTimeout(timer);
      if (attempt === 2) {
        return await curlProbe(url);
      }
      await new Promise((r) => setTimeout(r, 800));
    }
  }
  return { status: 0, finalUrl: url, error: 'Unknown error' };
}

async function runPool(items, concurrency, fn) {
  const results = new Array(items.length);
  let nextIdx = 0;
  async function worker() {
    while (nextIdx < items.length) {
      const idx = nextIdx++;
      results[idx] = await fn(items[idx], idx);
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

async function main() {
  const marketArg = process.argv.find((a) => a.startsWith('--market='));
  const targetMarket = marketArg ? marketArg.split('=')[1].trim() : null;

  let marketSlugs = [];
  if (fs.existsSync(MARKETS_PATH)) {
    const markets = JSON.parse(fs.readFileSync(MARKETS_PATH, 'utf8'));
    marketSlugs = markets.map((m) => m.slug);
  } else {
    marketSlugs = fs
      .readdirSync(VENDORS_DIR)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''))
      .sort();
  }

  if (targetMarket) {
    marketSlugs = marketSlugs.filter((s) => s === targetMarket);
    if (marketSlugs.length === 0) {
      console.error(`Market "${targetMarket}" not found.`);
      process.exit(1);
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const allTasks = [];
  const marketData = new Map();

  for (const slug of marketSlugs) {
    const filePath = path.join(VENDORS_DIR, `${slug}.json`);
    if (!fs.existsSync(filePath)) {
      console.warn(`SKIP ${slug}: ${filePath} missing`);
      continue;
    }
    const vendors = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    marketData.set(slug, { filePath, vendors });
    for (const vendor of vendors) {
      allTasks.push({ slug, vendor });
    }
  }

  const probed = await runPool(allTasks, 8, async ({ slug, vendor }) => {
    const probe = await probeUrl(vendor.website);
    vendor.lastChecked = today;
    vendor.httpStatus = probe.status;
    const ok = probe.status >= 200 && probe.status < 400;
    console.log(
      `${ok ? 'OK  ' : 'DEAD'} ${String(probe.status).padStart(3, ' ')} [${slug}] ${vendor.name} — ${vendor.website}`
    );
    return {
      slug,
      id: vendor.id,
      name: vendor.name,
      website: vendor.website,
      status: probe.status,
      ok,
      error: probe.error,
    };
  });

  // Save updated JSON files
  for (const [, { filePath, vendors }] of marketData.entries()) {
    fs.writeFileSync(filePath, JSON.stringify(vendors, null, 2) + '\n', 'utf8');
  }

  const dead = probed.filter((r) => !r.ok);
  const byMarket = new Map();
  for (const r of probed) {
    if (!byMarket.has(r.slug)) byMarket.set(r.slug, { total: 0, ok: 0, dead: 0 });
    const stat = byMarket.get(r.slug);
    stat.total += 1;
    if (r.ok) stat.ok += 1;
    else stat.dead += 1;
  }

  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  const reportLines = [
    `# Monthly Vendor Health Report (${today})`,
    '',
    `- **Markets audited:** ${marketData.size}`,
    `- **Total vendors audited:** ${probed.length}`,
    `- **Healthy (HTTP 200–399):** ${probed.length - dead.length}`,
    `- **Broken / Unreachable:** ${dead.length}`,
    '',
    '## Summary by Market',
    '',
    '| Market | Healthy | Total | Dead |',
    '| --- | --- | --- | --- |',
    ...Array.from(byMarket.entries()).map(
      ([slug, s]) => `| ${slug} | ${s.ok} | ${s.total} | ${s.dead} |`
    ),
    '',
  ];

  if (dead.length > 0) {
    reportLines.push('## Action Required — Dead or Unreachable Vendor URLs', '');
    reportLines.push('| Market | Vendor | URL | Status | Error |');
    reportLines.push('| --- | --- | --- | --- | --- |');
    for (const d of dead) {
      reportLines.push(
        `| ${d.slug} | ${d.name} | ${d.website} | ${d.status} | ${d.error || 'Non-2xx/3xx'} |`
      );
    }
    reportLines.push('');
  }

  reportLines.push('## Full Audit Table', '');
  reportLines.push('| Market | Vendor | Status | URL |');
  reportLines.push('| --- | --- | --- | --- |');
  for (const r of probed) {
    reportLines.push(`| ${r.slug} | ${r.name} | ${r.status} | ${r.website} |`);
  }
  reportLines.push('');

  fs.writeFileSync(REPORT_PATH, reportLines.join('\n'), 'utf8');

  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `dead_count=${dead.length}\n`);
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `checked_date=${today}\n`);
  }

  if (dead.length > 0) {
    console.warn(
      `\nWARNING: ${dead.length} vendor URL(s) failed HTTP verification across ${marketData.size} market(s). Review artifacts/vendor-health-report.md before merging.`
    );
    if (process.argv.includes('--strict')) {
      process.exit(1);
    }
    process.exit(0);
  } else {
    console.log(
      `\nALL GREEN: ${probed.length}/${probed.length} vendor URLs across ${marketData.size} market(s) verified live on ${today}.`
    );
    process.exit(0);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
