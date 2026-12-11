import { clinic } from '../data/clinic.mjs';
import { staff, staffGroups, reviews, cases } from '../data/people.mjs';
import { services } from '../data/services.mjs';
import { esc, url, img, imgFull, images, icon, price, phoneLink, plural } from '../lib.mjs';
import { page, breadcrumbs, hoursText } from '../layout.mjs';
import {
  eyebrow, sectionHead, pageHero, doctorCard, doctorsRail, reviewCard, bookingSection, bookBtn, callBtn,
  mapFacade, tourFacade, casesBlock, servicePills,
} from '../components.mjs';

const galleryKeys = (idx, kind) => Object.keys(images).filter((k) => k.startsWith(`staff-${idx}-${kind}-`));

/* ---------------- Team ---------------- */
export function staffPage() {
  const bc = breadcrumbs([{ label: 'Головна', href: '' }, { label: 'Лікарі' }]);
  const body = `
${pageHero({
  crumbs: bc.html,
  kicker: 'Команда ПрімаДент',
  title: 'Наші <em>лікарі</em>',
  lead: 'Досвідчені стоматологи, які постійно підвищують кваліфікацію на конгресах, конференціях і курсах. Оберіть лікаря — і запишіться до нього напряму.',
  image: 'team',
  imageAlt: 'Колектив клініки ПрімаДент',
  pos: '30% 40%',
  actions: bookBtn('Записатися до лікаря'),
})}
<section class="section">
  <div class="container">
    <div class="chips chips--filter" role="toolbar" aria-label="Фільтр за спеціалізацією" data-doc-filter>
      ${staffGroups.map((g, i) => `<button class="chip${i === 0 ? ' is-on' : ''}" type="button" data-filter="${g.id}" aria-pressed="${i === 0}">${g.label}</button>`).join('')}
    </div>
    <div class="docs-grid" data-doc-grid>
      ${staff.map((d) => doctorCard(d, { headingLevel: 2 })).join('')}
    </div>
  </div>
</section>
<section class="section section--dark">
  <div class="container duo">
    <div>
      ${eyebrow('Чому нам довіряють', 'eyebrow--light')}
      <h2 class="shead__title">«Він наш сімейний стоматолог <em>уже 25 років</em>»</h2>
      <p class="lead-p lead-p--light">Пацієнти обирають лікарів ПрімаДент роками — і приводять до них усю родину. Прочитайте, що кажуть про нашу команду.</p>
      <a class="link-arrow link-arrow--light" href="${url('vidguky/')}">Відгуки пацієнтів ${icon.arrow}</a>
    </div>
    <figure class="bracket-frame">${img('duo', { alt: 'Асистентки клініки ПрімаДент на рецепції', sizes: '(min-width: 1024px) 40vw, 100vw', pos: '50% 35%' })}</figure>
  </div>
</section>
${bookingSection({ title: 'Запишіться до свого лікаря' })}`;
  return page({
    title: 'Лікарі-стоматологи клініки ПрімаДент у Львові',
    description: 'Команда клініки ПрімаДент: стоматологи-терапевти, ортопеди, пародонтолог, хірурги. Освіта, спеціалізація, сертифікати та запис до лікаря онлайн.',
    body,
    extraLd: bc.ld,
  });
}

export function doctorPage(d) {
  const bc = breadcrumbs([{ label: 'Головна', href: '' }, { label: 'Лікарі', href: 'personal/' }, { label: d.name }]);
  const certs = galleryKeys(d.index, 'cert');
  const gal = galleryKeys(d.index, 'gal');
  const myCases = cases.filter((c) => c.doctor === d.slug);
  const others = staff.filter((x) => x !== d);
  const isDoctor = d.index !== 8;
  const ld = `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: d.name,
    jobTitle: d.role,
    worksFor: { '@id': 'https://primadent.com.ua/#clinic' },
    image: `https://primadent.com.ua/assets/img/staff-${d.index}-900.webp`,
  })}</script>`;
  const thumbs = (keys, group, cap) =>
    `<div class="thumbs">${keys
      .map((k, i) => `<a class="thumbs__item" href="${imgFull(k)}" data-lb="${group}" data-lb-cap="${esc(cap)} ${i + 1}">${img(k, { alt: `${cap} ${i + 1} — ${d.name}`, sizes: '(min-width: 1024px) 180px, 30vw' })}</a>`)
      .join('')}</div>`;

  const body = `
