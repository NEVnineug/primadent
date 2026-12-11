import { clinic } from '../data/clinic.mjs';
import { services } from '../data/services.mjs';
import { esc, url, img, imgFull, icon, price, prices, pricesFor, fromPrice, plural } from '../lib.mjs';
import { page, breadcrumbs } from '../layout.mjs';
import {
  eyebrow, sectionHead, pageHero, servicesIndex, processSteps, bookingSection, bookBtn, callBtn, priceList,
  relatedDoctors, urgentBanner, servicePills, keyPriceText,
} from '../components.mjs';

export function servicesPage() {
  const bc = breadcrumbs([{ label: 'Головна', href: '' }, { label: 'Послуги' }]);
  const body = `
${pageHero({
  crumbs: bc.html,
  kicker: '9 напрямків стоматології',
  title: 'Послуги <em>клініки</em>',
  lead: 'Стоматологія ПрімаДент включає терапевтичний, хірургічний, ортодонтичний та ортопедичний напрями, а також дитячу стоматологію. Від першої консультації до складного протезування — в одній клініці.',
  image: 'cabinet-red',
  imageAlt: 'Стоматологічний кабінет клініки ПрімаДент',
  actions: `${bookBtn()}${callBtn()}`,
})}
<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Напрями', title: 'Оберіть, що вам потрібно', lead: 'Біля кожного напряму — стартова ціна з актуального прайсу клініки.', action: `<a class="link-arrow" href="${url('tsiny/')}">Повний прайс ${icon.arrow}</a>` })}
    <div class="sindex-wrap">${servicesIndex()}</div>
    ${urgentBanner()}
  </div>
</section>
<section class="section section--dark process">
  <div class="container">
    ${sectionHead({ kicker: 'Як ми працюємо', title: 'Від першого візиту — <em>до результату</em>', cls: 'shead--light' })}
    ${processSteps()}
  </div>
</section>
${bookingSection({ title: 'Не знаєте, яка послуга потрібна?', lead: 'Залиште контакти — ми зателефонуємо, розпитаємо про симптоми і запишемо до потрібного спеціаліста.' })}`;
  return page({
    title: 'Послуги стоматології у Львові — ПрімаДент',
    description:
      'Діагностика, естетична, терапевтична, хірургічна та дитяча стоматологія, пародонтологія, ортопедія, ортодонтія та імплантація у Львові. Ціни і запис онлайн.',
    body,
    extraLd: bc.ld,
  });
}

function block(b) {
  return `<div class="prose-block reveal">
  <h2>${esc(b.h)}</h2>
  ${(b.p || []).map((p) => `<p>${esc(p)}</p>`).join('')}
  ${b.list ? `<ul class="ticks">${b.list.map((li) => `<li>${icon.check}<span>${esc(li)}</span></li>`).join('')}</ul>` : ''}
</div>`;
}

export function servicePage(s) {
  const i = services.indexOf(s);
  const items = pricesFor(s.priceCat);
  const bc = breadcrumbs([{ label: 'Головна', href: '' }, { label: 'Послуги', href: 'poslugi/' }, { label: s.title }]);
  const others = services.filter((x) => x !== s).map((x) => x.slug);
  const ld = `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'MedicalProcedure',
    name: s.title,
    description: s.short,
    url: `https://primadent.com.ua/services/${s.slug}/`,
    provider: { '@id': 'https://primadent.com.ua/#clinic' },
  })}</script>`;

  const body = `
${pageHero({
  crumbs: bc.html,
  kicker: `Послуга ${String(i + 1).padStart(2, '0')} / 09`,
  title: esc(s.title),
  lead: esc(s.lead),
  image: s.image,
  imageAlt: `${s.title} у клініці ПрімаДент`,
  actions: `${bookBtn('Записатися', `data-service="${s.slug}"`)}${callBtn()}`,
  aside: `<p class="phero__price">${esc(s.keyPrice.label)} — <b>${keyPriceText(s.keyPrice)}</b>${items.length ? ` · <a href="#tsiny">${items.length} ${plural(items.length, ['позиція', 'позиції', 'позицій'])} у прайсі</a>` : ''}</p>`,
})}

<section class="section service">
  <div class="container service__inner">
    <article class="service__content">
      ${s.blocks.map(block).join('')}
      ${
        s.gallery.length
          ? `<div class="service__gallery">${s.gallery
              .map((g) => `<a href="${imgFull(g)}" data-lb="svc" data-lb-cap="${esc(s.title)}" class="service__gimg">${img(g, { alt: `${s.title} — фото з клініки`, sizes: '(min-width: 1024px) 260px, 50vw' })}</a>`)
              .join('')}</div>`
          : ''
      }
    </article>
    <aside class="service__aside">
      <div class="side-card">
        <p class="side-card__kicker">Запис на «${esc(s.title)}»</p>
        <p class="side-card__text">Залиште заявку — адміністратор підбере лікаря і зручний час.</p>
        ${bookBtn('Записатися', `data-service="${s.slug}"`)}
        <a class="side-card__phone" href="tel:${clinic.phone}">${icon.phone}${clinic.phoneDisplay}</a>
      </div>
      ${
        items.length
          ? `<div class="side-card side-card--light">
        <p class="side-card__kicker">Популярні ціни</p>
        ${priceList(items, { limit: 5 })}
        <a class="link-arrow" href="#tsiny">Усі ${items.length} ${plural(items.length, ['позиція', 'позиції', 'позицій'])} ${icon.arrow}</a>
      </div>`
          : ''
      }
    </aside>
  </div>
