const samples = [
  {
    from: 'Незнакомый номер', time: '14:32', scam: true,
    text: 'Мама, я попал в аварию. Телефон разбит. Срочно переведи 15 000 ₸ на этот номер, потом всё объясню.',
    title: 'Это обман',
    why: 'Вас торопят и просят перевести деньги на новый номер. Не переводите деньги. Позвоните сыну по номеру, который уже есть у вас в контактах.'
  },
  {
    from: 'Семейный чат', time: '17:05', scam: false,
    text: 'Бабушка, мы договорились прийти к тебе в субботу. Будем к четырём. Взять к чаю твой любимый пирог?',
    title: 'Похоже на обычное сообщение',
    why: 'В знакомом чате уточняют ваши планы. Нет ссылок, просьб о деньгах или кодах. Если появится необычная просьба, перезвоните близким.'
  },
  {
    from: 'Незнакомый номер', time: '09:12', scam: true,
    text: 'Ваша карта заблокирована. Для отмены блокировки пришлите в ответ код из СМС. У вас есть 5 минут.',
    title: 'Это обман',
    why: 'Код из СМС может подтвердить чужую операцию. Никому его не сообщайте. Сами позвоните в банк по номеру на карте.'
  }
];

renderTopbar('home');
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
const sim = document.getElementById('simulation');
let task = 0;

function showSample(focus = false) {
  const s = samples[task];
  document.getElementById('counter').textContent = `Сообщение ${task + 1} из ${samples.length}`;
  sim.innerHTML = `
    <div class="sms" tabindex="-1">
      <p class="sender">${esc(s.from)} · ${s.time}</p>
      <blockquote>«${esc(s.text)}»</blockquote>
    </div>
    <div class="choices" role="group" aria-label="Как вы оцените это сообщение?">
      <button type="button" data-scam="true">Это обман</button>
      <button type="button" data-scam="false">Можно доверять</button>
    </div>`;
  if (focus) sim.querySelector('.sms').focus({ preventScroll: true });
}

sim.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.hasAttribute('data-next')) {
    task = (task + 1) % samples.length;
    showSample(true);
    return;
  }
  const s = samples[task];
  const correct = (button.dataset.scam === 'true') === s.scam;
  const last = task === samples.length - 1;
  sim.innerHTML = `
    <div class="answer" role="status" tabindex="-1">
      <h2>${correct ? 'Верно! ' : ''}${esc(s.title)}</h2>
      <p>${esc(s.why)}</p>
    </div>
    <button data-next class="text-action" type="button">${last ? 'Пройти заново' : 'Следующий пример'} ${icon(last ? 'rotate' : 'arrowRight')}</button>`;
  sim.querySelector('.answer').focus({ preventScroll: true });
});
showSample();

const feed = document.getElementById('case-list');
const more = document.getElementById('more');
const dateFormat = new Intl.DateTimeFormat('ru-RU', {day:'numeric', month:'long', year:'numeric'});
let audience = 'all';
const batch = 6;
let limit = batch;
function caseCard(c) {
  return `<article class="case-card" data-id="${esc(c.id)}" tabindex="-1">
    <details name="story">
      <summary>
        <time datetime="${esc(c.date)}">${dateFormat.format(new Date(c.date + 'T12:00:00'))}</time>
        <span class="story-title">${esc(c.title)}</span>
        <span class="category">${esc(c.category)}</span>
        ${icon('down')}
      </summary>
      <div class="story-body">
        <h3>Как это происходит</h3><p>${esc(c.situation)}</p>
        <h3>В чём ловушка</h3><p>${esc(c.trap)}</p>
        <h3 class="advice">Что делать</h3><p>${esc(c.action)}</p>
        <div class="case-actions"><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer" aria-label="Источник — ${esc(c.source)}">Источник ${icon('outside')}</a>
        <button type="button" class="text-action share">Переслать близкому ${icon('send')}</button></div>
      </div>
    </details>
  </article>`;
}
function renderCases(append = false) {
  const cases = CS_CASES.filter(c => audience === 'all' || c.audience === audience)
    .sort((a,b) => b.date.localeCompare(a.date));
  const first = append ? feed.children.length : 0;
  if (!append) feed.replaceChildren();
  feed.insertAdjacentHTML('beforeend', cases.slice(first,limit).map(caseCard).join(''));
  more.hidden = limit >= cases.length;
  more.innerHTML = 'Показать ещё ' + icon('down');
  document.getElementById('case-result').textContent = `Показано ${feed.children.length} из ${cases.length}`;
  if (append) feed.children[first]?.focus({preventScroll:true});
}
document.getElementById('case-filters').addEventListener('click', event => {
  const btn = event.target.closest('button[data-filter]');
  if (!btn || audience === btn.dataset.filter) return;
  audience = btn.dataset.filter;
  for (const el of btn.parentElement.children) el.setAttribute('aria-pressed', String(el === btn));
  limit = batch;
  renderCases();
});
more.onclick = () => { limit += batch; renderCases(true); };
renderCases();

