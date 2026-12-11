import { clinic, problems } from '../data/clinic.mjs';
import { staff, reviews } from '../data/people.mjs';
import { esc, url, img, icon, price, prices, pricesFor } from '../lib.mjs';
import { page, hoursText } from '../layout.mjs';
import {
  eyebrow, sectionHead, factsStrip, servicesIndex, doctorsRail, reviewsRail, processSteps, casesBlock,
  bookingSection, mapFacade, bookBtn, callBtn, urgentBanner,
} from '../components.mjs';

const popular = [
  ['Діагностика', 'Комплексна консультація'],
  ['Діагностика', 'Ургентна консультація'],
  ['Естетична стоматологія', 'Професійна гігієна ротової порожнини содоструменним апаратом KAVO Prophy flex - первинна'],
  ['Естетична стоматологія', 'Відбілювання зубів із застосуванням системи Beyond'],
  ['Терапевтична стоматологія', 'Реставрація зуба – 1 поверхня'],
  ['Дитяча стоматологія', 'Консультація дитячого стоматолога'],
  ['Ортодонтія', 'Консультація ортодонта'],
  ['Хірургічна стоматологія', 'Видалення однокореневого зуба (I рівень складності)'],
];

function popularPrices() {
  return popular
    .map(([cat, starts]) => {
      const item = pricesFor(cat).find((i) => i.name.startsWith(starts));
      if (!item) throw new Error('Popular price not found: ' + starts);
      const name = item.name
        .replace('содоструменним апаратом KAVO Prophy flex - первинна', '(KaVo Prophyflex), первинна')
        .replace(' із застосуванням системи Beyond Роlus Plus (1 щелепа)', ' Beyond Polus Plus, 1 щелепа');
      return `<li class="plist__row"><span class="plist__name">${esc(name)}</span><span class="plist__dots" aria-hidden="true"></span><span class="plist__value">${price(item.value)}</span></li>`;
    })
    .join('');
}

