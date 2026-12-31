// Makes the web copy of the app (the Claude artifact) from www/.
// Usage: node tools/build-web-preview.mjs <output folder> [source folder]
// The web copy leaves out what only works inside the Android app: the update check,
// the back button code, the phone's safe-area spacing and the bundled font files.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [out, src = 'www'] = process.argv.slice(2);
if (!out) throw new Error('Usage: node tools/build-web-preview.mjs <output folder> [source folder]');

const FONT = '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/amiri@5/index.css">';
const ABOUT = 'تطبيق ويب عربي لقراءة كتاب دلائل الخيرات للإمام الجزولي: الأدعية وأسماء الله الحسنى وأسماء النبي ﷺ والأحزاب الثمانية بأيامها، مع البحث والمحفوظات والوضع الليلي. Arabic reader for the prayer book Dala\'il al-Khayrat, in maroon and cream.';

mkdirSync(out, { recursive: true });
for (const file of readdirSync(src).filter((f) => f.endsWith('.html'))) {
  let html = readFileSync(join(src, file), 'utf8');
  // Each piece must be there exactly once, so a change in www/ cannot slip through unnoticed
  const swap = (what, pattern, text) => {
    const n = html.match(new RegExp(pattern, 'g'))?.length ?? 0;
    if (n !== 1) throw new Error(`${file}: expected "${what}" once, found ${n}`);
    html = html.replace(pattern, () => text);
  };
  swap('viewport', /,viewport-fit=cover/, '');
  html = html.replaceAll(FONT, '');
  swap('font and safe-area styles', /<link rel="stylesheet" href="fonts\/amiri\.css">\s*<style>(?:(?!<\/style>)[\s\S])*safe-area-inset(?:(?!<\/style>)[\s\S])*<\/style>/, FONT);
  // The update check and the back button: their scripts, styles and messages
  html = html
    .replace(/<script>(?:(?!<\/script>)[\s\S])*<\/script>/g, (b) => (/window\.(dkU|Capacitor)\b/.test(b) ? '' : b))
    .replace(/<style>#(?:upd|bk|chk)\b(?:(?!<\/style>)[\s\S])*<\/style>/g, '')
    .replace(/<div id="bk"(?:(?!<\/div>)[\s\S])*<\/div>/, '')
    .replace(/<div id="upd"(?:(?!<\/div>)[\s\S])*<\/div>(?:(?!<\/div>)[\s\S])*<\/div>/, '');
  if (file === 'about.html') {
    swap('update section', /<section id="chk">(?:(?!<\/section>)[\s\S])*<\/section>/, '');
    // The web copy keeps its data in the browser and gets its font from jsDelivr
    swap('what is stored', /<p id="ab-data">(?:(?!<\/p>)[\s\S])*<\/p>/, '<p id="ab-data">يحفظ في هذا المتصفح فقط ما يحتاجه: المحفوظات، وموضع القراءة، وختمة الأسبوع، والإعدادات. لا تُحفظ في حسابك في Claude، ولا تنتقل إلى جهاز آخر.</p>');
    swap('internet use', /<p id="ab-net">(?:(?!<\/p>)[\s\S])*<\/p>/, '<p id="ab-net">تحتاج هذه النسخة إلى الإنترنت: صفحاتها على Claude، وخطها من jsDelivr.</p>');
  }
  if (file === 'index.html') {
    swap('title', /<\/title>/, `</title>\n<meta name="claude:search" content="${ABOUT}">`);
  }
  if (/dkU|Capacitor|id="(?:upd|bk|chk)"|fonts\/amiri/.test(html)) throw new Error(`${file}: app-only code is still there`);
  writeFileSync(join(out, file), html);
}
