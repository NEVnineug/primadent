import { clinic, timeSlots, problems, SITE_URL } from './data/clinic.mjs';
import { services } from './data/services.mjs';
import { staff } from './data/people.mjs';
import { esc, url, asset, icon, phoneLink, ctx } from './lib.mjs';

const NAV = [
  { href: 'poslugi/', label: 'Послуги', mega: true },
  { href: 'tsiny/', label: 'Ціни' },
  { href: 'personal/', label: 'Лікарі' },
  { href: 'pro-kliniku/', label: 'Про клініку' },
  { href: 'vidguky/', label: 'Відгуки' },
  { href: 'kontakti/', label: 'Контакти' },
];

const isActive = (href) => (href && ctx.page.startsWith(href)) || (href === 'poslugi/' && ctx.page.startsWith('services/')) || (href === 'personal/' && ctx.page.startsWith('staff/'));

export function hoursText(sep = ' · ') {
  return clinic.hours.map((h) => `${h.days} ${h.time}`).join(sep);
}

function jsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Dentist',
    '@id': SITE_URL + '/#clinic',
    name: 'ПрімаДент — клініка сімейної стоматології',
    alternateName: 'PrimaDent',
    url: SITE_URL + '/',
    logo: SITE_URL + '/assets/img/logo-dark.svg',
    image: SITE_URL + '/assets/img/og-image.jpg',
    telephone: clinic.phone,
    email: clinic.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'вул. Княгині Ольги, 57а',
      addressLocality: 'Львів',
      postalCode: clinic.postal,
      addressCountry: 'UA',
    },
    geo: { '@type': 'GeoCoordinates', latitude: clinic.geo.lat, longitude: clinic.geo.lng },
    openingHoursSpecification: [
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '20:30' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Saturday', opens: '09:00', closes: '18:00' },
    ],
    sameAs: [clinic.instagram, clinic.facebook],
    medicalSpecialty: 'Dentistry',
  };
  return `<script type="application/ld+json">${JSON.stringify(data)}</script>`;
}

export function head({ title, description, canonical, image = 'og-image.jpg', extraLd = '' }) {
  const canon = SITE_URL + '/' + (canonical ?? ctx.page);
  return `<!DOCTYPE html>
<html lang="uk" data-root="${url('')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<script>document.documentElement.classList.add('js')</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canon}">
<meta name="theme-color" content="#1e1e1e">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="ПрімаДент">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canon}">
<meta property="og:image" content="${SITE_URL}/assets/img/${image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${asset('img/favicon.svg')}" type="image/svg+xml">
<link rel="icon" href="${asset('img/favicon-32.png')}" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="${asset('img/apple-touch-icon.png')}">
<link rel="preload" href="${asset('fonts/ubuntu-cyrillic-400-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${asset('fonts/ubuntu-cyrillic-700-normal.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${asset('css/main.css')}?v=__V__">
<script defer src="${asset('js/main.js')}?v=__V__"></script>
${jsonLd()}${extraLd}
</head>`;
}

function megaMenu() {
  return `<div class="mega" id="mega" data-mega-panel>
  <div class="mega__inner container">
    <ul class="mega__list">
      ${services
        .map(
          (s, i) => `<li><a href="${url('services/' + s.slug + '/')}" class="mega__link"><span class="mega__num">${String(i + 1).padStart(2, '0')}</span><span><b>${esc(s.title)}</b><small>${esc(s.menu)}</small></span></a></li>`
        )
        .join('')}
    </ul>
    <aside class="mega__aside">
      <p class="mega__kicker">Не знаєте, з чого почати?</p>
      <p class="mega__text">Комплексна консультація: комп’ютерна діагностика, огляд і фотопротокол — основа плану лікування.</p>
      <button class="btn btn--red btn--sm" type="button" data-book data-service="diagnostika">Записатися на консультацію</button>
      <a class="link-arrow" href="${url('tsiny/')}">Усі ціни ${icon.arrow}</a>
    </aside>
  </div>
</div>`;
}

