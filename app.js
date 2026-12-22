(() => {
  'use strict';

  // Группы филиалов и контакты с главной epilyaziya.ru.
  const lines = {
    41: {
      tel: '+79303551041',
      label: '8 (930) 355-10-41',
      max: 'https://max.ru/u/f9LHodD0cOJON7ppXsXSVp40ZTUQDKGOO0VcrDKkWzNtGV-2z5ZngFsWRuc'
    },
    42: {
      tel: '+79303551042',
      label: '8 (930) 355-10-42',
      max: 'https://max.ru/u/f9LHodD0cOLs_RHe2T8rnXSm0ZqoMOCjanVfkLie5LcK-jjx5cnAGRlu8xc'
    }
  };
  const cities = [
    ['Архангельск', 'arhangelsk', 42],
    ['Владимир', 'vladimir', 42],
    ['Вологда', 'vologda', 42],
    ['Иваново', 'ivanovo', 41],
    ['Кострома', 'kostroma', 41],
    ['Петрозаводск', 'petrozavodsk', 41],
    ['Рыбинск', 'rybinsk', 41],
    ['Череповец', 'cherepovets', 42],
    ['Ярославль', 'yaroslavl', 42]
  ].map(([name, slug, line]) => ({ name, slug, href: 'https://epilyaziya.ru/' + slug + '/', line: lines[line] }));

  // Разовая цена из #price. Во Владимире берём колонку «1 сеанс» без абонемента.
  const rates = new Map([
    ['Лицо', { title: 'Лицо полностью', regular: 3310, vladimir: 3650 }],
    ['Подмышки', { regular: 1330, vladimir: 1450 }],
    ['Бикини', { title: 'Бикини классическое', regular: 1840, vladimir: 2000 }],
    ['Ноги', { title: 'Ноги полностью', regular: 5690, vladimir: 6250 }],
    ['Руки', { title: 'Руки полностью', regular: 3310, vladimir: 3650 }],
    ['Всё тело', { regular: 11380, vladimir: 12550 }],
    ['Подмышки + бикини', { regular: 3970, vladimir: 4350 }],
    ['Подмышки + бикини + голени', { regular: 6880, vladimir: 7550 }],
    ['Подмышки + бикини + голени + бёдра', { regular: 9550, vladimir: 10500 }]
  ]);
  const rubles = amount => amount.toLocaleString('ru-RU', { useGrouping: true }) + '\u00a0₽';

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (tag === 'button') node.type = 'button';
    if (text) node.textContent = text;
    return node;
  }

  function icon(path) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    const shape = document.createElementNS(ns, 'path');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    shape.setAttribute('d', path);
    shape.setAttribute('fill', 'none');
    shape.setAttribute('stroke', 'currentColor');
    shape.setAttribute('stroke-width', '1.7');
    shape.setAttribute('stroke-linecap', 'round');
    shape.setAttribute('stroke-linejoin', 'round');
    svg.append(shape);
    return svg;
  }

  function cityLink(city, className, prices = false) {
    const link = element('a', className);
    link.href = city.href + (prices ? '#price' : '');
    link.append(element('span', '', city.name), icon('M5 19 19 5 M6 5h13v13'));
    return link;
  }

  const list = document.querySelector('[data-cities]');
  if (list) {
    const links = cities.map(city => cityLink(city, 'city'));
    list.replaceChildren(...links);
    const search = document.querySelector('[data-search]');
    const clear = document.querySelector('[data-clear]');
    const empty = document.querySelector('[data-empty]');
    function filter() {
      const value = search.value.trim().toLowerCase();
      links.forEach(link => {
        link.hidden = !link.textContent.toLowerCase().includes(value);
      });
      if (clear) clear.hidden = !search.value;
      if (empty) empty.hidden = links.some(link => !link.hidden);
    }
    if (search) {
      function updateSearch() {
        filter();
        const state = { ...history.state };
        if (search.value) state.lmCitySearch = search.value;
        else delete state.lmCitySearch;
        history.replaceState(state, '');
      }
      function restoreSearch() {
        search.value = history.state?.lmCitySearch ?? '';
        filter();
      }
      search.addEventListener('input', updateSearch);
      window.addEventListener('pageshow', restoreSearch);
      window.addEventListener('popstate', restoreSearch);
      clear?.addEventListener('click', event => {
        event.preventDefault();
        search.value = '';
        updateSearch();
        search.focus();
      });
      restoreSearch();
    }
  }

  const toggle = document.querySelector('[data-toggle]');
  const nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  if (toggle && nav) {
    setMenu(false);
    toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    document.addEventListener('click', event => {
      if (!nav.classList.contains('is-open') || toggle.contains(event.target)) return;
      if (!nav.contains(event.target) || event.target.closest('a,button')) setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  function externalLink(label, href) {
    const link = element('a', 'lm-option', label);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(icon('M5 19 19 5 M6 5h13v13'));
    return link;
  }

  function priceRow(city, link, rate, contact) {
    const row = element('div', 'lm-price-row');
    if (rate) {
      const single = city.slug === 'vladimir' ? rate.vladimir : rate.regular;
      const first = rubles(single / 2);
      const regular = rubles(single);
      link.append(element('span', 'lm-first', first), element('span', 'lm-regular', regular));
      link.setAttribute('aria-label', city.name + '. Первый сеанс ' + first + ', обычный ' + regular + '. Открыть прайс');
    }
    contact.setAttribute('aria-label', city.name + ' — связаться со студией');
    contact.append(icon('M21 11a9 9 0 0 1-9 9H3l1.6-4A9 9 0 1 1 21 11ZM8 10h8m-8 4h5'));
    row.append(link, contact);
    return row;
  }

  function chooseCity(dialog, title, content, mode, zone) {
    const prices = mode === 'prices';
    const rate = prices && rates.get(zone);
    const heading = rate ? rate.title || zone : mode === 'contact' ? 'Контакты студии' : 'Выберите город';
    title.textContent = heading;
    const note = element('p', 'lm-note', 'Если первая процедура не понравится, платить не нужно. Объяснять причину не придётся.');
    const picker = element('div');
    content.append(note, picker);
    const options = element('div', prices ? 'lm-prices' : 'lm-options');
    if (prices) {
      picker.append(element('p', 'lm-note', rate
        ? 'Расчёт для первого сеанса — 50% от разовой цены без абонемента.'
        : 'Откроется полный прайс города.'));
      const head = element('div', 'lm-price-head');
      head.append(element('span', '', 'Прайс города'));
      if (rate) {
        options.classList.add('lm-rates');
        head.append(element('span', 'lm-first', 'Первый'), element('span', 'lm-regular', 'Обычный'));
      }
      head.append(element('span', '', 'Связь'));
      options.append(head);
    }
    picker.append(options);

    function showContact(city, choice) {
      const offset = content.scrollTop;
      title.textContent = city.name;
      const { label, tel, max } = city.line;
      const local = city.slug === 'vladimir';
      const phone = element('a', 'lm-phone', local ? '+7 (900) 480-00-68' : label);
      phone.href = 'tel:' + (local ? '+79004800068' : tel);
      const chats = element('div', 'lm-chats');
      chats.append(externalLink('Telegram', 'https://t.me/' + tel), externalLink('MAX', max));
      const back = element('button', 'lm-back', prices ? 'Вернуться к ценам' : 'Выбрать другой город');
      back.prepend(icon('M19 12H5m7-7-7 7 7 7'));
      back.addEventListener('click', () => {
        title.textContent = heading;
        content.replaceChildren(note, picker);
        content.scrollTop = offset;
        choice.focus();
      });
      content.replaceChildren(note);
      if (local) content.append(element('p', 'lm-label', 'Запись в студию'));
      content.append(phone);
      if (local) content.append(element('p', 'lm-label', 'Написать в сеть LaserMax'));
      content.append(chats, back);
      content.scrollTop = 0;
      phone.focus();
    }

    for (const city of cities) {
      if (mode === 'contact') {
        const choice = element('button', 'lm-option', city.name);
        choice.append(icon('M9 5l7 7-7 7'));
        choice.addEventListener('click', () => showContact(city, choice));
        options.append(choice);
        continue;
      }
      const link = cityLink(city, 'lm-option', prices);
      link.addEventListener('click', () => dialog.close());
      if (prices) {
        const contact = element('button', 'lm-contact');
        contact.addEventListener('click', () => showContact(city, contact));
        options.append(priceRow(city, link, rate, contact));
      } else {
        options.append(link);
      }
    }
  }

  function studioVideo(title, content) {
    title.textContent = 'О сети студий LaserMax';
    const frame = element('iframe', 'lm-player');
    frame.title = title.textContent;
    frame.src = 'https://vk.ru/video_ext.php?oid=-232685245&id=456239030&hd=3';
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock';
    frame.allowFullscreen = true;
    content.append(frame, externalLink('Открыть в VK Видео', 'https://vkvideo.ru/video-232685245_456239030'));
  }

  function openDialog(trigger) {
    const returnTo = nav?.contains(trigger) && nav.classList.contains('is-open') ? toggle : trigger;
    const dialog = element('dialog', 'lm-dialog');
    const panel = element('div', 'lm-panel');
    const title = element('h2', 'lm-title');
    title.id = 'lm-dialog-title';
    dialog.setAttribute('aria-labelledby', title.id);
    const close = element('button', 'lm-close');
    close.setAttribute('aria-label', 'Закрыть');
    close.append(icon('M6 6l12 12M18 6 6 18'));
    const content = element('div', 'lm-content');
    panel.append(title, close, content);
    dialog.append(panel);
    if (trigger.hasAttribute('data-video')) {
      dialog.classList.add('lm-video');
      studioVideo(title, content);
    } else {
      chooseCity(dialog, title, content, trigger.dataset.open, trigger.dataset.zone?.trim());
    }
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      dialog.remove(); // Также выгружает плеер и останавливает звук.
      returnTo?.focus({ preventScroll: true });
    });
    document.body.append(dialog);
    dialog.showModal();
  }

  document.querySelectorAll('[data-open="prices"],[data-open="cities"],[data-open="contact"],[data-video]').forEach(trigger => {
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', event => {
      event.preventDefault();
      openDialog(trigger);
    });
  });

  const sections = document.querySelectorAll('main section[id], footer[id]');
  function currentSection() {
    if (scrollY < 2) return 'top';
    const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const mark = (innerHeight + inset) / 2;
    const anchor = location.hash.slice(1);
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let nearest = 'top';
    let distance = Infinity;
    for (const section of sections) {
      const { top, bottom, height } = section.getBoundingClientRect();
      if (!height || bottom <= 0 || top >= innerHeight) continue;
      // Сохраняем короткий раздел у якоря, пока его верх остаётся под шапкой.
      const id = section.id === 'home' ? 'top' : section.id;
      if (!atEnd && section.id === anchor && Math.abs(top - inset) < 2) return id;
      const gap = Math.max(0, top - mark, mark - bottom);
      if (atEnd || gap <= distance) {
        nearest = id;
        distance = gap;
      }
    }
    return nearest;
  }
  for (const link of document.querySelectorAll('a[data-version][href]')) {
    const href = link.getAttribute('href').split('#')[0];
    const sync = () => { link.href = href + '#' + encodeURIComponent(currentSection()); };
    for (const event of ['focus', 'pointerdown', 'contextmenu', 'click']) link.addEventListener(event, sync);
  }
})();

(() => {
  const items = [...document.querySelectorAll('#questions details')];
  const other = document.querySelector('a[data-version]:not([aria-current])');
  if (!items.length || !other) return;

  const key = 'lasermax.faq:' + new URL('.', location.href).pathname;
  try {
    const saved = sessionStorage.getItem(key);
    sessionStorage.removeItem(key);
    if (saved && location.hash === '#questions') {
      const { path, open } = JSON.parse(saved);
      if (path === location.pathname && Array.isArray(open) && open.length === items.length) {
        items.forEach((item, i) => { item.open = open[i] === true; });
      }
    }
  } catch { /* Без доступа к хранилищу остаётся исходная разметка. */ }

  other.addEventListener('click', event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        other.origin !== location.origin || other.hash !== '#questions') return;
    try {
      sessionStorage.setItem(key, JSON.stringify({ path: other.pathname, open: items.map(item => item.open) }));
    } catch { /* Переход работает и при запрете записи. */ }
  });
})();
