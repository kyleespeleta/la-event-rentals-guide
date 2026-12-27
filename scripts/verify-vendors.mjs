#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const VENDORS_PATH = path.join(ROOT, 'data', 'vendors.json');
const REPORT_PATH = path.join(ROOT, 'artifacts', 'vendor-health-report.md');

const USER_AGENT =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

async function probeUrl(url, timeoutMs = 15000) {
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
      try {
        await res.body?.cancel();
      } catch {
        // ignore stream cancel errors
      }
      return result;
    } catch (err) {
      clearTimeout(timer);
      if (attempt === 2) {
        return { status: 0, finalUrl: url, error: err.message || 'Network error' };
      }
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  return { status: 0, finalUrl: url, error: 'Unknown error' };
}

async function main() {
  const vendors = JSON.parse(fs.readFileSync(VENDORS_PATH, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);
  const dead = [];
  const results = [];

  for (const vendor of vendors) {
    const probe = await probeUrl(vendor.website);
    vendor.lastChecked = today;
    vendor.httpStatus = probe.status;

    const ok = probe.status >= 200 && probe.status < 400;
    if (!ok) {
      dead.push({
        id: vendor.id,
        name: vendor.name,
        website: vendor.website,
        status: probe.status,
        error: probe.error,
      });
    }
    results.push({
      name: vendor.name,
      website: vendor.website,
      status: probe.status,
      ok,
      error: probe.error,
    });
    console.log(`${ok ? 'OK  ' : 'DEAD'} ${String(probe.status).padStart(3, ' ')} ${vendor.name} — ${vendor.website}`);
  }

  fs.writeFileSync(VENDORS_PATH, JSON.stringify(vendors, null, 2) + '\n', 'utf8');
  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });

  const reportLines = [
    `# Monthly Vendor Health Report (${today})`,
    '',
    `- **Total vendors audited:** ${vendors.length}`,
    `- **Healthy (HTTP 200–399):** ${vendors.length - dead.length}`,
    `- **Broken / Unreachable:** ${dead.length}`,
    '',
  ];

  if (dead.length > 0) {
    reportLines.push('## Action Required — Dead or Unreachable Vendor URLs', '');
    reportLines.push('| Vendor | URL | Status | Error |');
    reportLines.push('| --- | --- | --- | --- |');
    for (const d of dead) {
      reportLines.push(`| ${d.name} | ${d.website} | ${d.status} | ${d.error || 'Non-2xx/3xx'} |`);
    }
    reportLines.push('');
  }

  reportLines.push('## Full Audit Table', '');
  reportLines.push('| Vendor | Status | URL |');
  reportLines.push('| --- | --- | --- |');
  for (const r of results) {
    reportLines.push(`| ${r.name} | ${r.status} | ${r.website} |`);
  }
  reportLines.push('');

  fs.writeFileSync(REPORT_PATH, reportLines.join('\n'), 'utf8');

  if (process.env.GITHUB_OUTPUT) {
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `dead_count=${dead.length}\n`);
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `checked_date=${today}\n`);
  }

  if (dead.length > 0) {
    console.warn(`\nWARNING: ${dead.length} vendor URL(s) failed HTTP verification. Review artifacts/vendor-health-report.md before merging.`);
    if (process.argv.includes('--strict')) {
      process.exit(1);
    }
  } else {
    console.log(`\nALL GREEN: ${vendors.length}/${vendors.length} LA vendor URLs verified live on ${today}.`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
