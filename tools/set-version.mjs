// Sets a new version and its date everywhere they are shown or read.
// Usage: node tools/set-version.mjs <x.y.z>   (run it again on the day of release: the date is today's, Istanbul time)
// It does not touch minNative: raise that by hand when something outside www/ changes the APK.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const next = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(next ?? '')) throw new Error('Usage: node tools/set-version.mjs <x.y.z>');
const old = JSON.parse(readFileSync('package.json', 'utf8')).version;
const date = new Intl.DateTimeFormat('ar-u-nu-latn-ca-gregory', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', year: 'numeric' })
  .formatToParts(new Date()).filter((p) => ['day', 'month', 'year'].includes(p.type)).map((p) => p.value).join(' ');

const edit = (file, swaps) => {
  let text = readFileSync(file, 'utf8');
  for (const [pattern, to] of swaps) {
    // Each place must be there exactly once, so none is forgotten
    const n = text.match(new RegExp(pattern, 'g'))?.length ?? 0;
    if (n !== 1) throw new Error(`${file}: expected ${pattern} once, found ${n}`);
    text = text.replace(pattern, to);
  }
  return () => writeFileSync(file, text);
};
const V = [/\bV='\d+\.\d+\.\d+'/, `V='${next}'`];
const jobs = readdirSync('www').filter((f) => f.endsWith('.html')).map((f) => edit(join('www', f), [
  V,
  ...(f === 'index.html' ? [[/الإصدار v\d+\.\d+\.\d+/, `الإصدار v${next}`]] : []),
  ...(f === 'about.html' ? [
    [/الإصدار \d+\.\d+\.\d+ · آخر تحديث [^<]+/, `الإصدار ${next} · آخر تحديث ${date}`],
    [/النسخة الحالية: \d+\.\d+\.\d+/, `النسخة الحالية: ${next}`],
  ] : []),
]));
for (const f of ['package.json', 'package-lock.json']) {
  const j = JSON.parse(readFileSync(f, 'utf8'));
  j.version = next;
  if (j.packages) j.packages[''].version = next;
  jobs.push(() => writeFileSync(f, JSON.stringify(j, null, 2) + '\n'));
}
jobs.forEach((write) => write());
console.log(`${old} -> ${next}, ${date}`);
