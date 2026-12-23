let lastRoute;
try { lastRoute = localStorage.getItem('cs-last-route'); } catch {}
const route = (new URLSearchParams(location.search).get('route') || lastRoute) === 'family' ? 'family' : 'older';
const units = CS_DATA.topics.filter(unit => unit.audience === route);
const nodes = allNodes().filter(n => n.unit.audience === route);
renderTopbar('map');
document.getElementById('routes').innerHTML = [
  ['older','Для взрослых'], ['family','Для детей и родителей']
].map(([id,title]) => `<a href="map.html?route=${id}" ${route === id ? 'aria-current="page"' : ''}>${title}</a>`).join('');

const current = nodes.find(n => n.status === 'current');
function row(n) {
  const number = String(nodes.indexOf(n) + 1).padStart(2,'0');
  const label = `<span class="step-number" aria-hidden="true">${number}</span><span class="step-name">${esc(n.title)}</span>`;
  if (n.status === 'locked') {
    return `<li class="step locked">${label}<span class="step-state">${icon('lock')}<span class="sr">Закрыто</span></span></li>`;
  }
  return `<li><a class="step ${n.status}" ${n.status === 'current' ? 'id="current"' : ''} href="lesson.html?n=${encodeURIComponent(n.id)}" data-id="${esc(n.id)}">${label}
    <span class="step-state">${n.status === 'current' ? 'Начать' : 'Повторить'} ${icon(n.status === 'current' ? 'arrowRight' : 'rotate')}</span></a></li>`;
}

document.getElementById('units').innerHTML = units.map((unit,index) => {
  const list = nodes.filter(n => n.unit === unit);
  const tips = [...new Set(unit.scenarios.map(s => s.tip))];
  const count = list.filter(n => n.status === 'done').length;
  const open = current ? current.unit === unit : index === 0;
  return `<details class="chapter" ${open ? 'open' : ''}>
    <summary><span>${esc(unit.title)}</span><span class="count">${count} / ${list.length}</span>${icon('down')}</summary>
    <ol>${list.map(row).join('')}</ol>
    ${list.some(n=>n.status === 'locked') ? '<p class="unlock">Завершите предыдущий этап, чтобы открыть следующий.</p>' : ''}
    <details class="tips"><summary>Краткая памятка</summary><ul>${tips.map(tip => `<li>${esc(tip)}</li>`).join('')}</ul></details>
  </details>`;
}).join('');

const done = nodes.filter(n=>n.status === 'done').length;
document.getElementById('goal').innerHTML = `
  <p>Пройдено этапов <strong>${done} / ${nodes.length}</strong></p>
  <progress value="${done}" max="${nodes.length}" aria-label="Прогресс курса"></progress>
  <details><summary>Цель на сегодня</summary>
    <p>${Math.min(todayXP(),DAILY_GOAL)} / ${DAILY_GOAL} XP</p>
    <p>${todayXP() >= DAILY_GOAL ? 'Цель дня выполнена' : 'Проходите задания, чтобы получать очки опыта.'}</p>
  </details>`;
document.getElementById('legend').innerHTML = Object.values(CS_DATA.verdicts).map(v =>
  `<dt>${esc(v.label)}</dt><dd>${esc(v.hint)}</dd>`).join('');
document.getElementById('sources').innerHTML = Object.values(CS_DATA.sources).map(s =>
  `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('');
if (location.hash === '#current') requestAnimationFrame(() => {
  document.getElementById('current')?.scrollIntoView({block:'center'});
});
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