export function home() {
  const totalPrices = prices.reduce((n, c) => n + c.items.length, 0);
  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__inner container">
    <div class="hero__text">
      ${eyebrow('Клініка сімейної стоматології · Львів', 'eyebrow--light')}
      <h1 class="hero__title" id="hero-title">Тут народжується <em>ідеальна посмішка</em></h1>
      <p class="hero__lead">Лікуємо дорослих і дітей — від профілактики й лікування карієсу до імплантації Straumann і Neodent та брекет-систем. Діагностика на 3D-томографі — прямо в клініці.</p>
      <div class="hero__actions">
        ${bookBtn()}
        ${callBtn()}
      </div>
      <ul class="hero__meta">
        <li>${icon.pin}<a href="${clinic.mapRoute}" target="_blank" rel="noopener">${clinic.street}</a></li>
        <li>${icon.clock}<span>${hoursText()}</span> <em class="status" data-open-badge></em></li>
      </ul>
    </div>
    <div class="hero__media">
      <span class="hero__chip">${icon.spark}3D-діагностика прямо в клініці</span>
      <figure class="bracket-frame hero__photo">
        ${img('team', { alt: 'Команда клініки сімейної стоматології ПрімаДент', sizes: '(min-width: 1024px) 52vw, 100vw', eager: true, pos: '30% 40%' })}
      </figure>
      <a class="hero__card" href="${url('services/diagnostika/')}">
        <span class="hero__card-kicker">Перший візит</span>
        <span class="hero__card-title">Комплексна консультація</span>
        <span class="hero__card-text">Комп’ютерна діагностика, огляд, фотопротокол</span>
        <span class="hero__card-price">${price('1700')} ${icon.arrow}</span>
      </a>
    </div>
  </div>
  <div class="container">${factsStrip()}</div>
</section>

<section class="section symptoms" aria-labelledby="symptoms-title">
  <div class="container symptoms__inner">
    <div class="symptoms__head">
      ${eyebrow('Швидкий запис')}
      <h2 class="shead__title" id="symptoms-title">Що вас турбує?</h2>
      <p class="shead__lead">Не обов’язково знати назву процедури. Оберіть, що відчуваєте, — ми підберемо лікаря і зручний час.</p>
      ${urgentBanner()}
    </div>
    <ul class="symptoms__list">
      ${problems
        .map(
          (p) => `<li><button class="symptom reveal${p.urgent ? ' symptom--urgent' : ''}" type="button" data-book data-topic="${esc(p.label)}"${p.service ? ` data-service="${p.service}"` : ''}>
        <span>${esc(p.label)}</span>${p.urgent ? '<span class="symptom__flag">терміново</span>' : ''}${icon.arrow}</button></li>`
        )
        .join('')}
      <li><button class="symptom reveal" type="button" data-book data-topic="Інше"><span>Планова перевірка або інше</span>${icon.arrow}</button></li>
    </ul>
  </div>
</section>

<section class="section section--mist services-home" aria-labelledby="services-title">
  <div class="container">
    ${sectionHead({
      kicker: 'Послуги',
      title: 'Уся стоматологія — <em>в одній клініці</em>',
      id: 'services-title',
      lead: 'Терапевтичний, хірургічний, ортодонтичний та ортопедичний напрями, а також дитяча стоматологія. Вам не доведеться шукати окремих спеціалістів.',
      action: `<a class="link-arrow" href="${url('tsiny/')}">Повний прайс ${icon.arrow}</a>`,
    })}
    <div class="sindex-wrap">${servicesIndex()}</div>
  </div>
</section>

<section class="section about-home" aria-labelledby="about-title">
  <div class="container about-home__inner">
    <div class="about-home__media">
      <figure class="bracket-frame">${img('reception', { alt: 'Рецепція клініки ПрімаДент на вул. Княгині Ольги', sizes: '(min-width: 1024px) 50vw, 100vw' })}</figure>
      <figure class="about-home__small">${img('stairs', { alt: 'Скляні сходи з підсвіткою в інтер’єрі клініки', sizes: '(min-width: 1024px) 22vw, 45vw' })}</figure>
    </div>
    <div class="about-home__text">
      ${eyebrow('Про клініку')}
      <h2 class="shead__title" id="about-title">Стоматологія, до якої <em>не страшно</em> повертатися</h2>
      <p class="lead-p">Професіонали ПрімаДент щодня борються із захворюваннями зубів, слизової оболонки порожнини рота та естетичними проблемами — щоб наші пацієнти почувалися комфортно і частіше усміхалися.</p>
      <ul class="values">
        <li class="values__item reveal">${icon.heart}<div><h3>Для всієї сім’ї</h3><p>Терапія, хірургія, ортодонтія, ортопедія та дитяча стоматологія — під одним дахом.</p></div></li>
        <li class="values__item reveal">${icon.spark}<div><h3>Комфортно й безболісно</h3><p>Натхненна праця досвідчених стоматологів і новітні медичні технології.</p></div></li>
        <li class="values__item reveal">${icon.calendar}<div><h3>Повна підтримка</h3><p>Гнучке планування зустрічей, нагадування про візит і допомога в усіх аспектах лікування.</p></div></li>
        <li class="values__item reveal">${icon.shield}<div><h3>Стерильність</h3><p>Міжнародні стандарти стерилізації та зберігання всього інструментарію.</p></div></li>
      </ul>
      <a class="link-arrow" href="${url('pro-kliniku/')}">Більше про клініку ${icon.arrow}</a>
    </div>
  </div>
</section>

<section class="section section--dark process" aria-labelledby="process-title">
  <div class="container">
    ${sectionHead({
      kicker: 'Перший візит',
      title: 'Як ми <em>починаємо</em> лікування',
      id: 'process-title',
      cls: 'shead--light',
      lead: 'Опинившись у нас уперше, ви одразу потрапите до кваліфікованого стоматолога. Результати діагностики стають основою повного плану лікування.',
    })}
    ${processSteps()}
    <div class="process__cta">
      <p><span>Комплексна консультація</span> комп’ютерна діагностика, огляд, фотопротокол — <b>${price('1700')}</b></p>
      ${bookBtn('Записатися на консультацію', 'data-service="diagnostika"')}
    </div>
  </div>
</section>

<section class="section team-home" aria-labelledby="team-title">
  <div class="container">
    ${sectionHead({
      kicker: 'Лікарі',
      title: 'Люди, яким <em>довіряють</em> посмішку',
      id: 'team-title',
      lead: 'Стоматологи-терапевти, ортопеди, пародонтолог і хірурги, які регулярно навчаються на конгресах і курсах в Україні та за кордоном.',
      action: `<a class="link-arrow" href="${url('personal/')}">Уся команда ${icon.arrow}</a>`,
    })}
  </div>
  <div class="container container--rail">${doctorsRail(staff)}</div>
</section>

<section class="section section--mist reviews-home" aria-labelledby="reviews-title">
  <div class="container">
    ${sectionHead({
      kicker: 'Відгуки пацієнтів',
      title: '«Він наш сімейний стоматолог <em>уже 25 років</em>»',
      id: 'reviews-title',
      lead: 'Що кажуть пацієнти, які лікуються в ПрімаДент — часто всією родиною.',
      action: `<div class="shead__actions"><button class="btn btn--outline btn--sm" type="button" data-modal-open="review-modal">Залишити відгук</button><a class="link-arrow" href="${url('vidguky/')}">Усі відгуки ${icon.arrow}</a></div>`,
    })}
  </div>
  <div class="container container--rail">${reviewsRail(reviews)}</div>
</section>

<section class="section tech-home" aria-labelledby="tech-title">
  <div class="container tech-home__inner">
    <div class="tech-home__text">
      ${eyebrow('Технології', 'eyebrow--light')}
      <h2 class="shead__title" id="tech-title">Обладнання від <em>провідних світових</em> виробників</h2>
      <ul class="tech-list">
        <li class="reveal"><b>KaVo Dental Excellence</b><span>Стоматологічні установки нового покоління ESTETICA E30 та Primus 1058 Life</span></li>
        <li class="reveal"><b>VATECH PAX-i3D</b><span>Дентальний 3D-томограф із цефалостатом — діагностика без поїздок до інших центрів</span></li>
        <li class="reveal"><b>MELAG Vacuklav 23B+</b><span>Німецька стерилізаційна камера і пакувальна машина, герметичні крафт-пакети</span></li>
        <li class="reveal"><b>Straumann · Neodent</b><span>Системи імплантатів зі Швейцарії та Бразилії</span></li>
      </ul>
      <a class="link-arrow link-arrow--light" href="${url('pro-kliniku/')}#tekhnolohii">Усі технології клініки ${icon.arrow}</a>
    </div>
    <div class="tech-home__mosaic">
      <figure class="m1">${img('treatment', { alt: 'Лікування на установці KaVo', sizes: '(min-width: 1024px) 30vw, 60vw' })}</figure>
      <figure class="m2">${img('xray', { alt: 'Рентген-кабінет клініки', sizes: '(min-width: 1024px) 20vw, 40vw' })}</figure>
      <figure class="m3">${img('sterilization', { alt: 'Стерилізаційне обладнання MELAG', sizes: '(min-width: 1024px) 20vw, 40vw' })}</figure>
    </div>
  </div>
</section>

<section class="section section--mist cases-home" aria-labelledby="cases-title">
  <div class="container">
    ${sectionHead({
      kicker: 'Роботи наших лікарів',
      title: 'Реставрації, які <em>не відрізнити</em> від природних зубів',
      id: 'cases-title',
      lead: 'Клінічні фото з портфоліо лікарів ПрімаДент. Натисніть на фото, щоб переглянути крупніше.',
    })}
    ${casesBlock()}
  </div>
</section>

<section class="section family" aria-labelledby="family-title">
  <div class="container family__inner">
    <div class="family__media">
      <figure class="bracket-frame bracket-frame--right">${img('kids-1', { alt: 'Прийом у дитячого стоматолога в ПрімаДент', sizes: '(min-width: 1024px) 40vw, 100vw' })}</figure>
    </div>
    <div class="family__text">
      ${eyebrow('Дитяча стоматологія')}
      <h2 class="shead__title" id="family-title">Щоб дитина ходила до стоматолога <em>без страху</em></h2>
      <p class="lead-p">Сучасне обладнання, професіоналізм лікаря і улюблені мультики — три складові щасливої усмішки вашої дитини. Профогляди, герметизація фісур, лікування молочних зубів — у затишній спокійній атмосфері.</p>
      <ul class="mini-prices">
        <li><span>Консультація дитячого стоматолога</span><b>${price('900')}</b></li>
        <li><span>Психологічна адаптація дитини</span><b>${price('400')}</b></li>
        <li><span>Професійна гігієна (молочний прикус)</span><b>${price('1400')}</b></li>
      </ul>
      <div class="family__actions">
        ${bookBtn('Записати дитину', 'data-service="dityacha-stomatologiya"')}
        <a class="link-arrow" href="${url('services/dityacha-stomatologiya/')}">Детальніше ${icon.arrow}</a>
      </div>
    </div>
  </div>
</section>

<section class="section section--mist prices-home" aria-labelledby="prices-title">
  <div class="container prices-home__inner">
    <div>
      ${eyebrow('Ціни')}
      <h2 class="shead__title" id="prices-title">Ціни — <em>відкрито</em></h2>
      <p class="lead-p">Ми публікуємо прайс на сайті, щоб ви заздалегідь знали вартість. Тут — найпопулярніші послуги, а повний прайс містить ${totalPrices} позицій із пошуком за назвою.</p>
      <a class="btn btn--dark btn--lg" href="${url('tsiny/')}"><span>Відкрити повний прайс</span>${icon.arrow}</a>
    </div>
    <ul class="plist plist--card">${popularPrices()}</ul>
  </div>
</section>

<section class="section tour-home" aria-labelledby="tour-title">
  <div class="container"><a class="tour-home__link" href="${url('3d-tur/')}">
    ${img('stairs-top', { alt: '', sizes: '100vw', cls: 'tour-home__bg' })}
    <span class="tour-home__content">
      ${eyebrow('3D-тур', 'eyebrow--light')}
      <span class="tour-home__title" id="tour-title">Загляньте до клініки ще до візиту</span>
      <span class="tour-home__btn">${icon.cube} Відкрити 3D-тур ${icon.arrow}</span>
    </span>
  </a></div>
</section>

${bookingSection({ title: 'Запишіться на прийом — <em>це займе хвилину</em>' })}

<section class="map-section" aria-label="Як нас знайти">
  <div class="container">${mapFacade()}</div>
</section>`;

  return page({
    title: 'Стоматологія у Львові — ПрімаДент, клініка сімейної стоматології',
    description:
      'Сімейна стоматологія ПрімаДент у Львові: 3D-діагностика, лікування, імплантація Straumann і Neodent, ортодонтія, дитяча стоматологія. Запис: (098) 57-57-57-4.',
    body,
    bodyClass: 'is-home',
  });
}
