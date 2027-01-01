function esc(text) {
  const div = document.createElement('div');
  div.textContent = text == null ? '' : String(text);
  return div.innerHTML.replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function plural(n, forms) {
  const rule = new Intl.PluralRules('ru-RU').select(n);
  return rule === 'one' ? forms[0] : rule === 'few' ? forms[1] : forms[2];
}

const ICONS = {
  chart: '<path d="M4 20V12M12 20V4M20 20V8" stroke-width="2"/>',
  menu: '<path d="M3 5.5h18M3 12h18M3 18.5h18"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  outside: '<path d="M7 17 18 6M7 6h11v11"/>',
  send: '<path d="m3 11 18-8-7.8 18-2.7-7.5L3 11Zm7.5 2.5L21 3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>',
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2.5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  alert: '<path d="M12 4 2.8 19.5h18.4L12 4Z"/><path d="M12 10v4.5M12 17.3v.2"/>',
  shield: '<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6l-7-3Z"/>',
  shieldCheck: '<path d="M12 3 5 6v5.5c0 4.4 3 8 7 9.5 4-1.5 7-5.1 7-9.5V6l-7-3Z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.8M12 17.2v.2"/>',
  arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  rotate: '<path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z"/>',
  bookmark: '<path d="M6.5 3.5h11v17L12 16.5l-5.5 4v-17Z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  flame: '<path d="M12 21c-3.9 0-6.5-2.6-6.5-6.2 0-3.4 2.4-5.4 3.6-8.3.4 1.9 1.4 3 2.6 3.6-.2-2.9 1-5.6 3.3-7.1-.3 3 1.2 4.8 2.4 6.6.9 1.4 1.1 2.4 1.1 3.9C18.5 18.4 15.9 21 12 21Z"/>',
  bolt: '<path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12l1-8Z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="0.8"/>'
};

function starIcon(filled) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${ICONS.star}</svg>`;
}

function renderTopbar(active) {
  const header = document.getElementById('topbar');
  const home = active === 'home' ? '' : 'index.html';
  const links = [
    ['home', 'Главная', home + '#home'],
    ['map', 'Уроки', 'map.html'],
    ['cases', 'Разборы', home + '#cases'],
    ['videos', 'Видеотека', 'videos.html'],
    ['about', 'О проекте', home + '#about']
  ];
  header.innerHTML = `
    <a class="skip" href="#main">К содержанию</a>
    <div class="wrap topbar-inner">
      <a class="brand" href="${home}#home" aria-label="CyberSense — на главную"><img src="img/logo.svg" alt="" width="36" height="36"><span>CyberSense</span></a>
      <button class="menu-toggle" type="button" aria-label="Меню" aria-controls="navigation" aria-expanded="false">${icon('menu')}</button>
      <nav id="navigation" class="nav" aria-label="Главное меню">
        ${links.map(([id, title, url]) => `<a data-page="${id}" href="${url}" ${active === id ? 'aria-current="page"' : ''}>${title}</a>`).join('')}
        <a class="profile-mobile" data-page="progress" href="progress.html" ${active === 'progress' ? 'aria-current="page"' : ''}>Мой прогресс</a>
      </nav>
      <a class="profile-link" href="progress.html" ${active === 'progress' ? 'aria-current="page"' : ''}>${icon('chart')} Мой прогресс</a>
      ${Access.controls()}
    </div>`;
  header.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    const main = document.getElementById('main');
    main.focus();
    main.scrollIntoView({block:'start'});
  });
  const menu = header.querySelector('.menu-toggle');
  const setMenu = open => {
    header.classList.toggle('expanded', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.innerHTML = icon(open ? 'x' : 'menu');
  };
  menu.onclick = () => setMenu(!header.classList.contains('expanded'));
  header.onfocusout = (event) => {
    if (!header.contains(event.relatedTarget) && event.relatedTarget) setMenu(false);
  };
}
document.addEventListener('click', e => {
  const menu = document.querySelector('.expanded .menu-toggle');
  if (menu && !menu.contains(e.target) && !e.composedPath().includes(menu)) menu.click();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const menu = document.querySelector('.expanded .menu-toggle');
  if (menu) { menu.click(); menu.focus(); }
});
function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

const VERDICT_ICON = { safe: 'shieldCheck', suspicious: 'help', scam: 'alert' };

function withLink(text, link) {
  const safe = esc(text);
  return link ? safe.replace(esc(link), `<span class="m-link">${esc(link)}</span>`) : safe;
}
function initials(name) {
  return name.trim().split(/\s+/).map(word => word.match(/[\p{L}\d]/u)?.[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
}

const Scenes = {
  sms(s) {
    return `
      <div class="m-phone">
        <div class="m-phone-head">
          <span class="m-avatar">${esc(initials(s.sender))}</span>
          <div><strong>${esc(s.sender)}</strong><small>SMS · сегодня</small></div>
        </div>
        <div class="m-chat">
          <p class="m-bubble">${withLink(s.text, s.link)}</p>
        </div>
      </div>`;
  },

  email(s) {
    return `
      <div class="m-window m-mail">
        <div class="m-mail-head">
          <p class="m-mail-subject">${esc(s.subject)}</p>
          <div class="m-mail-from">
            <span class="m-avatar">${esc(initials(s.sender))}</span>
            <div><strong>${esc(s.sender)}</strong> <span class="m-muted">&lt;${esc(s.address)}&gt;</span><br>
              <span class="m-muted">кому: мне</span></div>
          </div>
        </div>
        <div class="m-mail-body">
          ${s.body.map(p => `<p>${esc(p)}</p>`).join('')}
          ${s.button ? `<span class="m-fake-btn">${esc(s.button)}</span>
            <p class="m-hover">${icon('link')} Ссылка ведёт на: ${esc(s.link)}</p>` : ''}
        </div>
      </div>`;
  },

  browser(s) {
    const p = s.page;
    let content = '';
    if (p.product) {
      content = `
        <div class="m-product">
          <img src="${esc(p.product.image)}" alt="Чёрные беспроводные наушники" width="540" height="360">
          <div>
            <p class="m-product-name">${esc(p.product.name)}</p>
            <p><span class="m-price">${esc(p.product.price)}</span> <s class="m-muted">${esc(p.product.old)}</s> <span class="m-badge">${esc(p.product.discount)}</span></p>
            <ul class="m-facts">${p.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
          </div>
        </div>`;
    } else {
      content = `
        <div class="m-site">
          <p class="m-site-title">${esc(p.heading)}</p>
          <p class="m-muted">${esc(p.text)}</p>
          ${(p.fields || []).map(f => `<label class="m-field"><span>${esc(f)}</span><input type="text" disabled aria-label="${esc(f)} (учебный пример, ввод отключён)"></label>`).join('')}
          ${p.button ? `<span class="m-fake-btn">${esc(p.button)}</span>` : ''}
        </div>`;
    }
    return `
      <div class="m-window">
        ${urlBar(s.url, s.secure, s.bookmark)}
        ${content}
      </div>`;
  },

  search(s) {
    return `
      <div class="m-window">
        <div class="m-search-bar">${icon('search')} ${esc(s.query)}</div>
        <div class="m-results">
          ${s.results.map(r => `
            <div class="m-result">
              <p class="m-result-url">${r.ad ? '<span class="m-ad">Реклама</span>' : ''}${esc(r.url)}</p>
              <p class="m-result-title">${esc(r.title)}</p>
              <p class="m-muted">${esc(r.text)}</p>
            </div>`).join('')}
        </div>
      </div>`;
  },

  chat(s) {
    return `
      <div class="m-phone">
        <div class="m-phone-head">
          <span class="m-avatar">${esc(initials(s.contact))}</span>
          <div><strong>${esc(s.contact)}</strong><small>${esc(s.app)} · ${esc(s.note)}</small></div>
        </div>
        <div class="m-chat">
          ${s.messages.map(m => `<p class="m-bubble">${s.group ? `<b class="m-author">${esc(s.group)}</b>` : ''}${withLink(m, m.match(/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:example|com|kz|org|net)(?:\/[^\s]*)?/i)?.[0])}</p>`).join('')}
        </div>
      </div>`;
  },

  listing(s) {
    return `
      <div class="m-window m-listing">
        <div class="m-seller">
          <span class="m-avatar">${esc(initials(s.seller))}</span>
          <div><strong>${esc(s.seller)}</strong><small>${esc(s.sellerNote)}</small></div>
        </div>
        <p class="m-product-name">${esc(s.product)}</p>
        <p><span class="m-price">${esc(s.price)}</span>${s.priceNote ? ` <span class="m-muted">${esc(s.priceNote)}</span>` : ''}</p>
        <ul class="m-facts">${s.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
      </div>`;
  },

  popup(s) {
    return `
      <div class="m-window">
        ${urlBar(s.url, true)}
        <div class="m-popup-stage">
          <div class="m-popup" role="presentation">
            <p class="m-popup-title">${icon('alert')} ${esc(s.popup.title)}</p>
            <p>${esc(s.popup.text)}</p>
            <span class="m-fake-btn danger">${esc(s.popup.button)}</span>
          </div>
        </div>
      </div>`;
  }
};

function urlBar(url, secure, bookmark) {
  return `
    <div class="m-urlbar">
      <span class="${secure ? 'm-secure' : 'm-insecure'}">${secure ? icon('lock') : icon('alert')}${secure ? '' : ' Не защищено'}</span>
      <span class="m-url">${esc(url)}</span>
      ${bookmark ? `<span class="m-bookmark" title="Открыто из закладок">${icon('bookmark')}</span>` : ''}
    </div>`;
}

function renderScene(s) {
  return `
    <figure class="scene">
      <figcaption class="scene-label">${icon('shield')} Учебный пример · данные не отправляются</figcaption>
      ${Scenes[s.kind](s)}
    </figure>`;
}