function shareText(c) {
  const t = Locale.t;
  return [t(c.title), t(c.situation), t('Что делать') + ' — ' + t(c.action), t('Источник') + ' — ' + c.url].join('\n\n');
}
window.addEventListener('languagechange', () => {
  for (const area of feed.querySelectorAll('.manual')) {
    const c = CS_CASES.find(entry => entry.id === area.closest('article').dataset.id);
    if (c) area.value = shareText(c);
  }
});
async function copyCase(btn) {
  const card = btn.closest('article');
  const c = CS_CASES.find(entry => entry.id === card.dataset.id);
  if (!c) return;
  const text = shareText(c);
  card.querySelector('.manual')?.remove();
  let copied = false;
  try {
    await navigator.clipboard.writeText(text);
    copied = true;
  } catch {

    const area = document.createElement('textarea');
    area.className = 'manual';
    area.setAttribute('aria-label','Выделенный текст для копирования');
    area.readOnly = true;
    area.value = text;
    card.querySelector('.story-body').append(area);
    area.select();
    try { copied = document.execCommand('copy'); } catch {  }
    if (copied) { area.remove(); btn.focus({preventScroll:true}); }
  }
  Access.notify(copied ? 'Текст скопирован, можно вставить в WhatsApp или Telegram' :
    'Скопируйте выделенный текст вручную. Браузер не разрешил копирование.');
}
feed.addEventListener('click', event => {
  const btn = event.target.closest('.share');
  if (btn) copyCase(btn);
});

const sources = [
  { title: 'АРРФР Казахстана — звонки от имени близких и сотрудников банка', url: 'https://www.gov.kz/org/ardfm/press/news/details/1335462?lang=ru' },
  ...Object.values(CS_DATA.sources)
];
document.getElementById('references').innerHTML = sources.map(s =>
  `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('');

function showView(focus = false) {
  const key = location.hash.slice(1);
  if (key === 'current') return location.replace('map.html?route=older#current');
  const section = ['about','cases'].includes(key) ? key : 'home';
  const testing = key === 'test';
  document.querySelectorAll('[data-view]').forEach(el => { el.hidden = el.id !== section; });
  document.getElementById('test').hidden = !testing;
  document.getElementById('feature-copy').hidden = testing;
  document.title = ({home: 'Безопасность для всей семьи', about: 'О проекте', cases: 'Свежие разборы', test: 'Проверьте себя'})[testing ? 'test' : section] + ' — CyberSense';
  document.querySelectorAll('.nav a').forEach(a => {
    if (a.dataset.page === section) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  });
  if (testing) { task = 0; showSample(); }
  if (focus) document.getElementById(testing ? 'test' : 'main').focus({preventScroll:true});
  if (key === 'paths') document.getElementById('paths').scrollIntoView({block:'start'});
  else window.scrollTo({top:0, behavior:'instant'});
}
window.addEventListener('hashchange', () => showView(true));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && location.hash === '#test' && !e.target.closest('.menu-toggle, .nav, select')) location.hash = 'home';
});
feed.addEventListener('toggle', event => {
  if (!event.target.open) return;
  const y = event.target.getBoundingClientRect().top;
  if (y < document.getElementById('topbar').offsetHeight || y > innerHeight * .45)
    event.target.scrollIntoView({block:'start'});
}, true);
showView();
