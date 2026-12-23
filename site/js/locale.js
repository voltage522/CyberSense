window.Locale = (() => {
  const key = 'cs-language';
  const codes = {ru:'RU', kk:'ҚАЗ', en:'EN'};
  const original = new WeakMap();
  const labels = ['aria-label', 'title', 'alt'];
  const root = document.documentElement;
  let lang = 'ru';
  let dates;
  function saved() {
    try { return localStorage.getItem(key) || 'ru'; } catch { return lang; }
  }
  function translate(s) {
    const en = lang === 'en';
    const pair = window.CS_TEXT[s];
    if (Array.isArray(pair)) return pair[en ? 1 : 0];
    let m;
    if ((m = s.match(/^Сообщение (\d+) из (\d+)$/)))
      return en ? 'Message '+m[1]+' of '+m[2] : m[1]+' / '+m[2]+' хабарлама';
    if ((m = s.match(/^Показано (\d+) из (\d+)$/)))
      return en ? 'Showing '+m[1]+' of '+m[2] : 'Көрсетілгені '+m[1]+' / '+m[2];
    if ((m = s.match(/^(\d+) из (\d+)$/))) return m[1]+(en ? ' of ' : ' / ')+m[2];
    if ((m = s.match(/^Звёзд: (\d+) из (\d+)$/))) return en ? m[1]+' of '+m[2]+' stars' : 'Жұлдыз саны: '+m[1]+' / '+m[2];
    if ((m = s.match(/^Осталось щитов: (\d+)$/))) return (en ? 'Shields left: ' : 'Қалған қалқан саны: ')+m[1];
    if ((m = s.match(/^Шаг (\d+)$/))) return en ? 'Step '+m[1] : m[1]+'-қадам';
    if ((m = s.match(/^(\d+) подряд$/))) return en ? m[1]+' in a row' : 'Қатарынан '+m[1];
    if ((m = s.match(/^(\d+) (?:звезда|звезды|звёзд)$/)))
      return m[1]+(en ? (m[1]==='1' ? ' star' : ' stars') : ' жұлдыз');
    if ((m = s.match(/^(\d+) (?:день|дня|дней)( подряд)?$/)))
      return en ? m[1]+(m[1]==='1' ? ' day' : ' days')+(m[2] ? ' in a row' : '') : (m[2] ? 'Қатарынан ' : '')+m[1]+' күн';
    if ((m = s.match(/^Ошибок по ходу: (\d+)\. (.+)$/)))
      return translate('Ошибок по ходу:')+': '+m[1]+'. '+translate(m[2]);
    if (s.includes(' · ')) return s.split(' · ').map(translate).join(' · ');
    if (s.startsWith('Источник — ')) return translate('Источник')+' — '+translate(s.slice('Источник — '.length));
    if (s.endsWith(' — CyberSense')) return translate(s.slice(0,-' — CyberSense'.length))+' — CyberSense';
    if (s.startsWith('— ') || s.startsWith('. ')) return s.slice(0,2)+translate(s.slice(2));
    if (s.endsWith(' —')) return translate(s.slice(0,-2))+' —';
    if (s.startsWith('«') && s.endsWith('»')) return (en ? '“' : '«')+translate(s.slice(1,-1))+(en ? '”' : '»');
    return s;
  }

  function t(value) {
    if (lang === 'ru' || !value) return value;
    const text = value.trim();
    const translated = translate(text.replace(/\s+/g,' '));
    return value.replace(text, () => translated);
  }

  // Восстанавливаем оригинал даже после нескольких переключений языка.

  function update(node, attr, value, render) {
    if (!value || !value.trim()) return;
    let cache = original.get(node);
    if (!cache) original.set(node, cache = {});
    const last = cache[attr];
    const source = last && last.display === value ? last.source : value;
    const display = render(source);
    cache[attr] = {source, display};
    if (display === value) return;
    if (attr === 'text') node.nodeValue = display;
    else node.setAttribute(attr,display);
  }
  function visit(n) {
    if (n.nodeType === 3) {
      if (n.parentNode?.matches('script,style,option,[data-language]')) return;
      update(n, 'text', n.nodeValue, source => {
        if (n.parentElement.matches('time[datetime]')) return dates.format(new Date(n.parentElement.dateTime+'T12:00:00'));
        return t(source);
      });
      return;
    }
    if (n.nodeType !== 1 || n.matches('script,style,option,svg,[data-language]')) return;
    if (n.matches('meta[name="description"]')) update(n,'content',n.content,t);
    for (const attr of labels) if (n.hasAttribute(attr)) update(n,attr,n.getAttribute(attr),t);
    for (const c of n.childNodes) visit(c);
    const avatar = n.firstElementChild?.classList.contains('m-avatar') ? n.firstElementChild : null;
    if (avatar) {
      const name = avatar.nextElementSibling?.querySelector('strong')?.textContent;
      if (name) {
        const letters = initials(name);
        if (avatar.textContent !== letters) avatar.textContent = letters;
        avatar.setAttribute('aria-hidden','true');
      }
    }
  }
  const observer = new MutationObserver(records => {
    const changes = new Set();
    for (const change of records) {
      if (change.type === 'childList') {
        for (const n of change.addedNodes) if (n.isConnected) changes.add(n);
      } else if (change.target.isConnected) changes.add(change.target);
    }
    for (const node of changes) visit(node);
    observer.takeRecords();
  });
  function sync() {
    visit(root);
    observer.takeRecords();
  }
  function set(next, persist = true) {
    lang = Object.hasOwn(codes,next) ? next : 'ru';
    if (persist) {
      try { localStorage.setItem(key,lang); } catch {}
    }
    dates = new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : lang,{day:'numeric',month:'long',year:'numeric'});
    root.lang = lang;
    document.querySelectorAll('select.language').forEach(el => {el.value = lang;});
    document.querySelectorAll('[data-language]').forEach(el => {el.textContent = codes[lang];});
    sync();
    window.dispatchEvent(new Event('languagechange'));
  }
  document.addEventListener('change', e => {
    if (e.target.matches('select.language')) set(e.target.value);
  });
  window.addEventListener('pageshow', e => { if (e.persisted) set(saved(),false); });
  window.addEventListener('storage', e => { if (e.key === key) set(e.newValue,false); });
  observer.observe(root, {childList:true, subtree:true, characterData:true, attributeFilter:labels});
  set(saved(),false);
  return { set, sync, t };
})();
