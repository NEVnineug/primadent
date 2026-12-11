import { clinic, facts } from './data/clinic.mjs';
import { services, serviceBySlug } from './data/services.mjs';
import { staff, staffBySlug, reviews, cases } from './data/people.mjs';
import { esc, url, img, imgFull, icon, price, pricesFor, fromPrice, phoneLink, plural } from './lib.mjs';
import { bookingForm, hoursText } from './layout.mjs';

export const keyPriceText = (kp) => (kp.value.startsWith('від') ? 'від ' + price(kp.value) : price(kp.value));

export const eyebrow = (t, cls = '') => `<p class="eyebrow ${cls}">${t}</p>`;

export function sectionHead({ kicker, title, lead = '', id = '', cls = '', action = '' }) {
  return `<div class="shead ${cls}">
  <div class="shead__main">
    ${kicker ? eyebrow(kicker) : ''}
    <h2 class="shead__title"${id ? ` id="${id}"` : ''}>${title}</h2>
  </div>
  ${lead || action ? `<div class="shead__side">${lead ? `<p class="shead__lead">${lead}</p>` : ''}${action}</div>` : ''}
</div>`;
}

/** Inner-page hero: dark band, breadcrumbs, title, lead, optional image with the brand bracket. */
export function pageHero({ crumbs = '', kicker = '', title, lead = '', image = '', imageAlt = '', actions = '', aside = '', pos = '' }) {
  return `<section class="phero${image ? ' phero--image' : ''}">
  <div class="phero__inner container">
    <div class="phero__text">
      ${crumbs}
      ${kicker ? eyebrow(kicker, 'eyebrow--light') : ''}
      <h1 class="phero__title">${title}</h1>
      ${lead ? `<p class="phero__lead">${lead}</p>` : ''}
      ${actions ? `<div class="phero__actions">${actions}</div>` : ''}
      ${aside}
    </div>
    ${
      image
        ? `<div class="phero__media"><figure class="bracket-frame">${img(image, { alt: imageAlt, sizes: '(min-width: 1024px) 46vw, 100vw', eager: true, pos })}</figure></div>`
        : ''
    }
  </div>
</section>`;
}

export const bookBtn = (label = 'Записатися на прийом', attrs = '', cls = 'btn--red') =>
  `<button class="btn ${cls} btn--lg" type="button" data-book ${attrs}><span>${label}</span>${icon.arrow}</button>`;
export const callBtn = (cls = 'btn--ghost-light') =>
  `<a class="btn ${cls} btn--lg" href="${phoneLink(clinic)}">${icon.phone}<span>${clinic.phoneDisplay}</span></a>`;

export function factsStrip() {
  return `<ul class="facts">
  ${facts.map((f) => `<li class="facts__item reveal"><span class="facts__value">${f.value}</span><span class="facts__label">${f.label}</span><span class="facts__note">${f.note}</span></li>`).join('')}
</ul>`;
}

/** Editorial numbered list of services (not cards). */
export function servicesIndex({ withImages = true } = {}) {
  return `<ol class="sindex" data-sindex>
  ${services
    .map((s, i) => {
      const kp = s.keyPrice;
      return `<li class="sindex__item reveal">
    <a class="sindex__link" href="${url('services/' + s.slug + '/')}" data-preview="${s.image}">
      <span class="sindex__num">${String(i + 1).padStart(2, '0')}</span>
      <span class="sindex__body">
        <span class="sindex__title">${esc(s.title)}</span>
        <span class="sindex__desc">${esc(s.short)}</span>
      </span>
      <span class="sindex__meta"><span class="sindex__count">${esc(kp.label)}</span><span class="sindex__price">${keyPriceText(kp)}</span></span>
      <span class="sindex__arrow">${icon.arrow}</span>
    </a>
  </li>`;
    })
    .join('')}
</ol>
${withImages ? `<div class="sindex__preview" aria-hidden="true">${services.map((s, i) => `<div class="sindex__pimg${i === 0 ? ' is-on' : ''}" data-pimg="${s.image}">${img(s.image, { sizes: '420px' })}</div>`).join('')}</div>` : ''}`;
}

