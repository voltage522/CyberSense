const Awards = (function(){
  const ranks = [
    [0,'Новичок','sprout'], [150,'Наблюдатель','lens'], [400,'Защитник','shield'],
    [800,'Киберстраж','lock'], [1200,'Киберэксперт','bolt'],
    [1800,'Мастер безопасности','gem'], [2500,'Легенда CyberSense','crown']
  ];
  const paths = {
    sprout:'M16 27V15Q4 16 4 6Q16 5 16 15ZM16 20Q16 8 28 9Q28 20 16 20M9 27H23',
    lens:'M23 14A9 9 0 1 1 5 14A9 9 0 1 1 23 14M21 21L28 28M10 14Q10 10 14 10',
    shield:'M16 3L27 7V15Q27 24 16 29Q5 24 5 15V7ZM10 15L14 19L22 11',
    lock:'M7 13H25V27H7ZM10 13V9A6 6 0 0 1 22 9V13M16 19V22',
    bolt:'M18 3L6 18H15L13 29L26 13H17Z',
    gem:'M3 12L10 5H22L29 12L16 28ZM3 12H29M10 12L16 5L22 12L16 28Z',
    crown:'M6 22L3 8L11 14L16 5L21 14L29 8L26 22ZM7 27H25',
    flag:'M7 28V5M7 6C14 1 19 11 26 6V19C19 24 14 14 7 19',
    star:'M16 3L20 11L29 12L22 19L24 28L16 23L8 28L10 19L3 12L12 11Z',
    hook:'M19 10V20A7 7 0 0 1 5 20V16L10 20M22 7A3 3 0 1 1 16 7A3 3 0 1 1 22 7M24 13L28 9M24 18H29',
    eye:'M2 16Q16 -3 30 16Q16 35 2 16ZM21 16A5 5 0 1 1 11 16A5 5 0 1 1 21 16',
    home:'M3 14L16 3L29 14M6 12V27H26V12M16 23L11 18Q10 13 16 16Q22 13 21 18Z',
    film:'M4 6H28V26H4ZM8 6V26M24 6V26M4 12H8M24 12H28M4 20H8M24 20H28M14 12L20 16L14 20Z',
    book:'M16 9Q10 5 3 7V25Q10 23 16 27Q22 23 29 25V7Q22 5 16 9V27M7 12L12 13M20 13L25 12',
    week:'M5 8H27V27H5ZM10 5V11M22 5V11M5 14H27M13 18H19L15 24',
    medal:'M6 3L12 13M26 3L20 13M13 3L17 11M19 3L16 9M24 20A8 8 0 1 1 8 20A8 8 0 1 1 24 20M12 20L15 23L20 17',
    cup:'M9 5H23V12Q23 21 16 21Q9 21 9 12ZM9 8H3Q3 16 10 16M23 8H29Q29 16 22 16M16 21V27M10 27H22'
  };
  function emblem(key){
    return `<svg class="award-icon" aria-hidden="true" viewBox="0 0 64 64">
      <circle cx="32" cy="32" r="31" fill="currentColor"/>
      <circle cx="32" cy="32" r="26" stroke="var(--rim)" fill="none"/>
      <path transform="translate(16 16)" d="${paths[key]}" fill="none" stroke="var(--glyph)" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  // Calendar days are local date keys. UTC day numbers avoid daylight saving transitions.
  function longest(days){
    let last, run=0, best=0;
    for(const key of Object.keys(days).sort()){
      if(!(days[key]>0))continue;
      const day=Date.parse(key)/86400000;
      run=day===last+1?run+1:1;
      best=Math.max(best,run);
      last=day;
    }
    return best;
  }
  function snapshot(){
    const d=Store.data(), records=d.nodes;
    const rank=ranks.findLastIndex(([xp])=>d.xp>=xp);
    const badges=[];
    function add(key,name,hint,value,goal){
      badges.push({key,name,hint,value:Math.min(value,goal),goal,earned:value>=goal});
    }
    if(window.CS_MAP){
      const all=CS_DATA.topics.flatMap(unitNodes);
      const done=list=>list.filter(n=>records[n.id]);
      const lessons=done(all.filter(n=>n.kind==='lesson'));
      const phishing=all.filter(n=>n.unit.id==='phishing');
      const family=all.filter(n=>n.unit.audience==='family');
      const correct=done(all).reduce((sum,n)=>sum+Math.round(n.steps.length*records[n.id].best/100),0);
      add('flag','Первый шаг','Пройдите первый урок.',lessons.length,1);
      add('star','Безупречно','Пройдите урок без ошибок.',lessons.filter(n=>records[n.id].best===100).length,1);
      add('hook','Охотник на фишинг','Завершите все этапы темы о фишинге.',done(phishing).length,phishing.length);
      add('eye','Зоркий глаз','Дайте 50 верных ответов с первой попытки. Учитывается лучший результат каждого этапа курса.',correct,50);
      add('home','Семейный защитник','Завершите курс для детей и родителей.',done(family).length,family.length);
      add('medal','Непобедимый','Пройдите пять уроков подряд без ошибок.',d.perfectBest||0,5);
      add('cup','Киберлегенда','Завершите оба курса.',done(all).length,all.length);
    }
    if(typeof CS_VIDEOS!=='undefined'){
      const watched=CS_VIDEOS.flatMap(v=>[v.ru,v.kk]).filter(c=>records['watch/'+c.id]).length;
      add('film','Киноман','Посмотрите 10 разных видео.',watched,10);
      add('book','Эрудит','Завершите все мини-тесты видеотеки.',CS_VIDEOS.filter(v=>records['video/'+v.id]).length,CS_VIDEOS.length);
    }
    add('week','На страже','Получайте XP семь дней подряд.',longest(d.days),7);
    return {rank:Math.max(rank,0),badges,xp:d.xp};
  }
  function update(save){
    const before=snapshot();
    save();
    const after=snapshot();
    const unlocked=after.badges.filter(b=>b.earned&&!before.badges.some(old=>old.key===b.key&&old.earned));
    const items=unlocked.map(b=>['Новый бейдж',b.name,b.key]);
    if(after.rank>before.rank)items.unshift(['Новый ранг',...ranks[after.rank].slice(1)]);
    if(!items.length)return '';
    return `<div class="awards-new" role="status">${items.map(([label,name,key])=>`<div>${emblem(key)}<span><small>${label}</small><strong>${name}</strong></span></div>`).join('')}</div>`;
  }
  function render(target){
    const {rank,badges,xp}=snapshot();
    const [base,name,key]=ranks[rank], next=ranks[rank+1];
    const earned=badges.filter(b=>b.earned).length;
    target.innerHTML=`
      <section class="rank-band">
        ${emblem(key)}
        <div class="rank-body">
          <span>Ваш ранг</span><h2>${name}</h2>
          <progress aria-label="Ваш ранг" value="${next?xp-base:1}" max="${next?next[0]-base:1}"></progress>
          <div class="rank-meta"><b>${xp} XP</b>${next?`<span><span>Следующий ранг</span> · <strong>${next[1]}</strong> · ${next[0]} XP</span>`:'<span>Высший ранг</span>'}</div>
        </div>
      </section>
      <details class="rank-list"><summary>Все ранги</summary><ol>${ranks.map(([limit,title,symbol],i)=>`<li ${i===rank?'aria-current="step"':''}>${emblem(symbol)}<span>${title}</span><b>${limit} XP</b></li>`).join('')}</ol></details>
      <div class="award-title"><h2 class="journal-title">Бейджи</h2><span>${earned} / ${badges.length}</span></div>
      <ul class="badges">${badges.map(b=>`<li class="${b.earned?'earned':'pending'}">
        ${emblem(b.key)}
        <div><h3>${b.name}</h3><p>${b.hint}</p>
        <small>${b.earned?'✓ <span>Получено</span>':`<span>Закрыто</span> · ${b.value}/${b.goal}`}</small></div>
      </li>`).join('')}</ul>`;
  }
  return {snapshot,update,render};
})();
