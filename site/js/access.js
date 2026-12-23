const Access = (() => {
  const doc = document.documentElement;
  try { doc.classList.toggle('large', localStorage.getItem('cs-font') === 'large'); } catch {}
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
      <button type="button" class="font-control" aria-label="Увеличить текст на 20 процентов"
        aria-pressed="${doc.classList.contains('large')}" title="Изменить размер текста"><span>А</span><i>/</i><b>А+</b></button>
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
    const large = doc.classList.toggle('large');
    button.setAttribute('aria-pressed', String(large));
    try { localStorage.setItem('cs-font', large ? 'large' : 'normal'); } catch {}
    window.dispatchEvent(new Event('resize'));
  });
  return { controls, notify };
})();