export function doctorCard(d, { headingLevel = 3 } = {}) {
  const h = `h${headingLevel}`;
  return `<article class="doc reveal" data-group="${d.group}">
  <a class="doc__link" href="${url('staff/' + d.slug + '/')}">
    <div class="doc__photo">${img('staff-' + d.index, { alt: d.name + ' — ' + d.role, sizes: '(min-width: 1200px) 280px, (min-width: 700px) 33vw, 50vw' })}</div>
    <div class="doc__body">
      <p class="doc__role">${esc(d.role)}</p>
      <${h} class="doc__name">${esc(d.name)}</${h}>
      <p class="doc__since">${esc(d.since)}</p>
    </div>
  </a>
  ${d.index !== 8 ? `<button class="doc__book" type="button" data-book data-doctor="${d.slug}" aria-label="Записатися до: ${esc(d.name)}">Записатися ${icon.arrow}</button>` : ''}
</article>`;
}

export function doctorsRail(list = staff) {
  return `<div class="rail" data-rail>
  <div class="rail__track" data-rail-track tabindex="0" aria-label="Наша команда">
    ${list.map((d) => doctorCard(d)).join('')}
  </div>
  <div class="rail__controls">
    <button class="rail__btn" type="button" data-rail-prev aria-label="Назад">${icon.arrowLeft}</button>
    <button class="rail__btn" type="button" data-rail-next aria-label="Далі">${icon.arrow}</button>
  </div>
</div>`;
}

export function reviewCard(r, i) {
  const long = r.text.length > 260;
  return `<figure class="review reveal${long ? ' review--long' : ''}">
  <span class="review__tag">${esc(r.tag)}</span>
  <blockquote class="review__text"><p>${esc(r.text)}</p></blockquote>
  ${long ? `<button class="review__more" type="button" data-expand aria-expanded="false">Читати повністю</button>` : ''}
  <figcaption class="review__author"><span class="review__avatar" aria-hidden="true">${esc(r.name.trim()[0])}</span>${esc(r.name)}</figcaption>
</figure>`;
}

export function reviewsRail(list = reviews) {
  return `<div class="rail rail--reviews" data-rail>
  <div class="rail__track" data-rail-track tabindex="0" aria-label="Відгуки пацієнтів">
    ${list.map(reviewCard).join('')}
  </div>
  <div class="rail__controls">
    <button class="rail__btn" type="button" data-rail-prev aria-label="Назад">${icon.arrowLeft}</button>
    <button class="rail__btn" type="button" data-rail-next aria-label="Далі">${icon.arrow}</button>
  </div>
</div>`;
}

export function priceList(items, { limit = 0, service = '' } = {}) {
  const list = limit ? items.slice(0, limit) : items;
  return `<ul class="plist">
  ${list
    .map(
      (i) => `<li class="plist__row" data-search="${esc(i.name.toLowerCase())}"><span class="plist__name">${esc(i.name)}</span><span class="plist__dots" aria-hidden="true"></span><span class="plist__value">${price(i.value)}</span></li>`
    )
    .join('')}
</ul>`;
}

export function processSteps() {
  const steps = [
    { t: 'Запис у зручний час', d: 'Гнучке планування візитів і нагадування про домовленість — ми цінуємо ваш час.' },
    { t: 'Огляд і діагностика', d: 'Лікар проводить обстеження; цифровий рентген і 3D-томограф — на місці, в клініці.' },
    { t: 'План лікування', d: 'Повний план профілактичних і лікувальних заходів, за потреби — спільна консультація з ортопедом, хірургом, імплантологом.' },
    { t: 'Комфортне лікування', d: 'Сучасна анестезія та обладнання KaVo — лікування ефективне, комфортне й безболісне.' },
  ];
  return `<ol class="steps">
  ${steps.map((s, i) => `<li class="steps__item reveal" style="--d:${i * 80}ms"><span class="steps__num">${String(i + 1).padStart(2, '0')}</span><h3 class="steps__title">${s.t}</h3><p class="steps__text">${s.d}</p></li>`).join('')}
</ol>`;
}

export function casesBlock(list = cases) {
  return `<div class="cases">
  ${list
    .map((c) => {
      const d = staffBySlug[c.doctor];
      return `<article class="case reveal">
    <div class="case__imgs">
      ${c.steps
        .map(
          (s, i) => `<a class="case__img" href="${imgFull(s.img)}" data-lb="case-${c.doctor}" data-lb-cap="${esc(s.label)}">${img(s.img, { alt: s.label, sizes: '(min-width: 1024px) 200px, 33vw' })}<span class="case__step">${i + 1}</span></a>`
        )
        .join('')}
    </div>
    <div class="case__text">
      <h3 class="case__title">${esc(c.title)}</h3>
      <p class="case__steps">${c.steps.map((s) => esc(s.label)).join(' → ')}</p>
      <a class="case__doc" href="${url('staff/' + d.slug + '/')}">${img('staff-' + d.index, { alt: '', sizes: '48px', cls: 'case__avatar' })}<span>Лікар: <b>${esc(d.name)}</b></span></a>
    </div>
  </article>`;
    })
    .join('')}
</div>`;
}

