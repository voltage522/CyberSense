(function(){
  renderTopbar('videos');
  const $ = id => document.getElementById(id);
  const grid = $('videos'), modal = $('screen'), panel = $('panel');
  const filters = $('video-filters');
  let audio = document.documentElement.lang === 'kk' ? 'kk' : 'ru';
  let active, clip, player, api;
  const language = {ru:'Русский',kk:'Қазақша'};
  const audiences = {older:'Для взрослых',family:'Для детей и родителей'};
  const topics = {money:'Деньги и мошенничество',games:'Игры и приложения',devices:'Защита устройств',chats:'Общение в сети'};
  function options(id, values) {
    const previous = $(id).value;
    $(id).replaceChildren(...Object.entries(values).map(([key,label])=>new Option(Locale.t(label),key)));
    $(id).value = previous || 'all';
  }
  function localize(){
    options('topic',{all:'Все темы',...topics});
    options('audience',{all:'Для всех',...audiences});
    options('seen',{all:'Все видео',new:'Ещё не просмотрены',done:'Просмотрено'});
    render();
  }
  function render(){
    const records = Store.data().nodes;
    const items = CS_VIDEOS.filter(v=>{
      const seen = !!records['watch/'+v[audio].id];
      return ($('topic').value==='all'||$('topic').value===v.topic) &&
        ($('audience').value==='all'||$('audience').value===v.audience) &&
        ($('seen').value==='all'||$('seen').value===(seen?'done':'new'));
    });
    document.querySelectorAll('[data-audio]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.audio===audio));
    $('count').textContent = `Показано ${items.length} из ${CS_VIDEOS.length}`;
    $('empty').hidden = !!items.length;
    grid.innerHTML = items.map(v=>{
      const c=v[audio], best=records['video/'+v.id];
      return `<button class="film" data-film="${v.id}">
        <span class="still"><img src="https://i.ytimg.com/vi/${c.id}/hqdefault.jpg" loading="lazy" alt="">
        <span class="play" aria-hidden="true">▶</span><span class="duration">${c.duration}</span></span>
        <span class="byline"><b>${v.source}</b><time datetime="${c.date}">${c.date}</time></span>
        <strong>${esc(v.title)}</strong>
        <span class="byline"><span>${audiences[v.audience]}</span><span>${language[audio]}</span></span>
        <span class="record">${records['watch/'+c.id]?'<span>✓ <span>Просмотрено</span></span>':''}
          ${best?`<span><span>Лучший результат</span> ${best.stars}/3</span>`:''}</span>
        </button>`;
    }).join('');
    grid.querySelectorAll('img').forEach(img=>img.onerror=()=>img.hidden=true);
    Locale.sync();
  }
  filters.onchange = render;
  filters.onsubmit = e=>e.preventDefault();
  $('clear').onclick = ()=>{filters.reset();render()};
  document.querySelectorAll('[data-audio]').forEach(b=>b.onclick=()=>{audio=b.dataset.audio;render()});
  grid.onclick = e=>{
    const opener=e.target.closest('[data-film]');
    if(!opener)return;
    active=CS_VIDEOS.find(v=>v.id===opener.dataset.film);
    clip=active[audio];
    $('film-title').textContent=active.title;
    $('video-awards').replaceChildren();
    modal.showModal();
    watch();
  };
  function stop(){
    if(player)player.destroy();
    player=null;
    panel.replaceChildren();
    modal.scrollTop=0;
  }
  $('close').onclick=()=>modal.close();
  modal.onclose=()=>{
    stop();
    const id=active.id;
    render();
    (grid.querySelector(`[data-film="${id}"]`)||$('clear')).focus({preventScroll:true});
  };
  function loadAPI(){
    if(!api)api=new Promise(resolve=>{
      window.onYouTubeIframeAPIReady=resolve;
      const script=document.createElement('script');
      script.src='https://www.youtube.com/iframe_api';
      script.onerror=()=>{api=null;resolve()};
      document.head.append(script);
    });
    return api;
  }
  function watched(){
    if(!Store.node('watch/'+clip.id)){
      $('video-awards').innerHTML=Awards.update(()=>Store.markWatched(clip.id));
    }
    $('begin').textContent=Store.node('video/'+active.id)?'Пройти ещё раз':'Начать мини-тест';
  }
  async function watch(){
    stop();
    const external=location.protocol==='file:';
    panel.innerHTML=`<div class="film-links"><a href="https://www.youtube.com/channel/${active.channel}" target="_blank" rel="noopener noreferrer"><span>Канал</span> · <span>${active.source}</span></a><span>${language[audio]} · ${clip.duration}</span></div>
      <div class="player" ${external?'hidden':''}><div id="yt"></div></div>
      <p id="unavailable" ${external?'':'hidden'}>Встроенный плеер недоступен. Откройте видео на YouTube, затем вернитесь к тесту.</p>
      <a href="https://www.youtube.com/watch?v=${clip.id}" target="_blank" rel="noopener noreferrer">Смотреть на YouTube</a>
      <p class="points">За каждый верный ответ вы получаете 10 XP. При повторе засчитывается только улучшение результата.</p>
      <button class="btn" id="begin">Я посмотрел видео. Начать тест</button>`;
    if(Store.node('watch/'+clip.id))watched();
    $('begin').onclick=()=>{watched(); stop(); question(0,0)};
    Locale.sync();
    if(external)return;
    const host=$('yt'), note=$('unavailable');
    await loadAPI();
    if(!host.isConnected)return;
    if(!window.YT?.Player){note.hidden=false;host.parentNode.hidden=true;return}
    player=new YT.Player(host,{videoId:clip.id,playerVars:{playsinline:1,rel:0,origin:location.origin},
      events:{
        onReady:e=>{e.target.getIframe().title=Locale.t(active.title)},
        onStateChange:e=>{if(e.target===player&&e.data===YT.PlayerState.ENDED)watched()},
        onError:()=>{note.hidden=false}
      }});
  }
  function question(index,score){
    const q=active.quiz[index], first=Math.random()<.5?0:1;
    panel.innerHTML=`<p class="points">Мини-тест · ${index+1}/3</p>
      <h3 tabindex="-1">${esc(q.q)}</h3>
      ${[first,1-first].map(i=>`<button class="answer" data-choice="${i}">${esc(q.answers[i])}</button>`).join('')}
      <div id="result" role="status"></div><button class="btn" id="next" hidden>Дальше</button>
      <button class="return" id="again">Вернуться к видео</button>`;
    $('again').onclick=watch;
    Locale.sync();
    panel.querySelector('h3').focus();
    const buttons=panel.querySelectorAll('.answer');
    buttons.forEach(b=>b.onclick=()=>{
      const correct=b.dataset.choice==='0';
      buttons.forEach(btn=>{btn.disabled=true;if(btn.dataset.choice==='0')btn.classList.add('right')});
      $('result').innerHTML=`<strong>${correct?'Верно!':'Не совсем'}</strong>
        ${correct?'':`<p><span>Верный ответ —</span> <span>${esc(q.answers[0])}</span></p>`}<p>${esc(q.why)}</p>`;
      const total=score+Number(correct);
      if(index===active.quiz.length-1){
        const key='video/'+active.id;
        const xp=Math.max(0,total-(Store.node(key)?.stars||0))*10;
        const awards=Awards.update(()=>Store.completeNode(key,total,Math.round(total/3*100),xp));
        $('result').insertAdjacentHTML('beforeend',awards);
        $('result').insertAdjacentHTML('beforeend',`<p><b>Верных ответов</b> ${total}/3 · +${xp} XP</p>`);
        $('next').textContent='К видеотеке';
        $('next').onclick=()=>modal.close();
        $('again').textContent='Пройти ещё раз';
        $('again').onclick=()=>question(0,0);
      }else $('next').onclick=()=>question(index+1,total);
      $('next').hidden=false;
      Locale.sync();
      $('next').focus();
    });
  }
  window.addEventListener('languagechange',localize);
  window.addEventListener('pageshow',e=>{if(e.persisted)render()});
  localize();
})();