<section class="dhero">
  <div class="container dhero__inner">
    <div class="dhero__photo">
      <figure class="bracket-frame">${img('staff-' + d.index, { alt: `${d.name} — ${d.role}`, sizes: '(min-width: 1024px) 420px, 80vw', eager: true })}</figure>
    </div>
    <div class="dhero__text">
      ${bc.html}
      ${eyebrow(esc(d.role), 'eyebrow--light')}
      <h1 class="dhero__name">${esc(d.name)}</h1>
      ${d.quote ? `<blockquote class="dhero__quote">${esc(d.quote)}</blockquote>` : ''}
      ${d.bio.map((p) => `<p class="dhero__bio">${esc(p)}</p>`).join('')}
      <dl class="dhero__facts">
        <div><dt>Спеціалізація</dt><dd>${esc(d.specialization)}</dd></div>
        <div><dt>Освіта</dt><dd>${esc(d.education)}</dd></div>
      </dl>
      ${d.services.length ? `<div class="dhero__services"><p class="dhero__label">Напрями</p>${servicePills(d.services)}</div>` : ''}
      <div class="dhero__actions">
        ${isDoctor ? bookBtn(`Записатися до лікаря`, `data-doctor="${d.slug}"`) : bookBtn('Записатися на прийом')}
        ${callBtn()}
      </div>
    </div>
  </div>
</section>
${
  myCases.length
    ? `<section class="section"><div class="container">${sectionHead({ kicker: 'Портфоліо', title: 'Роботи лікаря' })}${casesBlock(myCases)}</div></section>`
    : ''
}
${
  certs.length
    ? `<section class="section section--mist"><div class="container">${sectionHead({ kicker: 'Кваліфікація', title: `Сертифікати <span class="count">${certs.length}</span>`, lead: 'Курси, конференції та майстер-класи. Натисніть, щоб переглянути.' })}${thumbs(certs, 'certs', 'Сертифікат')}</div></section>`
    : ''
}
${
  gal.length
    ? `<section class="section"><div class="container">${sectionHead({ kicker: 'Фотогалерея', title: 'У роботі' })}${thumbs(gal, 'gal', 'Фото')}</div></section>`
    : ''
}
<section class="section section--mist">
  <div class="container">${sectionHead({ kicker: 'Команда', title: 'Інші спеціалісти', action: `<a class="link-arrow" href="${url('personal/')}">Усі лікарі ${icon.arrow}</a>` })}</div>
  <div class="container container--rail">${doctorsRail(others)}</div>
