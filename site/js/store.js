const DAILY_GOAL = 30;

const Store = (() => {
  const KEY = 'cybersense-family-v1';
  let memory = { xp: 0, days: {}, nodes: {} };
  let memoryOnly = false;

  function load() {
    if (memoryOnly) return memory;
    try {
      const saved = localStorage.getItem(KEY);
      const legacy = saved === null && location.protocol !== 'file:';
      const d = JSON.parse(legacy ? localStorage.getItem('cybersense-v3') : saved);
      if (!d || typeof d !== 'object' || !d.nodes || typeof d.nodes !== 'object' || Array.isArray(d.nodes)) {
        return { xp: 0, days: {}, nodes: {} };
      }
      return {
        xp: Number.isFinite(Number(d.xp)) ? Number(d.xp) : 0,
        days: d.days && typeof d.days === 'object' && !Array.isArray(d.days) ? d.days : {},
        perfectRun: Number(d.perfectRun) || 0,
        perfectBest: Number(d.perfectBest) || 0,
        nodes: d.nodes
      };
    } catch (e) { return memory; }
  }
  function save(d) {
    memory = d;

    try { localStorage.setItem(KEY, JSON.stringify(d)); memoryOnly = false; }
    catch (e) { memoryOnly = true; }
  }

  return {
    data: load,
    node(id) { return load().nodes[id] || null; },

    markWatched(id) {
      const d = load();
      d.nodes['watch/' + id] = { watched: true };
      save(d);
    },

    completeNode(id, stars, accuracy, xp) {
      const d = load();
      const prev = d.nodes[id];
      d.nodes[id] = {
        stars: Math.max(stars, prev ? prev.stars : 0),
        best: Math.max(accuracy, prev ? prev.best : 0)
      };
      // Only completed lessons affect the perfect run. Quizzes and videos are independent.
      if (/\/l\d+$/.test(id)) {
        d.perfectRun = accuracy === 100 ? (d.perfectRun || 0) + 1 : 0;
        d.perfectBest = Math.max(d.perfectBest || 0, d.perfectRun);
      }
      d.xp += xp;
      const today = dayKey(new Date());
      if (xp > 0) d.days[today] = (d.days[today] || 0) + xp;
      save(d);
    },

    reset() { save({ xp: 0, days: {}, nodes: {} }); }
  };
})();

function dayKey(date) {
  const p = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

function streak() {
  const days = Store.data().days;
  const d = new Date();
  if (!days[dayKey(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function todayXP() { return Store.data().days[dayKey(new Date())] || 0; }
function studiedToday() { return todayXP() > 0; }

function unitNodes(unit) {
  const meta = CS_MAP[unit.id];
  const lessons = meta.lessons.map((l, i) => ({
    id: `${unit.id}/l${i + 1}`, unit, kind: 'lesson', title: l.title, steps: l.steps
  }));
  return [
    ...lessons,
    { id: `${unit.id}/quiz`, unit, kind: 'quiz', title: 'Проверка знаний',
      steps: unit.quiz.map(q => ({ type: 'choice', ...q })) },
    { id: `${unit.id}/test`, unit, kind: 'test', title: 'Испытание',
      steps: [
        ...unit.scenarios.map(s => ({ type: 'verdict', s: s.id })),
        ...unit.quiz.map(q => ({ type: 'choice', ...q }))
      ] }
  ];
}

function allNodes() {
  const list = CS_DATA.topics.flatMap(unitNodes);
  const nodes = Store.data().nodes;
  const started = new Set();
  list.forEach(n => {
    if (nodes[n.id]) { n.status = 'done'; n.stars = nodes[n.id].stars; }
    else if (!started.has(n.unit.audience)) {
      n.status = 'current';
      started.add(n.unit.audience);
    } else n.status = 'locked';
  });
  return list;
}
