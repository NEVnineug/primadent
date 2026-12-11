// Static site generator for primadent.com.ua. Usage: node src/build.mjs  (output: docs/)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { ROOT, ctx } from './lib.mjs';
import { SITE_URL } from './data/clinic.mjs';
import { services } from './data/services.mjs';
import { staff } from './data/people.mjs';
import { home } from './pages/home.mjs';
import { servicesPage, servicePage, pricesPage } from './pages/services.mjs';
import {
  staffPage, doctorPage, aboutPage, reviewsPage, contactsPage, tourPage, successPage, notFoundPage, redirectPage,
} from './pages/other.mjs';

const OUT = path.join(ROOT, 'docs');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

// Asset version for cache busting
// Light CSS minification: comments, indentation and spaces around punctuation.
const minifyCss = (c) => c
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/\s*([{};,>])\s*/g, '$1')
  .replace(/;}/g, '}')
  .trim();
const css = minifyCss(read('src/assets/css/main.css'));
const js = read('src/assets/js/main.js');
const V = crypto.createHash('md5').update(css + js).digest('hex').slice(0, 8);

const pages = [
  ['', home, 1.0],
  ['poslugi/', servicesPage, 0.9],
  ['tsiny/', pricesPage, 0.9],
  ...services.map((s) => [`services/${s.slug}/`, () => servicePage(s), 0.8]),
  ['personal/', staffPage, 0.8],
  ...staff.map((d) => [`staff/${d.slug}/`, () => doctorPage(d), 0.6]),
  ['pro-kliniku/', aboutPage, 0.7],
  ['vidguky/', reviewsPage, 0.6],
  ['kontakti/', contactsPage, 0.8],
  ['3d-tur/', tourPage, 0.5],
  ['success/', successPage, null],
];

// Legacy WordPress URLs that no longer have their own page
const redirects = {
  'staff_category/stomatolog/': 'personal/',
  'staff_category/stomatolog/stomatolog-parodontolog/': 'personal/',
  'staff_category/stomatolog-ortoped/': 'personal/',
  'staff_category/stomatolog-terapevt/': 'personal/',
  'staff_category/stomatolog-hirurg/': 'personal/',
  ...Object.fromEntries(
    ['morgan', 'galina-dika', 'nataliya-zhuk', 'lena-musyk', 'tayisa-yaroshovich', 'taras-gritsun', 'telyuk-natalya', 'anna-bichik', 'roksolana-fedets', 'galyna-vantukh', 'maksim-miskiv', 'tetyana'].map((r) => [`reviews/${r}/`, 'vidguky/'])
  ),
};

// Ukrainian typography: keep one-letter prepositions/conjunctions with the next word.
// Only touches text between tags; <script>/<style> bodies are skipped.
function typograph(html) {
  return html.replace(/(<(script|style)\b[\s\S]*?<\/\2>)|>([^<]+)</g, (m, raw, _t, text) => {
    if (raw) return raw;
    return '>' + text.replace(/(^|[\s(«—])([вузійаоВУЗІЙАО])\s+(?=\S)/g, '$1$2\u00a0') + '<';
  });
}

function write(rel, html) {
  html = typograph(html);
  const file = path.join(OUT, rel.endsWith('.html') ? rel : rel + 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html.replace(/__V__/g, V));
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const f of fs.readdirSync(from)) {
    const s = path.join(from, f), d = path.join(to, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

// Clean generated HTML (keep processed images)
for (const entry of fs.existsSync(OUT) ? fs.readdirSync(OUT) : []) {
  if (entry === 'assets') continue;
  fs.rmSync(path.join(OUT, entry), { recursive: true, force: true });
}
fs.mkdirSync(path.join(OUT, 'assets/css'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'assets/js'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'assets/css/main.css'), css);
fs.writeFileSync(path.join(OUT, 'assets/js/main.js'), js);
copyDir(path.join(ROOT, 'src/static/fonts'), path.join(OUT, 'assets/fonts'));
copyDir(path.join(ROOT, 'src/static/img'), path.join(OUT, 'assets/img'));

for (const [rel, fn] of pages) {
  ctx.page = rel;
  write(rel, fn());
}
for (const [from, to] of Object.entries(redirects)) {
  ctx.page = from;
  write(from, redirectPage(to));
}
ctx.page = '';
write('404.html', notFoundPage());

// Root files
fs.copyFileSync(path.join(ROOT, 'src/static/send.php'), path.join(OUT, 'send.php'));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nDisallow: /success/\nDisallow: /send.php\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(
  path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .filter(([, , p]) => p)
    .map(([rel, , p]) => `  <url><loc>${SITE_URL}/${rel}</loc><lastmod>${today}</lastmod><priority>${p.toFixed(1)}</priority></url>`)
    .join('\n')}\n</urlset>\n`
);

console.log(`Built ${pages.length} pages + ${Object.keys(redirects).length} redirects → docs/ (v${V})`);
