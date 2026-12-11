/* ПрімаДент — site interactions. No dependencies. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const ROOT_URL = root.dataset.root || './';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PHONE = '(098) 57-57-57-4';
  const PHONE_LINK = 'tel:+380985757574';

  /* ---------------- Header ---------------- */
  const header = $('[data-header]');
  const mobileCta = $('[data-mobile-cta]');
  let lastY = window.scrollY;
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 8);
    const menuOpen = header.classList.contains('is-menu-open') || $('#mega')?.classList.contains('is-open');
    header.classList.toggle('is-hidden', !menuOpen && y > 480 && y > lastY + 2);
    if (y < lastY - 2) header.classList.remove('is-hidden');
    if (mobileCta) mobileCta.classList.toggle('is-visible', y > 420);
    lastY = y;
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---------------- Mega menu ---------------- */
  const megaTrigger = $('[data-mega-trigger]');
  const mega = $('#mega');
  if (megaTrigger && mega) {
    let closeTimer;
    const open = () => { clearTimeout(closeTimer); mega.classList.add('is-open'); megaTrigger.setAttribute('aria-expanded', 'true'); header.classList.add('is-solid'); };
    const close = () => { mega.classList.remove('is-open'); megaTrigger.setAttribute('aria-expanded', 'false'); header.classList.remove('is-solid'); };
    const later = () => { clearTimeout(closeTimer); closeTimer = setTimeout(close, 160); };
    const hoverable = window.matchMedia('(hover: hover)').matches;
    if (hoverable) {
      megaTrigger.parentElement.addEventListener('mouseenter', open);
      megaTrigger.parentElement.addEventListener('mouseleave', later);
      mega.addEventListener('mouseenter', open);
      mega.addEventListener('mouseleave', later);
    }
    megaTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); open(); $('a', mega)?.focus(); }
    });
    mega.addEventListener('focusout', (e) => { if (!mega.contains(e.relatedTarget) && e.relatedTarget !== megaTrigger) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mega.classList.contains('is-open')) { close(); megaTrigger.focus(); } });
    mega.addEventListener('click', (e) => { if (e.target.closest('a,button')) close(); });
  }

  /* ---------------- Mobile drawer ---------------- */
  const burger = $('[data-burger]');
  const drawer = $('[data-drawer]');
  const setDrawer = (open) => {
    if (!drawer) return;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    header.classList.toggle('is-menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) {
      drawer.hidden = false;
      requestAnimationFrame(() => drawer.classList.add('is-open'));
      setTimeout(() => $('a,button', drawer)?.focus(), 50);
    } else {
      drawer.classList.remove('is-open');
      setTimeout(() => { if (!drawer.classList.contains('is-open')) drawer.hidden = true; }, 400);
    }
  };
  burger?.addEventListener('click', () => setDrawer(burger.getAttribute('aria-expanded') !== 'true'));
  drawer?.addEventListener('click', (e) => {
    if (e.target === drawer) setDrawer(false);
    if (e.target.closest('a[href]')) setDrawer(false);
  });
  document.addEventListener('keydown', (e) => {
    if (!drawer || drawer.hidden) return;
    if (e.key === 'Escape') { setDrawer(false); burger.focus(); }
    if (e.key === 'Tab') {
      // keep focus inside the burger + drawer panel
      const items = [burger, ...$$('a[href],button', drawer).filter((el) => el.offsetParent !== null)];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  $$('[data-acc]').forEach((btn) => btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.nextElementSibling.hidden = !open;
  }));
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (e) => { if (e.matches) setDrawer(false); });

  /* ---------------- Modals ---------------- */
  let lastTrigger = null;
  const openModal = (dlg, trigger) => {
    if (!dlg) return;
    lastTrigger = trigger || document.activeElement;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('input:not([type=hidden]):not([tabindex="-1"]),textarea', dlg)?.focus(), 60);
  };
  const closeModal = (dlg) => {
    if (!dlg) return;
    if (typeof dlg.close === 'function') dlg.close(); else dlg.removeAttribute('open');
  };
  $$('dialog').forEach((dlg) => {
    dlg.addEventListener('close', () => {
      document.body.style.overflow = '';
      lastTrigger?.focus?.();
    });
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg && dlg.matches('[data-modal]')) closeModal(dlg);
      if (e.target.closest('[data-close]')) closeModal(dlg);
    });
  });

  const bookingModal = $('#booking-modal');
  document.addEventListener('click', (e) => {
    const book = e.target.closest('[data-book]');
    if (book) {
      e.preventDefault();
      const form = $('form', bookingModal);
      if (form) presetForm(form, book.dataset);
      setDrawer(false);
      if (drawer && !drawer.hidden) setTimeout(() => openModal(bookingModal, book), 50);
      else openModal(bookingModal, book);
      return;
    }
    const opener = e.target.closest('[data-modal-open]');
    if (opener) { e.preventDefault(); openModal(document.getElementById(opener.dataset.modalOpen), opener); }
  });

  function presetForm(form, data) {
    const topic = $('[data-topic]', form);
    const doctor = $('[data-doctor]', form);
    if (topic) {
      topic.value = '';
      if (data.service) {
        const opt = $(`option[data-slug="${data.service}"]`, topic);
        if (opt) topic.value = opt.value;
      }
      if (data.topic) {
        const opt = Array.from(topic.options).find((o) => o.value === data.topic);
        if (opt) topic.value = opt.value;
      }
    }
    if (doctor) {
      doctor.value = '';
      if (data.doctor) {
        const opt = $(`option[data-slug="${data.doctor}"]`, doctor);
        if (opt) { doctor.value = opt.value; $('details', form)?.setAttribute('open', ''); }
      }
    }
  }

  /* ---------------- Forms ---------------- */
  const today = new Date();
  const iso = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $$('[data-date]').forEach((el) => { el.min = iso(today); });

  const formatPhone = (value) => {
    let d = value.replace(/\D/g, '');
    if (d.startsWith('38')) d = d.slice(2);          // own "+38" prefix or pasted +380…
    if (d.length > 10 && /^0?380/.test(d)) d = d.replace(/^0?38/, ''); // "+38 (0" + pasted "+380…"
    else if (d.startsWith('80') && d.length === 11) d = d.slice(1);
    if (d && !d.startsWith('0')) d = '0' + d;
    d = d.replace(/^0+/, '0').slice(0, 10);
    if (!d) return '';
    let out = '+38 (' + d.slice(0, 3);
    if (d.length > 3) out += ') ';
    if (d.length > 3) out += d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  };
  $$('[data-phone]').forEach((input) => {
    input.addEventListener('input', () => {
      const atEnd = input.selectionStart === input.value.length;
      input.value = formatPhone(input.value);
      if (atEnd) input.setSelectionRange(input.value.length, input.value.length);
    });
    input.addEventListener('focus', () => { if (!input.value) input.value = '+38 (0'; });
    input.addEventListener('blur', () => { if (input.value.replace(/\D/g, '').length <= 3) input.value = ''; });
  });
  $$('[data-file]').forEach((input) => input.addEventListener('change', () => {
    const label = input.parentElement.querySelector('[data-file-label]');
    if (label && input.files[0]) label.textContent = input.files[0].name;
  }));

  const setError = (input, msg) => {
    const field = input.closest('.field');
    if (!field) return;
    field.classList.toggle('is-invalid', !!msg);
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    const err = $('.field__error', field);
    if (err) { err.textContent = msg || ''; if (msg) input.setAttribute('aria-describedby', err.id || (err.id = input.id + '-err')); }
  };
  const validate = (form) => {
    let firstBad = null;
    $$('input[required], textarea[required]', form).forEach((input) => {
      let msg = '';
      const v = input.value.trim();
      if (input.dataset.phone !== undefined) {
        if (v.replace(/\D/g, '').length < 12) msg = 'Вкажіть номер повністю, напр. +38 (098) 575-75-74';
      } else if (!v) msg = 'Заповніть це поле';
      else if (input.minLength > 0 && v.length < input.minLength) msg = input.tagName === 'TEXTAREA' ? 'Напишіть трохи більше' : 'Занадто коротко';
      setError(input, msg);
      if (msg && !firstBad) firstBad = input;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  };
  $$('form[data-form]').forEach((form) => {
    $$('input, textarea', form).forEach((input) => input.addEventListener('input', () => { if (input.closest('.field')?.classList.contains('is-invalid')) setError(input, ''); }));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = $('.form__status', form);
      status.className = 'form__status';
      status.textContent = '';
      if (!validate(form)) return;
      const page = $('input[name="page"]', form);
      if (page) page.value = location.href;
      form.classList.add('is-sending');
      const kind = form.dataset.form;
      const demo = /github\.io$|^localhost$|^127\.|^$/.test(location.hostname) || location.protocol === 'file:';
      try {
        if (demo) {
          await new Promise((r) => setTimeout(r, 600));
        } else {
          const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
          const json = await res.json().catch(() => ({}));
          if (!res.ok || json.ok === false) throw new Error(json.message || 'HTTP ' + res.status);
        }
        if (window.dataLayer) window.dataLayer.push({ event: 'lead', form: kind });
        if (kind === 'booking') {
          location.href = ROOT_URL + 'success/' + (demo ? '?demo=1' : '');
          return;
        }
        form.reset();
        $$('[data-file-label]', form).forEach((l) => { l.textContent = kind === 'resume' ? 'Завантажити резюме (PDF, DOC, фото)' : 'Додати фото (необов’язково)'; });
        status.classList.add('is-ok');
        status.textContent = kind === 'review' ? 'Дякуємо! Ваш відгук надіслано.' : 'Дякуємо! Резюме надіслано — ми зв’яжемося з вами.';
        if (demo) status.textContent += ' (Демо-режим: дані не надсилались.)';
      } catch (err) {
        status.classList.add('is-error');
        status.innerHTML = `Не вдалося надіслати заявку. Будь ласка, зателефонуйте нам: <a href="${PHONE_LINK}">${PHONE}</a>`;
      } finally {
        form.classList.remove('is-sending');
      }
    });
  });
  if (/[?&]demo=1/.test(location.search)) {
    const lead = $('.state__lead');
    if (lead) lead.insertAdjacentHTML('beforeend', '<br><small>(Демо-режим: на тестовому сервері заявки не надсилаються.)</small>');
  }

  /* ---------------- Open now (Kyiv time) ---------------- */
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Kyiv', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    const mins = parseInt(get('hour'), 10) % 24 * 60 + parseInt(get('minute'), 10);
    const sched = { 1: [480, 1230], 2: [480, 1230], 3: [480, 1230], 4: [480, 1230], 5: [480, 1230], 6: [540, 1080] };
    const s = sched[dow];
    const open = !!s && mins >= s[0] && mins < s[1];
    const closeAt = s ? `${Math.floor(s[1] / 60)}:${String(s[1] % 60).padStart(2, '0')}` : '';
    $$('[data-open-badge]').forEach((el) => {
      el.textContent = open ? `Відчинено до ${closeAt}` : 'Зараз зачинено';
      el.classList.add(open ? 'is-open' : 'is-closed');
    });
    $$('[data-open-status]').forEach((el) => {
      if (open) { el.textContent = `● Відчинено до ${closeAt}`; el.classList.add('is-open'); }
    });
  } catch (_) { /* keep static schedule */ }

  /* ---------------- Rails ---------------- */
  $$('[data-rail]').forEach((rail) => {
    const track = $('[data-rail-track]', rail);
    const prev = $('[data-rail-prev]', rail);
    const next = $('[data-rail-next]', rail);
    const step = () => { const c = track.firstElementChild; return c ? c.getBoundingClientRect().width + 24 : 300; };
    const update = () => {
      prev.disabled = track.scrollLeft <= 4;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    };
    prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: reduceMotion ? 'auto' : 'smooth' }));
    track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------------- Service preview ---------------- */
  const pimgs = $$('[data-pimg]');
  if (pimgs.length) {
    $$('[data-preview]').forEach((link) => {
      const show = () => pimgs.forEach((p) => p.classList.toggle('is-on', p.dataset.pimg === link.dataset.preview));
      link.addEventListener('mouseenter', show);
      link.addEventListener('focus', show);
    });
  }

  /* ---------------- Review expand ---------------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-expand]');
    if (!btn) return;
    const card = btn.closest('.review');
    const open = card.classList.toggle('is-expanded');
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? 'Згорнути' : 'Читати повністю';
  });

  /* ---------------- Price filter ---------------- */
  const priceSearch = $('[data-price-search]');
  if (priceSearch) {
    const groups = $$('[data-group-cat]');
    const chips = $$('[data-price-cat]');
    const empty = $('[data-price-empty]');
    let cat = 'all';
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const apply = () => {
      const q = priceSearch.value.trim().toLowerCase();
      let visible = 0;
      groups.forEach((g) => {
        const inCat = cat === 'all' || g.dataset.groupCat === cat;
        let rows = 0;
        $$('.plist__row', g).forEach((row) => {
          const name = $('.plist__name', row);
          if (!name.dataset.orig) name.dataset.orig = name.textContent;
          const hit = !q || row.dataset.search.includes(q);
          row.classList.toggle('is-hidden', !hit);
          if (hit) rows++;
          if (q && hit) {
            const t = name.dataset.orig; const i = t.toLowerCase().indexOf(q);
            name.innerHTML = esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length));
          } else name.textContent = name.dataset.orig;
        });
        const hasRows = $$('.plist__row', g).length > 0;
        const show = inCat && (hasRows ? rows > 0 : !q);
        g.classList.toggle('is-hidden', !show);
        if (show) visible++;
      });
      empty.hidden = visible > 0;
    };
    priceSearch.addEventListener('input', apply);
    chips.forEach((chip) => chip.addEventListener('click', () => {
      cat = chip.dataset.priceCat;
      chips.forEach((c) => { const on = c === chip; c.classList.toggle('is-on', on); c.setAttribute('aria-selected', String(on)); });
      apply();
      const bar = $('[data-prices-bar]');
      const top = $('[data-price-groups]').getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0) - 80;
      if (window.scrollY > top) window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }));
    const fromHash = location.hash.slice(1);
    if (fromHash) { const c = chips.find((x) => x.dataset.priceCat === fromHash); if (c) c.click(); }
  }

  /* ---------------- Doctor filter ---------------- */
  const docFilter = $('[data-doc-filter]');
  if (docFilter) {
    const cards = $$('[data-doc-grid] .doc');
    docFilter.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      const f = btn.dataset.filter;
      $$('[data-filter]', docFilter).forEach((b) => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
      cards.forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && !c.dataset.group.split(' ').includes(f)));
    });
  }

  /* ---------------- Lightbox ---------------- */
  const lb = $('[data-lightbox]');
  if (lb) {
    const lbImg = $('[data-lb-img]', lb);
    const lbCap = $('[data-lb-cap]', lb);
    let items = [], idx = 0;
    const show = (i) => {
      idx = (i + items.length) % items.length;
      const a = items[idx];
      lbImg.src = a.href;
      lbImg.alt = a.querySelector('img')?.alt || '';
      lbCap.textContent = `${a.dataset.lbCap || ''}${items.length > 1 ? ` · ${idx + 1} / ${items.length}` : ''}`;
      $$('[data-lb-prev],[data-lb-next]', lb).forEach((b) => { b.hidden = items.length < 2; });
    };
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[data-lb]');
      if (!a) return;
      e.preventDefault();
      items = $$(`a[data-lb="${a.dataset.lb}"]`);
      show(items.indexOf(a));
      openModal(lb, a);
    });
    $('[data-lb-prev]', lb).addEventListener('click', () => show(idx - 1));
    $('[data-lb-next]', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.closest('[data-close]')) closeModal(lb); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'ArrowRight') show(idx + 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------------- Embeds (map, 3D tour) ---------------- */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-embed-load]');
    if (!btn) return;
    const box = btn.closest('[data-embed]');
    if (!box || box.classList.contains('is-loaded')) return;
    const iframe = document.createElement('iframe');
    iframe.src = box.dataset.embed;
    iframe.title = box.dataset.embedTitle || '';
    iframe.loading = 'lazy';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    box.appendChild(iframe);
    box.classList.add('is-loaded');
    iframe.focus();
  });

  /* ---------------- Reveal on scroll ---------------- */
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el, i) => {
      if (!el.style.getPropertyValue('--d')) el.style.setProperty('--d', `${(i % 4) * 60}ms`);
      io.observe(el);
    });
  } else reveals.forEach((el) => el.classList.add('is-in'));

  /* ---------------- To top ---------------- */
  $$('[data-to-top]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); }));
})();
