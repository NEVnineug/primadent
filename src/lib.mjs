import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const images = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/images.json'), 'utf8'));
export const source = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/source-data.json'), 'utf8'));

export const esc = (s = '') =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Current page context: the output path ("" for home, "poslugi/" …) — set by the builder. */
export const ctx = { page: '' };

/** Relative URL from the current page to a site path such as "poslugi/" or "assets/css/main.css". */
export function url(p = '') {
  const depth = ctx.page.split('/').filter(Boolean).length;
  const prefix = depth ? '../'.repeat(depth) : './';
  if (p.startsWith('#')) return p;
  return prefix + p.replace(/^\//, '');
}

export const asset = (p) => url('assets/' + p);

/**
 * Responsive <img>. `sizes` describes the rendered width.
 * Extra attributes: class, alt, eager (above-the-fold), fit position.
 */
export function img(key, { alt = '', sizes = '100vw', cls = '', eager = false, pos = '' } = {}) {
  const m = images[key];
  if (!m) throw new Error('Unknown image ' + key);
  const ws = m.widths;
  const largest = ws[ws.length - 1];
  const h = Math.round((m.h * largest) / m.w);
  const srcset = ws.map((w) => `${asset(`img/${key}-${w}.webp`)} ${w}w`).join(', ');
  const fallback = ws.find((w) => w >= 800) || largest;
  return `<img src="${asset(`img/${key}-${fallback}.webp`)}" srcset="${srcset}" sizes="${sizes}" width="${largest}" height="${h}" alt="${esc(alt)}"${
    cls ? ` class="${cls}"` : ''
  }${pos ? ` style="object-position:${pos}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

/** URL of the biggest variant of an image (for lightboxes). */
export const imgFull = (key) => {
  const ws = images[key].widths;
  return asset(`img/${key}-${ws[ws.length - 1]}.webp`);
};

/** "1700" → "1 700 грн", "165Є" → "165 €", "500 $" → "500 $". */
export function price(raw) {
  const s = String(raw).replace(/\s+/g, ' ').trim();
  const cur = /[Є€]/.test(s) ? '€' : /\$/.test(s) ? '$' : 'грн';
  const n = s.replace(/[^\d]/g, '');
  return `${Number(n).toLocaleString('uk-UA').replace(/ | /g, ' ')} ${cur}`;
}
export const priceNumber = (raw) => Number(String(raw).replace(/[^\d]/g, ''));
export const isUAH = (raw) => !/[Є€$]/.test(raw);

export const prices = source.prices.map((c) => ({
  cat: c.cat,
  items: c.items.map(([name, value]) => ({ name: name.replace(/\s+/g, ' ').replace(/\( /g, '(').replace(/ \)/g, ')').replace(/ ;/g, ';').trim(), value })),
}));
export const pricesFor = (cat) => prices.find((c) => c.cat === cat)?.items || [];

/** Smallest UAH price in a category, formatted, or null. */
export function fromPrice(cat) {
  const vals = pricesFor(cat).filter((i) => isUAH(i.value)).map((i) => priceNumber(i.value));
  return vals.length ? price(String(Math.min(...vals))) : null;
}

export const phoneLink = (c) => `tel:${c.phone}`;

/** Ukrainian plural: plural(5, ['позиція','позиції','позицій']) */
export function plural(n, [one, few, many]) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20)) return few;
  return many;
}

// ---- Inline icons (24px grid, 1.6 stroke) ----
const ic = (d, extra = '') =>
  `<svg class="icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;

export const icon = {
  phone: ic('<path d="M5 3h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 7 7l1.4-2.3L21 15.5V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2Z"/>'),
  pin: ic('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: ic('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>'),
  mail: ic('<rect x="3" y="5" width="18" height="14" rx="1"/><path d="m3.5 6 8.5 7 8.5-7"/>'),
  arrow: ic('<path d="M4 12h15M13 6l6 6-6 6"/>'),
  arrowLeft: ic('<path d="M20 12H5M11 6l-6 6 6 6"/>'),
  chevron: ic('<path d="m6 9 6 6 6-6"/>'),
  close: ic('<path d="M6 6l12 12M18 6 6 18"/>'),
  check: ic('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  search: ic('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
  calendar: ic('<rect x="3.5" y="5" width="17" height="15.5" rx="1"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  user: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.2-4 4.4-6 8-6s6.8 2 8 6"/>'),
  play: ic('<circle cx="12" cy="12" r="9"/><path d="m10 8.5 5.5 3.5-5.5 3.5Z" fill="currentColor"/>'),
  cube: ic('<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9Z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>'),
  shield: ic('<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6Z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>'),
  scan: ic('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/>'),
  spark: ic('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
  heart: ic('<path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.6-7.5 10-7.5 10Z"/>'),
  alert: ic('<path d="M12 3.5 2.8 19.5h18.4Z"/><path d="M12 10v4M12 17h.01"/>'),
  instagram: ic('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>'),
  facebook: ic('<path d="M14.5 8H16V4.5h-2.2C11.4 4.5 10 6 10 8.4V10H8v3.4h2V20h3.5v-6.6h2.3L16.3 10h-2.8V8.6c0-.4.3-.6 1-.6Z"/>'),
  menu: ic('<path d="M3.5 7h17M3.5 12h17M3.5 17h11"/>'),
  doc: ic('<path d="M6 3h8l4 4v14H6Z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
  upload: ic('<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>'),
  quote: `<svg class="icon" viewBox="0 0 40 32" width="40" height="32" aria-hidden="true"><path fill="currentColor" d="M0 32V19.6C0 8.8 5.6 2.3 16.8 0l1.6 4.4C12.2 6.4 9 10 8.8 15.4H16V32Zm22 0V19.6C22 8.8 27.6 2.3 38.8 0l1.2 4.4c-6.2 2-9.4 5.6-9.6 11H38V32Z"/></svg>`,
};
