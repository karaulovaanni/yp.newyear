'use strict';
const $ = id => document.getElementById(id), KEY = 'yp-newyear-v1';
const discussionSeconds = value => value<=400?20:25;
const TEAM_COUNT = 7;
const fresh = () => ({teams:Array.from({length:TEAM_COUNT},(_,i)=>({name:`Команда ${i+1}`,score:0})),turn:0,used:[],history:[],active:null});
let state=fresh(),current=null,remaining=20,tick=null,deadline=0;
try {const saved=JSON.parse(localStorage.getItem(KEY));if([TEAM_COUNT,8].includes(saved?.teams?.length)&&saved.teams.every(t=>typeof t.name==='string'&&Number.isFinite(t.score))&&Array.isArray(saved.used)&&Array.isArray(saved.history)&&Number.isInteger(saved.turn)&&saved.turn>=0&&saved.turn<saved.teams.length){state=saved;if(state.teams.length>TEAM_COUNT){state.teams=state.teams.slice(0,TEAM_COUNT);state.turn%=TEAM_COUNT;state.history=[];if(state.active&&[state.active.owner,state.active.respondent,state.active.wrongTeam].some(i=>i!==undefined&&(!Number.isInteger(i)||i<0||i>=TEAM_COUNT)))state.active=null;}current=state.active||null;}}catch{}
if(current){const canonical=current.tie?TIE:CATEGORIES.flatMap(c=>c.questions).find(q=>q.id===current.q.id);if(canonical)current.q={...canonical};current.remaining=Math.min(current.remaining,discussionSeconds(current.q.value));}
function save(){state.active=current;try{localStorage.setItem(KEY,JSON.stringify(state));}catch{notice('Не удалось сохранить игру в браузере.');}}
function snapshot(){const {history,...rest}=state;state.history.push(JSON.stringify({...rest,active:current}));if(state.history.length>100)state.history.shift();}
function notice(text){$('notice').textContent=text;}
function message(text){$('qstatus').textContent=text;}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function render(){
 $('board').replaceChildren();CATEGORIES.forEach((c,i)=>{const row=el('div','board-row'),name=el('div','category');name.append(el('small','',String(i+1).padStart(2,'0')),document.createTextNode(c.title));row.append(name);c.questions.forEach(q=>{const used=state.used.includes(q.id),b=el('button','cell'+(used?' used':''),used?'✦':q.value);b.disabled=used;b.setAttribute('aria-label',`${c.title}, ${q.value} баллов${used?', сыграно':''}`);b.onclick=()=>openQuestion(q,c.title);row.append(b);});$('board').append(row);});
 $('teams').replaceChildren();state.teams.forEach((t,i)=>{const b=el('button','team'+(i===state.turn?' active':''));b.title=`${t.name}: ${t.score} баллов. Нажмите, чтобы передать ход.`;b.setAttribute('aria-label',`${i===state.turn?'Выбирает: ':''}${t.name}, ${t.score} баллов`);b.append(el('span','team-name',t.name),el('span','team-score',t.score));b.onclick=()=>{snapshot();state.turn=i;save();render();};$('teams').append(b);});$('undo').disabled=!state.history.length;
}
function timerLabel(){$('clock').textContent=remaining;}
function setTimerIcon(running){$('timer').classList.toggle('running',running);const label=remaining<=0?'Время вышло':running?'Приостановить таймер':'Запустить таймер';$('timer').setAttribute('aria-label',label);$('timer').title=label;$('timer').innerHTML=running?'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 8v17M21 8v17"/></svg>':'<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="18" r="11"/><path d="M16 12v7l4 2M12 2h8M16 2v5M25 7l2 2"/></svg>';}
function stopTimer(){clearInterval(tick);tick=null;if(current)current.remaining=remaining;setTimerIcon(false);}
$('timer').onclick=()=>{if(!current)return;if(tick){stopTimer();save();return;}if(remaining<=0){message('Время обсуждения истекло. Отметьте результат ответа.');return;}deadline=Date.now()+remaining*1000;setTimerIcon(true);tick=setInterval(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));timerLabel();if(!remaining){stopTimer();save();message('Время вышло. Команда, ваш ответ!');}},100);};
function respondent(){return state.teams[Number($('responding').value)];}
function closePicker(){$('team-options').hidden=true;$('team-picker').setAttribute('aria-expanded','false');}
function selectTeam(i){$('responding').value=i;current.respondent=i;$('responding-name').textContent=state.teams[i].name;save();}
function showPicker(){$('team-options').replaceChildren();state.teams.forEach((t,i)=>{const b=el('button',i===current.respondent?'selected':'');b.type='button';b.setAttribute('aria-label',t.name);b.append(el('strong','option-name',t.name),el('span','option-bank',`${t.score} очков`));b.onclick=()=>{selectTeam(i);closePicker();};$('team-options').append(b);});$('team-options').hidden=false;$('team-picker').setAttribute('aria-expanded','true');}
$('team-picker').onclick=()=>{if(!$('team-options').hidden)closePicker();else showPicker();};
document.addEventListener('click',e=>{if(!e.target.closest('.respondent'))closePicker();});
function questionUI(){const c=current;if(!c)return;if(tick)stopTimer();$('qmeta').textContent=`${c.title} · ${c.q.value} баллов`;$('qtext').textContent=c.q.question;$('answer').textContent=c.q.answer;$('stage').classList.toggle('long-question',c.q.question.length>210);$('stage').classList.toggle('long-answer',c.q.answer.length>180);$('stage').classList.toggle('revealed',c.revealed);$('answer-block').hidden=!c.revealed;$('reveal').hidden=c.revealed;$('responding').value=c.respondent;remaining=c.remaining;timerLabel();setTimerIcon(false);closePicker();$('responding-name').textContent=state.teams[c.respondent].name;if(!$('question').open)$('question').showModal();requestAnimationFrame(fitStageText);}
function openQuestion(q,title,tie=false){if(current)return;current={q,title,tie,owner:state.turn,respondent:state.turn,revealed:false,remaining:discussionSeconds(q.value)};message('');questionUI();save();}
function closeQuestion(){stopTimer();$('question').close();current=null;save();}
function finish(){const c=current;stopTimer();if(!c.tie){if(!state.used.includes(c.q.id))state.used.push(c.q.id);state.turn=(c.owner+1)%state.teams.length;}closeQuestion();render();if(state.used.length===35)showResults();}
function leaveQuestion(){if(!current)return;closeQuestion();render();}
$('qclose').onclick=leaveQuestion;$('question').addEventListener('cancel',e=>{e.preventDefault();if(!$('team-options').hidden){closePicker();return;}leaveQuestion();});
$('reveal').onclick=()=>{if(!current)return;stopTimer();snapshot();current.revealed=true;questionUI();save();message('');};
function judge(correct){if(!current)return;stopTimer();snapshot();const t=respondent();if(correct){t.score+=current.q.value;notice(`${t.name}: +${current.q.value}`);}else{t.score-=current.q.value;notice(`${t.name}: −${current.q.value}`);}finish();}
$('correct').onclick=()=>judge(true);$('wrong').onclick=()=>judge(false);$('skip').onclick=()=>{snapshot();finish();};
$('undo').onclick=()=>{if(!state.history.length)return;stopTimer();const history=state.history,prev=JSON.parse(history.pop());state={...prev,history};current=state.active||null;save();render();if(current){questionUI();message('Последнее действие отменено.');}else notice('Последнее действие отменено.');};
$('settings').onclick=()=>{$('teamfields').replaceChildren();state.teams.forEach((t,i)=>{const row=el('div','config-row');for(const [field,type]of [['name','text'],['score','number']]){const n=el('input');n.name=`${field}-${i}`;n.type=type;n.value=t[field];n.required=true;if(type==='number')n.step=1;if(field==='name')n.maxLength=35;n.setAttribute('aria-label',`${field==='name'?'Название':'Счёт'} команды ${i+1}`);row.append(n);}$('teamfields').append(row);});$('config').showModal();};
$('teamform').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);snapshot();state.teams.forEach((t,i)=>{t.name=String(f.get(`name-${i}`)).trim()||`Команда ${i+1}`;t.score=Number(f.get(`score-${i}`));});save();render();$('config').close();notice('Настройки сохранены.');};
$('reset').onclick=()=>{if(!confirm('Начать новую игру? Счёт и сыгранные вопросы будут сброшены.'))return;snapshot();const history=state.history;state=fresh();state.history=history;current=null;save();render();$('config').close();notice('Началась новая игра. Сброс можно отменить.');};
function showResults(){$('ranking').replaceChildren();const sorted=[...state.teams].sort((a,b)=>b.score-a.score);sorted.forEach(t=>{const rank=sorted.findIndex(x=>x.score===t.score)+1,r=el('div','rank'+(rank===1?' winner':''));r.append(el('span','rank-name',`${rank}. ${t.name}`),el('strong','rank-score',t.score));$('ranking').append(r);});$('podium').showModal();}
$('results').onclick=showResults;$('tie').onclick=()=>openQuestion({...TIE,id:'tie'},'Дополнительный вопрос',true);
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{notice('Полноэкранный режим недоступен. Попробуйте F11.');}};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());render();if(current){questionUI();message('Продолжаем сохранённый вопрос. Таймер на паузе.');}

function fitStageText(){
 if(!current||!$('question').open)return;
 const stage=$('stage'),text=current.revealed?$('answer-block'):$('qtext');
 text.style.removeProperty('font-size');
 let size=parseFloat(getComputedStyle(text).fontSize);
 const fits=()=>{const area=stage.getBoundingClientRect();return [...stage.children].filter(e=>getComputedStyle(e).display!=='none').every(e=>{const r=e.getBoundingClientRect();return r.top>=area.top-1&&r.bottom<=area.bottom+1&&r.left>=area.left-1&&r.right<=area.right+1&&e.scrollHeight<=e.clientHeight+1;});};
 while(size>18&&!fits()){size-=2;text.style.fontSize=size+'px';}
}
window.addEventListener('resize',()=>{if(current)requestAnimationFrame(fitStageText);});
if(document.fonts)document.fonts.ready.then(()=>{if(current)requestAnimationFrame(fitStageText);});