/** Dark booking section with the form on the right and contacts on the left. */
export function bookingSection({ id = 'zapys', title = 'Запишіться на прийом', lead = '', service = '', doctor = '', formId = 'section-book' } = {}) {
  return `<section class="booking section section--dark" id="${id}" aria-labelledby="${id}-title">
  <div class="booking__inner container">
    <div class="booking__info">
      ${eyebrow('Запис онлайн', 'eyebrow--light')}
      <h2 class="booking__title" id="${id}-title">${title}</h2>
      <p class="booking__lead">${lead || 'Залиште ім’я та телефон — ми зателефонуємо, щоб підібрати лікаря і зручний час. Якщо болить зараз — телефонуйте, допоможемо якнайшвидше.'}</p>
      <ul class="booking__contacts">
        <li>${icon.phone}<div><span>Телефон</span><a href="${phoneLink(clinic)}">${clinic.phoneDisplay}</a></div></li>
        <li>${icon.clock}<div><span>Графік</span><b>${hoursText('<br>')}</b> <em class="status" data-open-badge></em></div></li>
        <li>${icon.pin}<div><span>Адреса</span><a href="${clinic.mapRoute}" target="_blank" rel="noopener">${clinic.addressFull}</a></div></li>
      </ul>
    </div>
    <div class="booking__form">
      ${bookingForm({ id: formId, service, doctor, dark: false, source: 'Запис на прийом (форма на сторінці)' })}
    </div>
  </div>
</section>`;
}

export function mapFacade() {
  return `<div class="mapbox" data-embed="${clinic.mapEmbed}" data-embed-title="Карта: ПрімаДент, ${clinic.addressFull}">
  <div class="mapbox__placeholder">
    <figure class="mapbox__photo">${img('exterior', { alt: 'Вхід до клініки ПрімаДент на вул. Княгині Ольги, 57а', sizes: '(min-width: 760px) 280px, 40vw' })}</figure>
    <div class="mapbox__info">
      <p class="eyebrow">Як нас знайти</p>
      <p class="mapbox__addr">${clinic.addressFull}</p>
      <p class="mapbox__hint">Вхід — під дерев’яним козирком із вивіскою «ПрімаДент».</p>
      <p class="mapbox__hours">${icon.clock}<span>${hoursText()}</span></p>
      <div class="mapbox__actions">
        <a class="btn btn--red btn--sm" href="${clinic.mapRoute}" target="_blank" rel="noopener"><span>Прокласти маршрут</span>${icon.arrow}</a>
        <button class="btn btn--outline btn--sm" type="button" data-embed-load>${icon.pin}<span>Показати на карті</span></button>
      </div>
    </div>
  </div>
</div>`;
}

export function tourFacade() {
  return `<div class="tour" data-embed="${clinic.tourEmbed}" data-embed-title="3D-тур клінікою ПрімаДент">
  ${img('pano-7_1', { alt: 'Панорама рецепції клініки ПрімаДент', sizes: '(min-width: 1240px) 1200px, 100vw', cls: 'tour__img' })}
  <button class="tour__play" type="button" data-embed-load>${icon.play}<span>Запустити 3D-тур</span></button>
</div>`;
}

export function relatedDoctors(slugs) {
  const list = slugs.map((s) => staffBySlug[s]).filter(Boolean);
  if (!list.length) return '';
  return `<div class="docs-grid docs-grid--compact">${list.map((d) => doctorCard(d)).join('')}</div>`;
}

export function servicePills(slugs) {
  return `<ul class="pills">${slugs.map((s) => serviceBySlug[s]).filter(Boolean).map((s) => `<li><a class="pill" href="${url('services/' + s.slug + '/')}">${esc(s.title)}</a></li>`).join('')}</ul>`;
}

export function urgentBanner() {
  return `<aside class="urgent reveal">
  <div class="urgent__icon">${icon.alert}</div>
  <div class="urgent__text">
    <p class="urgent__title">Гострий біль або набряк?</p>
    <p>Не чекайте — телефонуйте. Ургентна консультація стоматолога з оглядом — ${price('600')}.</p>
  </div>
  <a class="btn btn--red" href="${phoneLink(clinic)}">${icon.phone}<span>${clinic.phoneDisplay}</span></a>
</aside>`;
}