</section>
${bookingSection({ title: isDoctor ? `Запис до лікаря: ${esc(d.first)}` : 'Запишіться на прийом', doctor: isDoctor ? d.slug : '' })}`;
  return page({
    title: `${d.name} — ${d.role.split(',')[0].toLowerCase()} | ПрімаДент`,
    description: `${d.name}, ${d.role.toLowerCase()} клініки ПрімаДент у Львові. ${d.specialization}. Запис на прийом онлайн.`,
    body,
    extraLd: bc.ld + ld,
  });
}

/* ---------------- About ---------------- */
export function aboutPage() {
  const bc = breadcrumbs([{ label: 'Головна', href: '' }, { label: 'Про клініку' }]);
  const interior = ['reception', 'stairs', 'hall', 'reception-desk', 'cabinet-red', 'cabinet-purple', 'cabinet-teal', 'cabinet-white', 'hall-2', 'hall-3', 'hall-4', 'hall-5', 'hall-6', 'hall-7', 'cabinet-9b', 'cabinet-3a', 'cabinet-7', 'cabinet-8', 'cabinet-9v', 'xray-room', 'assistants', 'equipment-v1', 'equipment-v2', 'equipment-v3', 'equipment-v4'];
  const tech = [
    {
      id: 'obladnannia',
      kicker: 'Устаткування та обладнання',
      title: 'Установки KaVo <em>нового покоління</em>',
      img: 'cabinet-red',
      p: [
        'Ми використовуємо стоматологічні установки від одного з кращих світових виробників — KaVo Dental Excellence: ESTETICA E30 TM/S та Dental Unit KaVo Primus 1058 Life. Інноваційне устаткування допомагає якісно та оперативно діагностувати й усувати навіть найскладніші проблеми, а сучасні препарати забезпечують тривалий ефект лікування.',
        'Робочі світильники KaVo LUX 540 LED (40 000 люкс) дають рівномірне світлове поле без тіні, а режим COMPOsave з індивідуальним кольором освітлення дозволяє лікарю працювати максимально точно.',
      ],
      list: [
        'Конектори MULTIflex LUX COUPLING 460LE, SONICflex quick 2008 L Set',
        'Турбінні наконечники KaVo EXPERTtorque LUX E680 L, кутові — KaVo EXPERTmatic LUX E20 L',
        'Скейлер KaVo PiezoLED, фотополімерні лампи KaVo Satelec MiniLED',
        'Фізіодиспенсер COXO C-Sailor Pro',
        'Наконечники для гігієни KaVo PROPHYflex 3',
        'Апарат для депофорезу Endophorese Delta',
      ],
      thumbs: ['physiodispenser', 'prophyflex', 'endophorese'],
    },
    {
      id: 'sterylizatsiia',
      kicker: 'Міжнародні стандарти стерилізації',
      title: 'Стерильність, <em>якій можна довіряти</em>',
      img: 'sterilization',
      p: [
        'Ми дотримуємось міжнародних стандартів стерилізації та зберігання всього стоматологічного інструментарію. Перед стерилізацією інструменти запаковують у спеціальні герметичні крафт-пакети — це найвищий рівень захисту для лікарів і пацієнтів.',
      ],
      list: [
        'Стерилізаційна камера MELAG Vacuklav 23B+',
        'Пакувальна машина MELAG',
        'Апарат для обробки наконечників KaVo QUATTROcare Plus',
        'УФ-камера для зберігання стерильного інструментарію Panmed 1M',
        'Ультразвукова мийка ULTRASONIC CLEANER',
      ],
    },
    {
      id: 'rentgen',
      kicker: 'Рентген-кабінет',
      title: 'Діагностика — <em>без поїздок</em> в інші центри',
      img: 'xray',
      p: [
        'Роль рентгенологічних досліджень у сучасній стоматології неухильно зростає. Поява цифрової рентгенографії та комп’ютерної томографії змінила уявлення про діагностику багатьох захворювань щелепно-лицевої ділянки у дорослих і дітей. Наша клініка використовує найновіші методи рентгенологічної діагностики.',
      ],
      list: [
        'Дентальний 3D-томограф VATECH PAX-i3D із цефалостатом',
        'Прицільний рентген GENDEX EXPERT DC (США)',
        'Інтраоральний сенсор EzSensor Vatech',
        'Візіограф Gendex GXS-700',
      ],
    },
    {
      id: 'partnery',
      kicker: 'Партнери',
      title: 'Надійні постачальники <em>та лабораторії</em>',
      img: 'inspe',
      p: [
        'Ми співпрацюємо з кращими зуботехнічними лабораторіями, які в найкоротші терміни виготовляють якісні ортопедичні та ортодонтичні конструкції. Так ми набагато швидше втілюємо вашу мрію про ідеальну усмішку.',
        'Один зі стратегічних партнерів, у якого придбане основне обладнання, — компанія Inspe: понад 20 років провідний постачальник товарів для стоматологів в Україні, дилер KaVo, Hu-Friedy, NSK, Vatech, Ivoclar Vivadent, Straumann, Kettenbach, Castellini, Saratoga, Komet, TePe, Vita. Власний технічний сервіс компанії встановлює, обслуговує та ремонтує обладнання.',
      ],
    },
    {
      id: 'interier',
      kicker: 'Інтер’єр',
      title: 'Простір, у якому <em>спокійно</em>',
      img: 'stairs',
      p: ['У клініці сучасний інтер’єр, вдосконалена система вентиляції та кондиціонування, скляні сходи з підсвіткою та LED-освітлення кабінетів.'],
    },
  ];

  const body = `