export function header() {
  return `<a class="skip-link" href="#main">Перейти до вмісту</a>
<header class="header" data-header>
  <div class="header__bar container">
    <a class="header__logo" href="${url('')}" aria-label="ПрімаДент — на головну">
      <img class="logo logo--light" src="${asset('img/logo-white.svg')}" width="190" height="30" alt="ПрімаДент">
      <img class="logo logo--dark" src="${asset('img/logo-dark.svg')}" width="190" height="30" alt="" aria-hidden="true">
    </a>
    <nav class="nav" aria-label="Головне меню">
      <ul class="nav__list">
        ${NAV.map((n) =>
          n.mega
            ? `<li class="nav__item nav__item--mega"><a class="nav__link${isActive(n.href) ? ' is-active' : ''}" href="${url(n.href)}" data-mega-trigger aria-expanded="false" aria-controls="mega">${n.label}${icon.chevron}</a></li>`
            : `<li class="nav__item"><a class="nav__link${isActive(n.href) ? ' is-active' : ''}" href="${url(n.href)}"${isActive(n.href) ? ' aria-current="page"' : ''}>${n.label}</a></li>`
        ).join('')}
      </ul>
    </nav>
    <div class="header__actions">
      <a class="header__phone" href="${phoneLink(clinic)}">
        <span class="header__phone-num">${clinic.phoneDisplay}</span>
        <span class="header__phone-note" data-open-status>${hoursText()}</span>
      </a>
      <button class="btn btn--red btn--sm header__cta" type="button" data-book>Записатися</button>
      <button class="burger" type="button" aria-label="Відкрити меню" aria-expanded="false" aria-controls="drawer" data-burger><span></span><span></span><span></span></button>
    </div>
  </div>
  ${megaMenu()}
</header>
<div class="drawer" id="drawer" data-drawer hidden>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Меню">
    <nav aria-label="Мобільне меню">
      <ul class="drawer__nav">
        <li>
          <button class="drawer__acc" type="button" aria-expanded="false" data-acc>Послуги ${icon.chevron}</button>
          <ul class="drawer__sub" hidden>
            <li><a href="${url('poslugi/')}">Усі послуги</a></li>
            ${services.map((s) => `<li><a href="${url('services/' + s.slug + '/')}">${esc(s.title)}</a></li>`).join('')}
          </ul>
        </li>
        ${NAV.filter((n) => !n.mega).map((n) => `<li><a href="${url(n.href)}"${isActive(n.href) ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('')}
        <li><a href="${url('3d-tur/')}">3D-тур клінікою</a></li>
      </ul>
    </nav>
    <div class="drawer__foot">
      <a class="drawer__phone" href="${phoneLink(clinic)}">${icon.phone}${clinic.phoneDisplay}</a>
      <p class="drawer__meta">${clinic.addressFull}<br>${hoursText('<br>')}</p>
      <button class="btn btn--red btn--block" type="button" data-book>Записатися на прийом</button>
      <div class="drawer__social">
        <a href="${clinic.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon.instagram}</a>
        <a href="${clinic.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon.facebook}</a>
      </div>
    </div>
  </div>
</div>`;
}

/** Booking form. `id` must be unique per page. Options preselect service/doctor. */
export function bookingForm({ id = 'book', service = '', doctor = '', compact = false, dark = false, title = '', source = 'Запис на прийом' } = {}) {
  const doctors = staff.filter((s) => s.index !== 8);
  return `<form class="form${dark ? ' form--dark' : ''}${compact ? ' form--compact' : ''}" action="${url('send.php')}" method="post" novalidate data-form="booking" id="${id}">
  ${title ? `<p class="form__title">${title}</p>` : ''}
  <input type="hidden" name="form" value="${esc(source)}">
  <input type="hidden" name="page" value="">
  <div class="hp" aria-hidden="true"><label>Сайт <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
  <div class="form__row form__row--2">
    <div class="field">
      <label class="field__label" for="${id}-name">Ім’я</label>
      <input class="field__input" id="${id}-name" name="name" type="text" autocomplete="name" required minlength="2" placeholder="Як до вас звертатися">
      <p class="field__error" aria-live="polite"></p>
    </div>
    <div class="field">
      <label class="field__label" for="${id}-phone">Телефон</label>
      <input class="field__input" id="${id}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="+38 (0__) ___-__-__" data-phone>
      <p class="field__error" aria-live="polite"></p>
    </div>
  </div>
  <div class="field">
    <label class="field__label" for="${id}-topic">Що вас турбує? <span class="field__opt">необов’язково</span></label>
    <div class="select">
      <select class="field__input" id="${id}-topic" name="topic" data-topic>
        <option value="">Оберіть послугу або симптом</option>
        <optgroup label="Послуги">
          ${services.map((s) => `<option value="${esc(s.title)}" data-slug="${s.slug}"${s.slug === service ? ' selected' : ''}>${esc(s.title)}</option>`).join('')}
        </optgroup>
        <optgroup label="Симптоми">
          ${problems.map((p) => `<option value="${esc(p.label)}">${esc(p.label)}</option>`).join('')}
          <option value="Інше">Інше</option>
        </optgroup>
      </select>
    </div>
  </div>
  <details class="form__more"${doctor ? ' open' : ''}>
    <summary>Обрати лікаря, дату й час ${icon.chevron}</summary>
    <div class="form__more-body">
      <div class="field">
        <label class="field__label" for="${id}-doctor">Лікар</label>
        <div class="select">
          <select class="field__input" id="${id}-doctor" name="doctor" data-doctor>
            <option value="">Будь-який лікар</option>
            ${doctors.map((d) => `<option value="${esc(d.name)}" data-slug="${d.slug}"${d.slug === doctor ? ' selected' : ''}>${esc(d.name)} — ${esc(d.role)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form__row form__row--2">
        <div class="field">
          <label class="field__label" for="${id}-date">Бажана дата</label>
          <input class="field__input" id="${id}-date" name="date" type="date" data-date>
          <p class="field__error" aria-live="polite"></p>
        </div>
        <div class="field">
          <label class="field__label" for="${id}-time">Зручний час</label>
          <div class="select">
            <select class="field__input" id="${id}-time" name="time">
              <option value="">Будь-який</option>
              ${timeSlots.map((t) => `<option>${t}</option>`).join('')}
            </select>
          </div>
        </div>
      </div>
      <div class="field">
        <label class="field__label" for="${id}-comment">Коментар</label>
        <textarea class="field__input" id="${id}-comment" name="comment" rows="3" placeholder="Опишіть ситуацію, якщо хочете"></textarea>
      </div>
      <label class="check"><input type="checkbox" name="first_visit" value="Так"><span class="check__box">${icon.check}</span>Я буду в клініці вперше</label>
    </div>
  </details>
  <button class="btn btn--red btn--block btn--lg" type="submit"><span>Записатися на прийом</span>${icon.arrow}</button>
  <p class="form__note">Ми зателефонуємо, щоб узгодити дату й час візиту. Натискаючи кнопку, ви погоджуєтеся на обробку персональних даних.</p>
  <div class="form__status" role="status" aria-live="polite"></div>
</form>`;
}

function bookingDialog() {
  return `<dialog class="modal" id="booking-modal" aria-labelledby="booking-title" data-modal>
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-close>${icon.close}</button>
    <div class="modal__head">
      <p class="eyebrow">Запис на прийом</p>
      <h2 class="modal__title" id="booking-title">Оберемо зручний час для вашого візиту</h2>
      <p class="modal__lead">Або телефонуйте: <a href="${phoneLink(clinic)}">${clinic.phoneDisplay}</a> · ${hoursText()}</p>
    </div>
    ${bookingForm({ id: 'modal-book', source: 'Запис на прийом (вікно)' })}
  </div>
</dialog>`;
}

function reviewDialog() {
  return `<dialog class="modal" id="review-modal" aria-labelledby="review-title" data-modal>
  <div class="modal__box">
    <button class="modal__close" type="button" aria-label="Закрити" data-close>${icon.close}</button>
    <div class="modal__head">
      <p class="eyebrow">Ваш відгук</p>
      <h2 class="modal__title" id="review-title">Поділіться враженнями від візиту</h2>
      <p class="modal__lead">Ваш досвід допоможе іншим пацієнтам зробити вибір.</p>
    </div>
    <form class="form" action="${url('send.php')}" method="post" enctype="multipart/form-data" novalidate data-form="review">
      <input type="hidden" name="form" value="Відгук">
      <input type="hidden" name="page" value="">
      <div class="hp" aria-hidden="true"><label>Сайт <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="field">
        <label class="field__label" for="rv-name">Прізвище та ім’я</label>
        <input class="field__input" id="rv-name" name="name" type="text" autocomplete="name" required minlength="2">
        <p class="field__error" aria-live="polite"></p>
      </div>
      <div class="field">
        <label class="field__label" for="rv-text">Відгук</label>
        <textarea class="field__input" id="rv-text" name="comment" rows="5" required minlength="10"></textarea>
        <p class="field__error" aria-live="polite"></p>
      </div>
      <label class="upload">
        <input type="file" name="file" accept="image/*" data-file>
        ${icon.upload}<span data-file-label>Додати фото (необов’язково)</span>
      </label>
      <button class="btn btn--red btn--block btn--lg" type="submit"><span>Надіслати відгук</span>${icon.arrow}</button>
      <div class="form__status" role="status" aria-live="polite"></div>
    </form>
  </div>
</dialog>`;
}

function lightbox() {
  return `<dialog class="lightbox" id="lightbox" aria-label="Перегляд зображення" data-lightbox>
  <button class="lightbox__close" type="button" aria-label="Закрити" data-close>${icon.close}</button>
  <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Попереднє" data-lb-prev>${icon.arrowLeft}</button>
  <figure class="lightbox__fig"><img alt="" data-lb-img><figcaption data-lb-cap></figcaption></figure>
  <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Наступне" data-lb-next>${icon.arrow}</button>
</dialog>`;
}

export function footer() {
  const year = new Date().getFullYear();
  return `<footer class="footer">
  <div class="footer__cta container">
    <div>
      <p class="footer__kicker">Клініка сімейної стоматології</p>
      <p class="footer__claim">Тут народжується <em>ідеальна посмішка</em></p>
    </div>
    <div class="footer__cta-actions">
      <button class="btn btn--red btn--lg" type="button" data-book><span>Записатися на прийом</span>${icon.arrow}</button>
      <a class="btn btn--ghost-light btn--lg" href="${phoneLink(clinic)}">${icon.phone}<span>${clinic.phoneDisplay}</span></a>
    </div>
  </div>
  <div class="footer__grid container">
    <div class="footer__brand">
      <img src="${asset('img/logo-white.svg')}" width="190" height="30" alt="ПрімаДент" loading="lazy">
      <p>Терапевтична, хірургічна, ортодонтична, ортопедична та дитяча стоматологія у Львові.</p>
      <div class="footer__social">
        <a href="${clinic.instagram}" target="_blank" rel="noopener" aria-label="Instagram ПрімаДент">${icon.instagram}</a>
        <a href="${clinic.facebook}" target="_blank" rel="noopener" aria-label="Facebook ПрімаДент">${icon.facebook}</a>
      </div>
    </div>
    <nav class="footer__col" aria-label="Послуги">
      <p class="footer__title">Послуги</p>
      <ul>${services.map((s) => `<li><a href="${url('services/' + s.slug + '/')}">${esc(s.title)}</a></li>`).join('')}</ul>
    </nav>
    <nav class="footer__col" aria-label="Пацієнтам">
      <p class="footer__title">Пацієнтам</p>
      <ul>
        <li><a href="${url('tsiny/')}">Ціни</a></li>
        <li><a href="${url('personal/')}">Лікарі</a></li>
        <li><a href="${url('pro-kliniku/')}">Про клініку</a></li>
        <li><a href="${url('pro-kliniku/')}#tekhnolohii">Технології</a></li>
        <li><a href="${url('3d-tur/')}">3D-тур</a></li>
        <li><a href="${url('vidguky/')}">Відгуки</a></li>
        <li><a href="${url('kontakti/')}#vakansii">Вакансії</a></li>
      </ul>
    </nav>
    <div class="footer__col footer__contacts">
      <p class="footer__title">Контакти</p>
      <ul>
        <li>${icon.phone}<a href="${phoneLink(clinic)}">${clinic.phoneDisplay}</a></li>
        <li>${icon.mail}<a href="mailto:${clinic.email}">${clinic.email}</a></li>
        <li>${icon.pin}<a href="${clinic.mapRoute}" target="_blank" rel="noopener">${clinic.addressFull}</a></li>
        <li>${icon.clock}<span>${hoursText('<br>')}</span></li>
      </ul>
    </div>
  </div>
  <div class="footer__bottom container">
    <p>© ${year} ПрімаДент — клініка сімейної стоматології, Львів</p>
    <a href="#top" class="footer__top" data-to-top>Нагору ↑</a>
  </div>
</footer>
<div class="mobile-cta" data-mobile-cta>
  <a class="mobile-cta__call" href="${phoneLink(clinic)}">${icon.phone}<span>Подзвонити</span></a>
  <button class="mobile-cta__book" type="button" data-book>${icon.calendar}<span>Записатися</span></button>
</div>
${bookingDialog()}
${reviewDialog()}
${lightbox()}`;
}

export function page({ title, description, body, canonical, extraLd, bodyClass = '' }) {
  return `${head({ title, description, canonical, extraLd })}
<body class="${bodyClass}" id="top">
${header()}
<main id="main">
${body}
</main>
${footer()}
</body>
</html>
`;
}

export function breadcrumbs(items) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.label, item: SITE_URL + '/' + (it.href ?? ctx.page) })),
  };
  const html = `<nav class="crumbs" aria-label="Навігаційний ланцюжок"><ol>${items
    .map((it, i) =>
      i < items.length - 1 ? `<li><a href="${url(it.href)}">${esc(it.label)}</a></li>` : `<li aria-current="page">${esc(it.label)}</li>`
    )
    .join('')}</ol></nav>`;
  return { html, ld: `<script type="application/ld+json">${JSON.stringify(ld)}</script>` };
}