</section>

${
  items.length
    ? `<section class="section section--mist" id="tsiny" aria-labelledby="svc-prices">
  <div class="container container--narrow">
    ${sectionHead({ kicker: 'Прайс', title: `Ціни: ${esc(s.title.toLowerCase())}`, id: 'svc-prices', lead: 'Точний план і вартість лікування лікар визначить після огляду.' })}
    ${priceList(items)}
    <p class="note">Ціни вказані у гривнях, якщо не зазначено інше. <a href="${url('tsiny/')}">Повний прайс клініки</a></p>
  </div>
</section>`
    : ''
}

${
  s.doctors.length
    ? `<section class="section">
  <div class="container">
    ${sectionHead({ kicker: 'Спеціалісти', title: 'Лікарі напряму', action: `<a class="link-arrow" href="${url('personal/')}">Уся команда ${icon.arrow}</a>` })}
    ${relatedDoctors(s.doctors)}
  </div>
</section>`
    : ''
}

<section class="section section--tight">
  <div class="container">
    <p class="eyebrow">Інші послуги</p>
    ${servicePills(others)}
  </div>
</section>

${bookingSection({ title: `Запис: ${esc(s.title.toLowerCase())}`, service: s.slug })}`;

  return page({ title: `${s.seoTitle} — ПрімаДент`, description: s.seoDesc, body, extraLd: bc.ld + ld });
}

export function pricesPage() {
  const bc = breadcrumbs([{ label: 'Головна', href: '' }, { label: 'Ціни' }]);
  const total = prices.reduce((n, c) => n + c.items.length, 0);
  const slugOf = (cat) => services.find((s) => s.priceCat === cat)?.slug;
  const cats = prices.filter((c) => c.items.length);
  const body = `
${pageHero({
  crumbs: bc.html,
  kicker: `${total} позицій`,
  title: 'Ціни на <em>стоматологічні послуги</em>',
  lead: 'Актуальний прайс клініки ПрімаДент. Знайдіть послугу за назвою або оберіть напрям — точну вартість лікування лікар визначить після огляду та складання плану.',
  actions: `${bookBtn('Записатися на консультацію', 'data-service="diagnostika"')}${callBtn()}`,
})}
<section class="section prices">
  <div class="container prices__inner">
    <div class="prices__bar" data-prices-bar>
      <label class="search">
        ${icon.search}
        <span class="sr-only">Пошук послуги</span>
        <input type="search" placeholder="Пошук: відбілювання, коронка, брекети…" data-price-search autocomplete="off">
      </label>
      <div class="chips" role="tablist" aria-label="Напрями">
        <button class="chip is-on" type="button" data-price-cat="all" role="tab" aria-selected="true">Усі</button>
        ${cats.map((c) => `<button class="chip" type="button" data-price-cat="${slugOf(c.cat)}" role="tab" aria-selected="false">${esc(c.cat.replace(' стоматологія', ''))}</button>`).join('')}
      </div>
    </div>
    <div class="prices__groups" data-price-groups>
      ${cats
        .map(
          (c) => `<section class="pgroup" data-group-cat="${slugOf(c.cat)}" aria-labelledby="pg-${slugOf(c.cat)}">
        <header class="pgroup__head">
          <h2 class="pgroup__title" id="pg-${slugOf(c.cat)}">${esc(c.cat)}</h2>
          <a class="link-arrow" href="${url('services/' + slugOf(c.cat) + '/')}">Про послугу ${icon.arrow}</a>
        </header>
        ${priceList(c.items)}
      </section>`
        )
        .join('')}
      <section class="pgroup" data-group-cat="implantatsiya">
        <header class="pgroup__head"><h2 class="pgroup__title">Імплантація</h2><a class="link-arrow" href="${url('services/implantatsiya/')}">Про послугу ${icon.arrow}</a></header>
        <p class="pgroup__empty">${esc(services.find((s) => s.slug === 'implantatsiya').priceNote)}</p>
      </section>
      <p class="prices__nothing" data-price-empty hidden>Нічого не знайдено. Спробуйте інше слово або <button class="linklike" type="button" data-book>залиште заявку</button> — ми все підкажемо.</p>
    </div>
    <p class="note">Ціни вказано у гривнях, якщо не зазначено інше (€ або $). Остаточну вартість лікар визначить після огляду та складання плану лікування.</p>
  </div>
</section>
${bookingSection({ title: 'Дізнайтеся точну вартість вашого лікування', lead: 'Запишіться на консультацію: лікар проведе огляд, складе план лікування і пояснить вартість кожного етапу.', service: 'diagnostika' })}`;
  return page({
    title: 'Ціни на стоматологію у Львові — прайс ПрімаДент',
    description: `Актуальні ціни клініки ПрімаДент: діагностика, гігієна, відбілювання, лікування карієсу, пародонтологія, протезування, дитяча стоматологія, хірургія, брекети. ${total} позицій.`,
    body,
    extraLd: bc.ld,
  });
}
