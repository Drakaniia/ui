import { readFileSync } from 'node:fs';

const file = process.argv[2] ?? 'package/reports/lighthouse-home.json';
const j = JSON.parse(readFileSync(file, 'utf8'));

console.log('=== URL:', j.finalDisplayedUrl || j.finalUrl, '===');
console.log('Fetched:', j.fetchTime);

console.log('\n== Category scores ==');
for (const [, cat] of Object.entries(j.categories)) {
  console.log(`  ${cat.title}: ${Math.round(cat.score * 100)}`);
}

console.log('\n== Core metrics ==');
const metrics = {
  'first-contentful-paint': 'FCP',
  'largest-contentful-paint': 'LCP',
  'total-blocking-time': 'TBT',
  'cumulative-layout-shift': 'CLS',
  'speed-index': 'Speed Index',
  interactive: 'TTI',
  'server-response-time': 'TTFB',
};
for (const [id, label] of Object.entries(metrics)) {
  const a = j.audits?.[id];
  if (a) console.log(`  ${label}: ${a.displayValue ?? a.numericValue}`);
}

const perfRefs = j.categories.performance?.auditRefs ?? [];
console.log('\n== Weighted performance audits (fix list) ==');
const weighted = perfRefs
  .map((ref) => ({ ...ref, audit: j.audits[ref.id] }))
  .filter((r) => r.audit && r.weight > 0 && r.audit.score !== null && r.audit.score !== undefined)
  .sort((a, b) => b.weight - a.weight);

for (const r of weighted) {
  const a = r.audit;
  const pct = Math.round(a.score * 100);
  const flag = pct >= 90 ? 'PASS' : pct >= 50 ? 'WARN' : 'FAIL';
  console.log(`  [${flag}] (w=${r.weight}) ${a.title}: ${a.displayValue ?? pct}`);
  if (a.details?.items && a.details.type === 'opportunity') {
    for (const item of a.details.items.slice(0, 4)) {
      const savings = item.overallSavingsMs
        ? ` ~${Math.round(item.overallSavingsMs)}ms`
        : item.overallSavingsBytes
          ? ` ~${(item.overallSavingsBytes / 1024).toFixed(0)}KB`
          : '';
      console.log(`      - ${item.url ?? item.label ?? ''}${savings}`);
    }
  }
}

console.log('\n== Top byte totals ==');
const rs = j.audits['resource-summary']?.details?.items;
if (rs) {
  const byBytes = [...rs].sort((a, b) => b.transferSize - a.transferSize);
  for (const item of byBytes) {
    console.log(`  ${item.resourceType}: ${(item.transferSize / 1024).toFixed(0)}KB (${item.count} req)`);
  }
}

console.log('\n== Third party summary ==');
const tp = j.audits['third-party-summary']?.details?.items;
if (tp) {
  for (const item of [...tp].sort((a, b) => b.transferSize - a.transferSize).slice(0, 6)) {
    console.log(`  ${item.entity.text}: ${(item.transferSize / 1024).toFixed(0)}KB (${item.blockingTime?.toFixed(0) ?? '?'}ms blocking)`);
  }
}