${pageHero({
  crumbs: bc.html,
  kicker: 'Клініка сімейної стоматології',
  title: 'Про <em>ПрімаДент</em>',
  lead: 'ПрімаДент — клініка сімейної стоматології у Львові. Тут народжується ідеальна посмішка. Терапевтичний, хірургічний, ортодонтичний та ортопедичний напрями, а також дитяча стоматологія — під одним дахом.',
  image: 'reception',
  imageAlt: 'Рецепція клініки ПрімаДент',
  actions: `${bookBtn()}<a class="btn btn--ghost-light btn--lg" href="${url('3d-tur/')}">${icon.cube}<span>3D-тур</span></a>`,
})}
<section class="section">
  <div class="container intro">
    <p class="intro__big">Професіонали клініки щодня борються із захворюваннями зубів, слизової оболонки порожнини рота та проблемами естетичного характеру. І все заради того, щоб наші пацієнти почувалися комфортно і <em>частіше усміхалися</em>.</p>
    <div class="intro__cols">
      <p>Натхненна праця наших досвідчених стоматологів та новітні медичні технології забезпечать вам максимально ефективне, комфортне та безболісне лікування, а також задоволення від співпраці з нами.</p>
      <p>Оскільки ми цінуємо час і комфорт пацієнтів, вам буде надана повна підтримка: гнучке планування зустрічей, нагадування про домовленість та допомога в усіх аспектах лікування. Професіоналізм і надійність для нас дуже важливі — тож ви можете очікувати найвищих стандартів.</p>
    </div>
  </div>
