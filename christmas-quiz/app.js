'use strict';
const $=id=>document.getElementById(id), KEY='retro-christmas-quiz-v1';
const all=ROUNDS.flatMap((r,ri)=>r.flatMap(c=>c.questions.map(q=>({...q,round:ri,cat:c.name}))));
const byId=id=>all.find(q=>q.id===id);
const fresh=()=>({screen:'start',round:0,teams:[1,2,3].map(i=>({id:'t'+i,name:'Команда '+i,score:0})),next:4,played:[],history:[],active:null,selected:null,chooser:null,pending:{},sound:true});
let state=fresh(), audioCtx, flashId=null, lastScreen=null, mediaTimer=null, mediaDelay=0;
const nav=performance.getEntriesByType('navigation')[0];
if(nav?.type==='reload'){try{const old=JSON.parse(sessionStorage.getItem(KEY));if(old?.teams?.length&&Array.isArray(old.played)&&Array.isArray(old.history))state=old}catch{}}
state.pending??={};state.chooser??=null;
if(state.active?.revealed&&state.active.winner===undefined){const win=state.active.attempts.find(a=>a.delta>0);state.active.winner=win?.team??null;if(win){state.chooser=win.team;state.selected=win.team}}
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const sign=n=>n>0?'+'+n:String(n);
const fmt=n=>Number(n).toLocaleString('ru-RU');
function beep(kind){
 if(!state.sound)return;
 if(kind==='victory'){$('victory').currentTime=0;$('victory').play().catch(()=>{});return}
 try{
 audioCtx??=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const t=audioCtx.currentTime;
 // Short original interface effects: a wooden click and a sparkling bell impact.
 const hit=(f,time,len,vol,shape='sine')=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=shape;o.frequency.setValueAtTime(f,time);if(kind==='click')o.frequency.exponentialRampToValueAtTime(f*.43,time+len);g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(vol,time+.008);g.gain.exponentialRampToValueAtTime(.0001,time+len);o.connect(g);g.connect(audioCtx.destination);o.start(time);o.stop(time+len+.01)};
 if(kind==='click'){hit(820,t,.07,.08,'triangle');hit(220,t,.045,.045,'triangle')}
 if(kind==='correct'){[780,1240,1680,2330].forEach((f,i)=>hit(f,t+i*.035,.6-i*.055,.045,'sine'))}
 }catch{}
}
function render(){
 $('main').classList.toggle('question-open',state.screen==='question');
 if(state.screen!=='question')stopMedia();
 save();$('sound').setAttribute('aria-pressed',String(state.sound));$('sound').textContent=state.sound?'♪':'♪̸';$('sound').title=state.sound?'Выключить звуковые эффекты':'Включить звуковые эффекты';
 $('scorebar').hidden=state.screen==='start'||state.screen==='final';renderTeams();
 const screen=state.screen;
 if(screen==='start')renderStart();
 else if(screen==='question'&&state.active&&byId(state.active.id))renderQuestion();
 else if(screen==='final')renderFinal();
 else if(screen==='round2')renderRound2();
 else renderBoard();
 if(lastScreen!==screen){window.scrollTo(0,0);lastScreen=screen}
}
function renderTeams(){
 const inQuestion=state.screen==='question',a=state.active,board=state.screen==='board',selected=inQuestion?state.selected:state.chooser;
 $('teams').innerHTML=state.teams.map(t=>{
  const attempted=inQuestion&&!a.revealed&&!eligible(t),active=selected===t.id&&(board||inQuestion);
  return `<button type="button" class="team ${active?'active':''} ${attempted?'attempted':''} ${flashId===t.id?'flash':''}" data-action="select" data-id="${t.id}" aria-pressed="${active}" ${(!board&&(!inQuestion||a.revealed))||attempted?'disabled':''} title="${esc(t.name)}"><strong>${esc(t.name)}</strong><b>${fmt(t.score)}</b>${attempted?'<small>Уже отвечала</small>':''}</button>`
 }).join('');
 const q=inQuestion?byId(a.id):null;
 $('answerControls').innerHTML=inQuestion&&!a.revealed?`<span class="note">${state.selected?'Оцените ответ':state.teams.some(eligible)?'Выберите отвечающую команду':'Все команды ответили'}</span><button class="correct" data-action="correct" ${state.selected?'':'disabled'}>✓ Верно · +${q.value}</button><button class="wrong" data-action="wrong" ${state.selected?'':'disabled'}>✕ Неверно · −${q.value}</button>`:'';
 $('answerControls').hidden=!inQuestion||a.revealed;
 flashId=null
}
function renderStart(){$('main').innerHTML=`<section class="start"><div class="placard"><div class="stars">✦ ✧ ✦</div><div class="small">ПРАЗДНИЧНЫЙ ВЫПУСК</div><h1>Новогодняя<span>своя игра</span></h1><p>2 раунда · 50 вопросов · командная игра</p><button class="gold" data-action="start">Начать игру</button><div style="margin-top:20px"><button class="plain" data-action="settings" style="color:#f8deb0;border-color:#d6ad70">Настроить команды</button></div></div></section>`}
const icons=['✦','↔','✦','♫','❄','✧','✷','✦','❝','✧'];
function roundCount(i){return ROUNDS[i].flatMap(c=>c.questions).filter(q=>state.played.includes(q.id)).length}
function renderBoard(){
 const r=state.round,count=roundCount(r),total=state.played.length;
 $('main').innerHTML=`<section class="board"><div class="roundhead"><div><h1>${r===0?'Первый':'Второй'} раунд</h1><p>Выберите категорию и стоимость вопроса</p></div><div class="rounds">${[0,1].map(i=>`<button class="${i===r?'active':'plain'}" data-action="round" data-round="${i}">Раунд ${i+1}</button>`).join('')}</div></div><div class="grid">${ROUNDS[r].map((c,ci)=>`<div class="category"><b>${icons[r*5+ci]}</b><span>${esc(c.name)}</span></div>${c.questions.map(q=>{const done=state.played.includes(q.id);return `<button class="cell ${done?'played':''}" data-action="question" data-id="${q.id}" ${done?'disabled':''} aria-label="${esc(c.name)} — ${q.value}${done?', сыграно':''}">${done?'<span>✓</span>':q.value}</button>`}).join('')}`).join('')}</div><div class="board-bottom"><div class="progress"><div class="track"><i style="width:${count*4}%"></i></div>Сыграно ${count} из 25</div><button class="${total===50||count===25?'gold':'plain'}" data-action="${r===0?'next-round':'finish'}">${r===0?'Второй раунд →':'Завершить игру →'}</button></div></section>`;
}
function images(arr){return arr?.length?`<div class="pictures">${arr.map(src=>`<img src="${esc(src)}" alt="Изображение задания" loading="eager">`).join('')}</div>`:''}
function media(q){
 const file=q.video?.local||q.audio;
 if(!file)return '';
 const tag=q.video?.local?'video':'audio';
 return `<div class="answer-media"><${tag} id="answerMedia" controls playsinline preload="auto" src="${esc(file)}" aria-label="Медиа с ответом"></${tag}><button class="plain" data-action="replay">↻ Повторить</button><small id="mediaStatus" aria-live="polite"></small></div>`;
}
function stopMedia(){
 clearTimeout(mediaTimer);mediaTimer=null;mediaDelay=0;
 const el=$('answerMedia');if(el){el.pause();try{el.currentTime=0}catch{}}
}
function playMedia(el){
 if(!el)return;el.play().catch(()=>{if($('answerMedia')===el)$('mediaStatus').textContent='Нажмите ▶ для воспроизведения.'});
}
function eligible(t){return !state.active?.attempts.some(a=>a.team===t.id)}
function renderQuestion(){
 const a=state.active,q=byId(a.id),closed=a.revealed,log=a.attempts.map(x=>`${esc(x.name)}: ${sign(x.delta)}`).join(' · ');
 if(!closed&&!state.teams.some(t=>t.id===state.selected&&eligible(t)))state.selected=null;
 const old=$('main').querySelector('.question');
 if(old?.dataset.questionId===q.id&&old.classList.contains('responded')&&closed)return;
 const delay=mediaDelay;stopMedia();
 $('main').innerHTML=`<article class="question ${closed?'responded':''}" data-question-id="${q.id}"><header class="qhead"><span>${esc(q.cat)}</span><div class="qhead-right"><span class="value">${q.value} баллов</span><button class="plain q-close" data-action="board" aria-label="Закрыть вопрос" title="Закрыть вопрос">×</button></div></header><div class="qbody ${q.images.length?'has-images':''}"><p class="${q.question.length>230?'long':''}">${esc(q.question)}</p>${images(q.images)}</div>${closed?`<section class="answer"><small>ПРАВИЛЬНЫЙ ОТВЕТ</small><h2>${esc(q.answer)}</h2>${images(q.answerImages)}${media(q)}</section>`:''}<div class="control">${log?`<div class="attempt-log">${log}</div>`:''}${closed?'':'<button class="plain" data-action="reveal">Показать ответ</button>'}</div></article>`;
 const el=$('answerMedia');
 if(el){
  el.addEventListener('error',()=>{$('mediaStatus').textContent='Медиа не загрузилось. Текст ответа доступен выше.'});
  el.addEventListener('play',()=>{clearTimeout(mediaTimer);mediaTimer=null;$('victory').pause();$('mediaStatus').textContent=''});
  if(delay)mediaTimer=setTimeout(()=>{if($('answerMedia')===el)playMedia(el)},delay);else playMedia(el);
 }
 save();
}
function renderRound2(){$('main').innerHTML=`<section class="start"><div class="placard"><div class="stars">✦ ✧ ✦</div><div class="small">НОВЫЕ КАТЕГОРИИ</div><h1>Второй<span>раунд</span></h1><p>Вопросы стоимостью от 600 до 1000 баллов</p><button class="gold" data-action="start2">Продолжить игру</button></div></section>`}
function results(){let sorted=[...state.teams].sort((a,b)=>b.score-a.score);return sorted.map((t,i)=>({...t,rank:i&&sorted[i-1].score===t.score?sorted.findIndex(x=>x.score===t.score)+1:i+1}))}
function renderFinal(){const list=results(),winners=list.filter(t=>t.rank===1);$('main').innerHTML=`<section class="final"><div class="trophy">★</div><div style="letter-spacing:.18em;font-weight:700;color:#e3c484">${winners.length>1?'НИЧЬЯ — ПОБЕДИТЕЛИ':'ПОБЕДИТЕЛЬ'}</div><h1>${winners.map(t=>esc(t.name)).join(' и ')}</h1><h2>${fmt(winners[0].score)} баллов</h2><div class="podium">${list.map(t=>`<div class="place"><small>${t.rank} место</small><b>${esc(t.name)}</b><span>${fmt(t.score)} баллов</span></div>`).join('')}</div><div class="actions"><button class="gold" data-action="reset">Новая игра</button><button class="plain" data-action="history" style="color:#ffe8b7">История баллов</button><button class="plain" data-action="back-final" style="color:#ffe8b7">На игровое поле</button></div></section>`}
function confetti(){let e=$('confetti');e.innerHTML='';for(let i=0;i<110;i++){let p=document.createElement('i');p.style.cssText=`left:${Math.random()*100}%;--rot:${Math.random()*360}deg;--dur:${2+Math.random()*3}s;--drift:${Math.random()*180-90}px;animation-delay:${Math.random()*1.4}s;background:${['#e6be65','#f5e2a0','#fff0d4','#a93236'][i%4]}`;e.appendChild(p)}setTimeout(()=>e.innerHTML='',7000)}
function record(t,delta,label,questionId=null,kind='score',undoOf=null){
 const before=t.score;t.score+=delta;const h={id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),team:t.id,name:t.name,delta,before,after:t.score,label,questionId,kind,undoOf,time:new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'})};state.history.push(h);flashId=t.id;return h
}
function reveal(){if(state.active&&!state.active.revealed){state.active.revealed=true;state.active.winner=null;state.selected=null;render()}}
function answer(correct){const a=state.active,q=byId(a.id),t=state.teams.find(x=>x.id===state.selected);if(a.revealed||!t||!eligible(t))return;const delta=q.value*(correct?1:-1),h=record(t,delta,q.cat+' · '+q.value,q.id,correct?'correct':'wrong');a.attempts.push({team:t.id,name:t.name,delta,entry:h.id});state.selected=null;if(correct){a.revealed=true;a.winner=t.id;state.chooser=t.id;state.selected=t.id;beep('correct');mediaDelay=state.sound&&(q.video?.local||q.audio)?740:0}state.pending[a.id]=a.attempts;render()}
function returnBoard(){
 if(state.screen!=='question')return;
 const a=state.active;stopMedia();
 if(a.revealed){if(!state.played.includes(a.id))state.played.push(a.id);delete state.pending[a.id]}
 else state.pending[a.id]=a.attempts;
 state.active=null;state.selected=null;
 if(state.played.length===all.length){finish(true);return}
 state.screen='board';render()
}
function finish(force=false){if(!force&&state.played.length!==all.length&&!confirm('Остались несыгранные вопросы. Завершить игру сейчас?'))return;state.screen='final';render();beep('victory');confetti()}
function reset(){if(!confirm('Начать новую игру? Команды, баллы, история и сыгранные вопросы будут сброшены.'))return;stopMedia();state=fresh();$('victory').pause();$('confetti').innerHTML='';closePanel();render()}
function openPanel(type){$('panelTitle').textContent=type==='history'?'История баллов':'Настройки команд';if(type==='history')renderHistory();else renderSettings();if(!$('panel').open)$('panel').showModal()}
function closePanel(){if($('panel').open)$('panel').close()}
function renderSettings(){
 $('panelBody').innerHTML=`<div class="settings-row note"><span>Название команды</span><span>Баллы</span><span></span></div>${state.teams.map(t=>`<div class="settings-row"><input data-name="${t.id}" value="${esc(t.name)}" aria-label="Название команды"><input data-score="${t.id}" type="number" step="1" value="${t.score}" aria-label="Счёт ${esc(t.name)}"><button class="plain" data-action="remove" data-id="${t.id}" ${state.teams.length<=1?'disabled':''} title="Удалить команду">✕</button></div>`).join('')}<button class="plain" data-action="add">+ Добавить команду</button><p class="note">Переименование и ручная корректировка сохраняются при выходе из поля. Изменения баллов записываются в журнал. Удаление команды не стирает её историю.</p><button data-action="close-panel">Готово</button>`;
}
function canUndo(h){return h.kind!=='undo'&&h.delta!==0&&!state.history.some(x=>x.undoOf===h.id)&&state.teams.some(t=>t.id===h.team)}
function renderHistory(){
 $('panelBody').innerHTML=`<p class="note">Все изменения счёта в текущей партии. Отмена начисления создаёт отдельную запись и не меняет статус вопроса.</p>${state.history.length?state.history.slice().reverse().map(h=>`<div class="log-row"><div><strong>${esc(h.name)}</strong><small>${esc(h.time)} · ${esc(h.label)}</small><small>${fmt(h.before)} → ${fmt(h.after)}${state.history.some(x=>x.undoOf===h.id)?' · отменено':''}</small></div><b class="${h.delta>0?'positive':'negative'}">${sign(h.delta)}</b>${canUndo(h)?`<button class="plain" data-action="undo" data-id="${h.id}">Отменить</button>`:'<span></span>'}</div>`).join(''):'<p>Пока изменений нет.</p>'}${state.played.length?`<hr><details><summary>Восстановить сыгранный вопрос</summary><p class="note">Вопрос снова появится на поле. Баллы за прошлый ответ не изменятся — при необходимости отмените их выше.</p>${state.played.map(id=>{const q=byId(id);return q?`<div class="log-row"><span>${esc(q.cat)} · ${q.value}</span><button class="plain" data-action="restore" data-id="${q.id}">Восстановить</button></div>`:''}).join('')}</details>`:''}`
}
$('panelBody').addEventListener('change',e=>{const el=e.target,t=state.teams.find(t=>t.id===(el.dataset.name||el.dataset.score));if(!t)return;if(el.dataset.name){t.name=el.value.trim().slice(0,75)||'Команда';el.value=t.name}else{let v=Number(el.value);if(!Number.isSafeInteger(v)){el.value=t.score;return}if(v!==t.score)record(t,v-t.score,'Ручная корректировка',null,'manual')}save();render()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;const a=b.dataset.action,id=b.dataset.id;
 if(a==='start'){state.screen='board';render();beep('click')}
 else if(a==='settings'){openPanel('settings')}
 else if(a==='history'){openPanel('history')}
 else if(a==='round'){state.round=+b.dataset.round;state.screen='board';render()}
 else if(a==='next-round'){if(roundCount(0)<25&&!confirm('Перейти ко второму раунду? К первому можно вернуться.'))return;state.round=1;state.screen='round2';render()}
 else if(a==='start2'){state.round=1;state.screen='board';render()}
 else if(a==='question'){if(state.played.includes(id))return;state.active={id,attempts:state.pending[id]||[],revealed:false,winner:null};state.selected=null;state.screen='question';beep('click');render()}
 else if(a==='select'){const t=state.teams.find(t=>t.id===id);if(!t)return;if(state.screen==='board')state.chooser=id;else if(state.screen==='question'&&!state.active.revealed&&eligible(t))state.selected=id;else return;render()}
 else if(a==='correct')answer(true)
 else if(a==='wrong')answer(false)
 else if(a==='reveal')reveal()
 else if(a==='replay'){const el=$('answerMedia');if(el){clearTimeout(mediaTimer);mediaTimer=null;el.currentTime=0;playMedia(el)}}
 else if(a==='video-alt'){const v=byId(state.active?.id)?.video,frame=$('quote-player');if(v?.alternativeEmbed&&frame){const alt=frame.dataset.alt!=='1';frame.src=(alt?v.alternativeEmbed:v.embed)+'?autoplay=1&rel=0';frame.dataset.alt=alt?'1':'0';b.textContent=alt?'Основной плеер':v.alternativeLabel}}
 else if(a==='board')returnBoard()
 else if(a==='finish')finish()
 else if(a==='back-final'){$('victory').pause();state.screen='board';render()}
 else if(a==='reset')reset()
 else if(a==='close-panel')closePanel()
 else if(a==='add'){let n=state.next++;state.teams.push({id:'t'+n,name:'Команда '+n,score:0});render();renderSettings()}
 else if(a==='remove'){let t=state.teams.find(t=>t.id===id);if(!t||state.teams.length<=1||!confirm('Удалить '+t.name+'?'))return;state.teams=state.teams.filter(x=>x.id!==id);if(state.chooser===id)state.chooser=null;if(state.selected===id)state.selected=null;render();renderSettings()}
 else if(a==='undo'){let h=state.history.find(x=>x.id===id);if(!h||!canUndo(h))return;let t=state.teams.find(x=>x.id===h.team);record(t,-h.delta,'Отмена: '+h.label,h.questionId,'undo',h.id);render();renderHistory()}
 else if(a==='restore'){if(confirm('Вернуть вопрос на поле? Баллы останутся прежними.')){state.played=state.played.filter(x=>x!==id);delete state.pending[id];render();renderHistory()}}
});
$('sound').onclick=()=>{state.sound=!state.sound;if(!state.sound)$('victory').pause();save();$('sound').setAttribute('aria-pressed',String(state.sound));$('sound').textContent=state.sound?'♪':'♪̸';$('sound').title=state.sound?'Выключить звуковые эффекты':'Включить звуковые эффекты'};
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen?.();else document.documentElement.requestFullscreen?.().catch(()=>{})};
$('settings').onclick=()=>openPanel('settings');$('history').onclick=()=>openPanel('history');$('reset').onclick=reset;$('close').onclick=closePanel;
document.addEventListener('click',e=>{if(state.screen==='question'&&(e.target===$('main')||e.target===document.querySelector('.stage')||e.target===document.body)&&!$('panel').open)returnBoard()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.screen==='question'&&!$('panel').open&&!document.fullscreenElement)returnBoard()});
window.addEventListener('pagehide',stopMedia);
window.addEventListener('pageshow',e=>{if(e.persisted){state=fresh();render()}});
render();
