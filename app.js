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
  ].map(([name, slug, line]) => ({ name, href: 'https://epilyaziya.ru/' + slug + '/', line: lines[line] }));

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

  function chooseCity(dialog, title, content, mode, zone) {
    const heading = mode === 'contact' ? 'Контакты студии' : 'Выберите город';
    title.textContent = heading;
    if (mode === 'prices') {
      const prefix = zone ? 'Вы выбрали «' + zone + '». ' : '';
      content.append(element('p', 'lm-note', prefix + 'Откроется полный прайс города.'));
    }
    const options = element('div', 'lm-options');
    content.append(options);
    for (const city of cities) {
      if (mode !== 'contact') {
        const link = cityLink(city, 'lm-option', mode === 'prices');
        link.addEventListener('click', () => dialog.close());
        options.append(link);
        continue;
      }
      const choice = element('button', 'lm-option', city.name);
      choice.append(icon('M9 5l7 7-7 7'));
      choice.addEventListener('click', () => {
        title.textContent = city.name;
        const { label, tel, max } = city.line;
        const phone = element('a', 'lm-phone', label);
        phone.href = 'tel:' + tel;
        const chats = element('div', 'lm-chats');
        chats.append(externalLink('Telegram', 'https://t.me/' + tel), externalLink('MAX', max));
        const back = element('button', 'lm-back', 'Выбрать другой город');
        back.prepend(icon('M19 12H5m7-7-7 7 7 7'));
        back.addEventListener('click', () => {
          title.textContent = heading;
          content.replaceChildren(options);
          choice.focus();
        });
        content.replaceChildren(phone, chats, back);
        phone.focus();
      });
      options.append(choice);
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

  const sections = document.querySelectorAll('main section[id]');
  function currentSection() {
    if (scrollY < 2) return 'top';
    const mark = innerHeight * 0.25;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
    let nearest = 'top';
    let distance = Infinity;
    for (const section of sections) {
      const { top, bottom, height } = section.getBoundingClientRect();
      if (!height || bottom <= 0 || top >= innerHeight) continue;
      const gap = Math.max(0, top - mark, mark - bottom);
      if (atEnd || gap <= distance) {
        nearest = section.id === 'home' ? 'top' : section.id;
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