</section>
<section class="section section--mist" id="tekhnolohii" aria-labelledby="tech-h">
  <div class="container">
    ${sectionHead({ kicker: 'Технології', title: 'Що стоїть за <em>якісним лікуванням</em>', id: 'tech-h', lead: 'Кваліфіковані стоматологи клініки використовують новітні медичні технології — тому лікування проходить швидко, безболісно та ефективно.' })}
    <nav class="toc" aria-label="Розділи">
      ${tech.map((t) => `<a href="#${t.id}">${t.kicker}</a>`).join('')}
      <a href="#galereia">Фотогалерея</a>
    </nav>
    <div class="rows">
      ${tech
        .map(
          (t, i) => `<article class="row${i % 2 ? ' row--rev' : ''}" id="${t.id}">
        <figure class="row__media bracket-frame${i % 2 ? ' bracket-frame--right' : ''} reveal">${img(t.img, { alt: t.kicker, sizes: '(min-width: 1024px) 45vw, 100vw' })}</figure>
        <div class="row__text reveal">
          ${eyebrow(t.kicker)}
          <h3 class="row__title">${t.title}</h3>
          ${t.p.map((p) => `<p>${esc(p)}</p>`).join('')}
          ${t.list ? `<ul class="ticks">${t.list.map((li) => `<li>${icon.check}<span>${esc(li)}</span></li>`).join('')}</ul>` : ''}
          ${t.thumbs ? `<div class="row__thumbs">${t.thumbs.map((k) => `<a href="${imgFull(k)}" data-lb="tech" data-lb-cap="${esc(t.kicker)}">${img(k, { alt: t.kicker, sizes: '120px' })}</a>`).join('')}</div>` : ''}
        </div>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>
<section class="section" id="galereia" aria-labelledby="gal-h">
  <div class="container">
    ${sectionHead({ kicker: 'Фотогалерея', title: 'Клініка <em>зсередини</em>', id: 'gal-h', lead: 'Натисніть на фото, щоб переглянути у повному розмірі.' })}
    <div class="masonry">
      ${interior
        .map((k) => `<a class="masonry__item" href="${imgFull(k)}" data-lb="interior" data-lb-cap="Клініка ПрімаДент">${img(k, { alt: 'Інтер’єр клініки ПрімаДент', sizes: '(min-width: 1024px) 30vw, 50vw' })}</a>`)
        .join('')}
    </div>
  </div>
</section>
<section class="section section--dark" id="3d" aria-labelledby="tour-h">
  <div class="container">
    ${sectionHead({ kicker: '3D-тур', title: 'Прогуляйтеся клінікою <em>онлайн</em>', id: 'tour-h', cls: 'shead--light', action: `<a class="link-arrow link-arrow--light" href="${url('3d-tur/')}">Більше панорам ${icon.arrow}</a>` })}
    ${tourFacade()}
  </div>
</section>
${bookingSection({ title: 'Переконайтеся особисто — <em>приходьте</em>' })}`;
  return page({
    title: 'Про клініку ПрімаДент — сімейна стоматологія у Львові',
    description: 'Клініка сімейної стоматології ПрімаДент: установки KaVo, 3D-томограф VATECH, стерилізація MELAG, сучасний інтер’єр. Фотогалерея та 3D-тур клінікою.',
    body,
    extraLd: bc.ld,
  });
}

/* ---------------- Reviews ---------------- */
export function reviewsPage() {
  const bc = breadcrumbs([{ label: 'Головна', href: '' }, { label: 'Відгуки' }]);
  const body = `
${pageHero({
  crumbs: bc.html,
  kicker: `${reviews.length} ${plural(reviews.length, ['відгук', 'відгуки', 'відгуків'])} пацієнтів`,
  title: 'Відгуки <em>пацієнтів</em>',
  lead: 'Справжні історії людей, які лікуються в ПрімаДент — часто всією родиною і вже багато років.',
  actions: `<button class="btn btn--red btn--lg" type="button" data-modal-open="review-modal"><span>Залишити відгук</span>${icon.arrow}</button>${bookBtn('Записатися на прийом', '', 'btn--ghost-light')}`,
})}
<section class="section">
  <div class="container">
    <div class="reviews-grid">${reviews.map(reviewCard).join('')}</div>
  </div>
</section>
<section class="section section--mist">
  <div class="container leave">
    <div>
      ${eyebrow('Ваша думка важлива')}
      <h2 class="shead__title">Лікувалися у нас? <em>Розкажіть</em> про свій досвід</h2>
    </div>
    <button class="btn btn--dark btn--lg" type="button" data-modal-open="review-modal"><span>Написати відгук</span>${icon.arrow}</button>
  </div>
</section>
${bookingSection()}`;
  return page({
    title: 'Відгуки пацієнтів про стоматологію ПрімаДент, Львів',
    description: 'Відгуки пацієнтів клініки сімейної стоматології ПрімаДент у Львові про лікарів, сервіс і лікування. Залиште свій відгук.',
    body,
    extraLd: bc.ld,
  });
}

/* ---------------- Contacts ---------------- */
export function contactsPage() {
  const bc = breadcrumbs([{ label: 'Головна', href: '' }, { label: 'Контакти' }]);
  const body = `
${pageHero({
  crumbs: bc.html,
  kicker: 'Контакти',
  title: 'Чекаємо на&nbsp;вас <em>у&nbsp;Львові</em>',
  lead: `${clinic.addressFull}. Зателефонуйте, напишіть або залиште заявку — ми підберемо лікаря і зручний час.`,
  actions: `${bookBtn()}${callBtn()}`,
})}
<section class="section">
  <div class="container contacts">
    <ul class="contacts__cards">
      <li class="ccard reveal">${icon.phone}<p class="ccard__label">Телефон</p><a class="ccard__value" href="${phoneLink(clinic)}">${clinic.phoneDisplay}</a></li>
      <li class="ccard reveal">${icon.clock}<p class="ccard__label">Графік роботи <em class="status" data-open-badge></em></p><p class="ccard__value">${clinic.hours.map((h) => `<span>${h.days}: ${h.time}</span>`).join('')}</p></li>
      <li class="ccard reveal">${icon.pin}<p class="ccard__label">Адреса</p><a class="ccard__value" href="${clinic.mapRoute}" target="_blank" rel="noopener">${clinic.addressFull}</a><a class="link-arrow" href="${clinic.mapRoute}" target="_blank" rel="noopener">Маршрут ${icon.arrow}</a></li>
      <li class="ccard reveal">${icon.mail}<p class="ccard__label">Email</p><a class="ccard__value" href="mailto:${clinic.email}">${clinic.email}</a>
        <div class="ccard__social"><a href="${clinic.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icon.instagram}</a><a href="${clinic.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icon.facebook}</a></div></li>
    </ul>
    <div class="contacts__map">${mapFacade()}</div>
  </div>
</section>
${bookingSection({ title: 'Запис на прийом' })}
<section class="section" id="vakansii" aria-labelledby="vac-h">
  <div class="container vacancy">
    <div class="vacancy__text">
      ${eyebrow('Вакансії')}
      <h2 class="shead__title" id="vac-h">Хочете працювати <em>в нашій команді?</em></h2>
      <p class="lead-p">Надішліть резюме — ми зв’яжемося з вами, щойно з’явиться відповідна позиція.</p>
      <figure class="vacancy__img">${img('assistants', { alt: 'Асистентки ПрімаДент', sizes: '(min-width: 1024px) 30vw, 100vw' })}</figure>
    </div>
    <form class="form form--card" action="${url('send.php')}" method="post" enctype="multipart/form-data" novalidate data-form="resume">
      <input type="hidden" name="form" value="Резюме (вакансії)">
      <input type="hidden" name="page" value="">
      <div class="hp" aria-hidden="true"><label>Сайт <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
      <div class="form__row form__row--2">
        <div class="field"><label class="field__label" for="cv-name">Ім’я</label><input class="field__input" id="cv-name" name="name" required minlength="2" autocomplete="name"><p class="field__error" aria-live="polite"></p></div>
        <div class="field"><label class="field__label" for="cv-phone">Телефон</label><input class="field__input" id="cv-phone" name="phone" type="tel" required data-phone autocomplete="tel" placeholder="+38 (0__) ___-__-__"><p class="field__error" aria-live="polite"></p></div>
      </div>
      <div class="field"><label class="field__label" for="cv-pos">Позиція, на яку ви претендуєте</label><input class="field__input" id="cv-pos" name="topic" placeholder="Наприклад: асистент стоматолога"></div>
      <div class="field"><label class="field__label" for="cv-comment">Коментар</label><textarea class="field__input" id="cv-comment" name="comment" rows="3"></textarea></div>
      <label class="upload">
        <input type="file" name="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" data-file>
        ${icon.upload}<span data-file-label>Завантажити резюме (PDF, DOC, фото)</span>
      </label>
      <button class="btn btn--dark btn--block btn--lg" type="submit"><span>Надіслати резюме</span>${icon.arrow}</button>
      <div class="form__status" role="status" aria-live="polite"></div>
    </form>
  </div>
</section>`;
  return page({
    title: 'Контакти стоматології ПрімаДент — Львів, вул. Княгині Ольги, 57а',
    description: `Стоматологія ПрімаДент: Львів, вул. Княгині Ольги, 57а. Телефон ${clinic.phoneDisplay}. Графік: ${hoursText(', ')}. Карта, маршрут, запис онлайн, вакансії.`,
    body,
    extraLd: bc.ld,
  });
}

/* ---------------- 3D tour ---------------- */
export function tourPage() {
  const bc = breadcrumbs([{ label: 'Головна', href: '' }, { label: '3D-тур' }]);
  const body = `
${pageHero({
  crumbs: bc.html,
  kicker: 'Віртуальна екскурсія',
  title: '3D-тур <em>клінікою</em>',
  lead: 'Пройдіться рецепцією, сходами та кабінетами ПрімаДент ще до першого візиту.',
  actions: bookBtn(),
})}
<section class="section">
  <div class="container">
    ${tourFacade()}
    <div class="tour-links">
      ${clinic.tourLinks
        .map(
          (t) => `<a class="tour-link reveal" href="${t.href}" target="_blank" rel="noopener">
        ${img(t.image, { alt: t.title, sizes: '(min-width: 1024px) 40vw, 100vw' })}
        <span class="tour-link__text"><b>${t.title}</b><span>Панорама Google ${icon.arrow}</span></span>
      </a>`
        )
        .join('')}
    </div>
  </div>
</section>
<section class="section section--mist">
  <div class="container">
    ${sectionHead({ kicker: 'Панорами 360°', title: 'Кабінети та простори' })}
    <div class="panos">
      ${['pano-7_1', 'pano-16_1', 'pano-19', 'pano-2', 'pano-23', 'pano-14', 'pano-1', 'pano-20']
        .map((k) => `<a class="panos__item" href="${imgFull(k)}" data-lb="pano" data-lb-cap="Панорама клініки">${img(k, { alt: 'Панорама клініки ПрімаДент', sizes: '(min-width: 1024px) 45vw, 100vw' })}</a>`)
        .join('')}
    </div>
  </div>
</section>
${bookingSection({ title: 'Сподобалось? <em>Приходьте</em> на прийом' })}`;
  return page({
    title: '3D-тур клінікою ПрімаДент — стоматологія у Львові',
    description: 'Віртуальна 3D-екскурсія клінікою сімейної стоматології ПрімаДент: рецепція, кабінети, рентген-кабінет та панорами 360°.',
    body,
    extraLd: bc.ld,
  });
}

/* ---------------- Thank you & 404 ---------------- */
export function successPage() {
  const body = `
<section class="state">
  <div class="container state__inner">
    <div class="state__mark">${icon.check}</div>
    <p class="eyebrow">Заявку отримано</p>
    <h1 class="state__title">Дякуємо! Ми <em>скоро зателефонуємо</em></h1>
    <p class="state__lead">Адміністратор зв’яжеться з вами, щоб підтвердити дату й час візиту. Якщо питання термінове — телефонуйте: <a href="${phoneLink(clinic)}">${clinic.phoneDisplay}</a>.</p>
    <div class="state__actions">
      <a class="btn btn--dark btn--lg" href="${url('')}"><span>На головну</span>${icon.arrow}</a>
      <a class="btn btn--outline btn--lg" href="${url('pro-kliniku/')}">Познайомитися з клінікою</a>
    </div>
    <p class="state__meta">${clinic.addressFull} · ${hoursText()}</p>
  </div>
</section>`;
  return page({ title: 'Дякуємо за заявку — ПрімаДент', description: 'Вашу заявку отримано.', body, bodyClass: 'is-state' }).replace(
    '<meta name="theme-color"',
    '<meta name="robots" content="noindex">\n<meta name="theme-color"'
  );
}

export function notFoundPage() {
  const body = `
<section class="state">
  <div class="container state__inner">
    <p class="state__code">404</p>
    <h1 class="state__title">Сторінку <em>не знайдено</em></h1>
    <p class="state__lead">Можливо, її перенесли. Оберіть розділ нижче або зателефонуйте нам: <a href="${phoneLink(clinic)}">${clinic.phoneDisplay}</a>.</p>
    <div class="state__actions">
      <a class="btn btn--dark btn--lg" href="${url('')}"><span>На головну</span>${icon.arrow}</a>
      <a class="btn btn--outline btn--lg" href="${url('poslugi/')}">Послуги</a>
      <a class="btn btn--outline btn--lg" href="${url('tsiny/')}">Ціни</a>
    </div>
  </div>
</section>`;
  // 404 is served from any depth: pin relative URLs to the site root (also works under a GitHub Pages sub-path).
  const base = `<script>(function(){var p=location.pathname,h=location.hostname,r='/';if(/github\\.io$/.test(h)){var s=p.split('/')[1];if(s)r='/'+s+'/';}document.write('<base href="'+r+'">');})();</script>`;
  return page({ title: 'Сторінку не знайдено — ПрімаДент', description: 'Сторінку не знайдено.', body, bodyClass: 'is-state', canonical: '404.html' })
    .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + base)
    .replace('<meta name="theme-color"', '<meta name="robots" content="noindex">\n<meta name="theme-color"');
}

/** Lightweight redirect page for legacy URLs. */
export function redirectPage(target) {
  return `<!DOCTYPE html><html lang="uk"><head><meta charset="utf-8"><title>ПрімаДент</title><meta name="robots" content="noindex"><link rel="canonical" href="https://primadent.com.ua/${target}"><meta http-equiv="refresh" content="0; url=${url(target)}"></head><body><a href="${url(target)}">Перейти</a></body></html>`;
}
