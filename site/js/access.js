const Access = (() => {
  const doc = document.documentElement;
  const key = 'cs-font';
  const step = 20;
  let size = 100;
  function applySize(value) {
    size = value === 'large' ? 120 : Math.max(100, parseInt(value, 10) || 100);
    doc.style.fontSize = size === 100 ? '' : size + '%';
    document.querySelectorAll('.font-size').forEach(el => {
      el.querySelector('[data-size="-1"]').disabled = size === 100;
      el.querySelector('[data-size="0"]').textContent = size + '%';
    });
  }
  function restoreSize() {
    try { applySize(localStorage.getItem(key)); } catch {}
  }
  restoreSize();
  window.addEventListener('pageshow', e => { if (e.persisted) restoreSize(); });
  window.addEventListener('storage', e => {
    if (e.key === key || e.key === null) restoreSize();
  });
  let timer;
  function notify(message) {
    let el = document.getElementById('note');
    if (!el) {
      el = document.createElement('div');
      el.id = 'note';
      el.setAttribute('role','status');
      document.body.append(el);
    }
    clearTimeout(timer);
    el.hidden = false;
    el.textContent = message;
    timer = setTimeout(() => { el.hidden = true; }, 5400);
  }
  function controls() {
    return `<div class="care">
      <div class="font-size" role="group" aria-label="Изменить размер текста">
        <button type="button" class="font-control" data-size="-1" title="Уменьшить текст" aria-label="Уменьшить текст" ${size === 100 ? 'disabled' : ''}>A−</button>
        <button type="button" class="font-control" data-size="0" title="Вернуть стандартный размер" aria-label="Вернуть стандартный размер" aria-live="polite">${size}%</button>
        <button type="button" class="font-control" data-size="1" title="Увеличить текст" aria-label="Увеличить текст">A+</button>
      </div>
      <label class="locale">
        ${icon('globe')}<span data-language aria-hidden="true">RU</span>${icon('down')}
        <select aria-label="Язык сайта" class="language">
          <option lang="ru" value="ru">Русский</option>
          <option lang="kk" value="kk">Қазақша</option>
          <option lang="en" value="en">English</option>
        </select>
      </label>
    </div>`;
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('.font-control');
    if (!button) return;
    const delta = Number(button.dataset.size);
    applySize(delta ? size + delta * step : 100);
    try { localStorage.setItem(key, String(size)); } catch {}
  });
  return { controls, notify };
})();
