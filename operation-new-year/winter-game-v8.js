/* Single isolated game runtime. */
(function () {
'use strict';
try {
/* Illustrated objects and route artwork. Math and progress remain in game.js. */
const sceneKeys={snow:['safe','woods','train','clock','garland','polar'],frost:['safe','woods','train','clock','sleigh','polar']};
const sceneData={
 gifts:{action:'Разложить подарки',before:'Подарки ждут маркировки',after:'Подарки готовы к отправлению',kind:'gifts'},
 bridge:{action:'Восстановить мост',before:'Льдины ещё не соединены',after:'Переправа открыта',kind:'bridge'},
 bakery:{action:'Завершить рецепт',before:'Угощение ещё не готово',after:'Угощение готово',kind:'bakery'},
 mirrors:{action:'Открыть зеркала',before:'Зеркала запечатаны',after:'Зеркала открыты',kind:'mirrors'},
 safe:{action:'Открыть сейф',before:'Замок заблокирован',after:'Сейф открыт',kind:'safe'},
 woods:{action:'Осветить тропу',before:'Указатели занесены снегом',after:'Тропа освещена',kind:'woods'},
 train:{action:'Отправить поезд',before:'Поезд стоит на станции',after:'Поезд отправлен',kind:'train'},
 clock:{action:'Запустить часы',before:'Часы остановились',after:'Часы идут',kind:'clock'},
 sleigh:{action:'Починить сани',before:'Механизм саней разряжен',after:'Сани восстановлены',kind:'sleigh'},
 garland:{action:'Зажечь гирлянды',before:'Гирлянды погасли',after:'Механизм огней восстановлен',kind:'garland'},
 polar:{action:'Зажечь звезду',before:'Звезда погасла',after:'Полярная звезда светит',kind:'polar'}
};
const art=(key,extra='')=>'<div class="art art-'+key+' '+extra+'" aria-hidden="true"></div>';
const crystal=(on=false)=>'<span class="crystal '+(on?'on':'')+'" aria-hidden="true"><i></i></span>';
const sparks=()=>Array.from({length:16},(_,i)=>'<span class="magic-spark" style="--dx:'+(i*37%160-80)+'px;--dy:'+(-16-i*17%95)+'px;--delay:'+(i*.09)+'s;left:'+(6+i*29%88)+'%;top:'+(7+i*19%79)+'%"></span>').join('');
const gear=()=>'<span class="gear"><i></i></span>';
function objectMarkup(key,count,total,revealed=false){
 const markers=Array.from({length:total},(_,i)=>'<span class="lock-pin '+(i<count?'charged':'')+'"></span>').join('');
 if(key==='safe')return '';
 if(['woods','train','clock','sleigh','garland','polar','bridge','mirrors','gifts','bakery'].includes(key))return '<div class="stage-progress-lights">'+Array.from({length:total},(_,i)=>'<i class="'+(i<count?'on':'')+'"></i>').join('')+'</div>';
 return '';
}
function sceneOverlay(key,count,total,phase){let on=phase==='reward',out='';
 if(key==='safe'&&!on)out='<div class="anchored-lock"><div class="lock-pins">'+Array.from({length:total},(_,i)=>'<span class="lock-pin '+(i<count?'charged':'')+'"></span>').join('')+'</div></div>';
 if(key==='garland')out=[[66.3,8.6],[69.2,12],[72.2,15.2],[75.7,18.3],[80,21],[84.5,19],[89,15],[93,10],[96.4,17],[98,28],[96.5,42],[98,54]].map(([x,y],i)=>'<span class="garland-bulb '+(on||i<Math.floor(count/total*12)?'lit':'')+'" style="--bulb:'+i+';left:'+x+'%;top:'+y+'%"></span>').join('');
 if(key==='woods'){const positions=[[28,26],[44,43],[57,51]];out=positions.map(([x,y],i)=>'<span class="lantern-glow '+(on||i<count?'lit':'')+'" style="left:'+x+'%;top:'+y+'%"></span>').join('')}
 if(key==='train')out='<img class="scene-train '+(on?'departing-train':'')+'" src="art/train-aligned.webp" alt="Праздничный поезд">'+(on?'<div class="rail-steam"></div>':'');
 if(key==='clock')out='<div class="painted-clock '+(on?'running':'')+'"><b class="painted-hand hour"></b><b class="painted-hand minute"></b><i></i></div>';
 if(key==='sleigh')out='<div class="sleigh-aura '+(on?'charged':'')+'" style="--energy:'+Math.max(.05,count/total)+'"></div>'+Array.from({length:total},(_,i)=>'<span class="sleigh-light '+(on||i<count?'lit':'')+'" style="left:'+(53+i*8)+'%;top:'+(58+(i%2)*5)+'%"></span>').join('');
 if(key==='polar')out='<div class="star-aura '+(on?'ignited':'')+'"><i></i><b></b></div>';
 if(key==='bridge')out=Array.from({length:total},(_,i)=>'<span class="ice-glow '+(on||i<count?'lit':'')+'" style="left:'+(32+i*11)+'%;top:'+(78-i*10)+'%"></span>').join('');
 if(key==='mirrors')out=Array.from({length:total},(_,i)=>'<span class="mirror-glow '+(on||i<count?'lit':'')+'" style="left:'+(23+i*27)+'%;top:47%"></span>').join('');
 if(key==='gifts'||key==='bakery')out=Array.from({length:total},(_,i)=>'<span class="table-glow '+(on||i<count?'lit':'')+'" style="left:'+(14+i*16)+'%;top:'+(65+(i%2)*7)+'%"></span>').join('');
 return out;
}
function effectDone(){return !!get().effects?.[get().stage]}
let soundEnabled=true;try{soundEnabled=localStorage.getItem('ny-sound')!=='0'}catch{}
let audioCtx;
function playEffect(kind,key){if(!soundEnabled)return;try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();const now=audioCtx.currentTime;function tone(f,t,d=.3,vol=.09,type='sine',end=f){const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.014);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(audioCtx.destination);o.start(t);o.stop(t+d+.03)}
 if(kind==='open'&&key==='train'){tone(350,now,.55,.11,'sine',320);tone(525,now+.03,.55,.06,'sine',505);return}
 if(kind==='open'&&key==='clock'){for(let i=0;i<4;i++){tone(i%2?725:530,now+i*.14,.12,.08,'triangle')}tone(1040,now+.6,.6,.06);return}
 if(kind==='open'&&key==='safe'){tone(160,now,.12,.07,'triangle',90);tone(210,now+.14,.12,.08,'triangle',105);tone(830,now+.28,.5,.07);return}
 const freqs=kind==='crystal'?[880,1320,1760]:kind==='open'?[660,990,1320]:[1046,1568];freqs.forEach((f,i)=>tone(f,now+i*.09,.31,.09));
 }catch{}}
function refreshSound(){const b=document.querySelector('#sound');if(b){b.textContent=soundEnabled?'Звук: вкл.':'Звук: выкл.';b.setAttribute('aria-pressed',String(soundEnabled))}}
document.querySelector('#sound').onclick=()=>{soundEnabled=!soundEnabled;try{localStorage.setItem('ny-sound',soundEnabled?'1':'0')}catch{}refreshSound();playEffect('check')};refreshSound();

const soundtrack=window.QuestAudio;
let musicPlaying=!!soundtrack?.musicEnabled;
function refreshMusic(){soundtrack?.musicUI()}
function toggleMusic(){musicPlaying=!!soundtrack?.toggleMusic()}
document.querySelector('#music').onclick=toggleMusic;
if(soundtrack?.hasVoice){document.querySelector('#voice').onclick=()=>soundtrack.toggleVoice();soundtrack.voiceUI()}
refreshMusic();
function voiceCue(id,parent){soundtrack?.setCue(id)}


'use strict';
const $=s=>document.querySelector(s);
const F=(a,b)=>'<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>';
const M=(w,a,b)=>w+' '+F(a,b);
const math=s=>'<span class="math">'+s+'</span>';
const q=(type,prompt,answer,extra={})=>({type,prompt,answer,...extra});
const frac=(prompt,n,d)=>q('fraction',prompt,[n,d]);
const single=(prompt,answer)=>q('single',prompt,answer);
const multi=(prompt,options,answer)=>q('multi',prompt,answer,{options});
const order=(prompt,options,answer)=>q('order',prompt,answer,{options});
const line=(prompt,div,max,points,answer)=>q('line-read',prompt,answer,{div,max,points});
const place=(prompt,div,max,answer)=>q('line-place',prompt,answer,{div,max});
const mirror=(a,b,c,d,k)=>q('mirror','Заполни пропуски и укажи дополнительный множитель.',[k,c,d],{a,b,c,d,showD:true});
const common=(a,b,c,d,l,k1,k2)=>q('common','Приведи дроби к наименьшему общему знаменателю.',[l,k1,k2,a*k1,c*k2],{a,b,c,d});
const stage=(icon,title,story,reward,tasks)=>({icon,title,story,reward,tasks});
const routes={
snow:{name:'Снегурочка',icon:'❄️',time:'15–20 минут',mission:'Зажечь ёлку на главной площади',intro:"Каждый год волшебная звезда заряжает пять кристаллов, которые питают огоньки нашей главной ёлки. Но ночью поднялась метель. Звезда погасла, а кристаллы потеряли силу и разлетелись по деревне. Первый ждёт нас на секретном складе. Найдём все пять, восстановим механизмы и разбудим звезду!",stages:[
stage('🔐','Секретный склад',"На секретном складе в сейфе хранится запасной кристалл и золотой ключ от мастерской гирлянд. Метель повредила замок. Восстанови код!","Первый кристалл у нас, но он совсем не светится. Ключ тоже забрали! Второй кристалл метель унесла в лес. Пойдём за ним.",[
multi('Из предложенных чисел выбери все x, при которых дробь '+math(F('x',7))+' неправильная, но меньше 2.',['5','7','9','13','14','15'],[1,2,3]),
single('В коробке 24 ёлочные игрушки. '+math(F(3,8))+' всех игрушек — серебряные. Сколько серебряных игрушек?',9),
single('Восстанови число: '+math(F('□',9)+' = 2'),18)]),
stage('🌲','Лес волшебных фонарей',"Метель погасила фонари, а второй кристалл затерялся среди сугробов. Восстанови координаты ориентиров, чтобы осветить тропинку.","Как светло стало! Внимательно осмотрись. Кристалл должен быть где-то среди сугробов!",[
line('Запиши координаты точек A, B и C в виде дроби или смешанного числа.',4,3,{3:'A',5:'B',10:'C'},[[3,4],[5,4],[5,2]]),
place('Отметь на прямой точку '+math(F(7,4))+'.',4,3,7),
place('Отметь на прямой точку '+math(M(2,1,4))+'.',4,3,9)]),
stage('🚂','Поезд украшений',"Третий кристалл оказался среди украшений в поезде, который остановился. Расставь вагоны правильно, чтобы поезд доставил украшения на площадь.","Поезд отправился, третий кристалл у нас! Но часы на башне остановились. Пора восстановить отсчёт до Нового года.",[
order('Нажимай на вагоны в порядке возрастания.',[math(F(11,8)),math(F(5,8)),math(F(17,8)),math(F(9,8))],[1,3,0,2]),
frac('Выдели целую часть: '+math(F(23,6))+'.',23,6),
frac('Представь '+math(M(3,4,7))+' неправильной дробью.',25,7)]),
stage('🕰️','Башня часов',"Четвёртый кристалл застрял в часовом механизме. Восстанови равные дроби и запусти часы, чтобы деревня смогла встретить полночь.","Часы снова идут, четвёртый кристалл освобождён! Золотым ключом откроем мастерскую волшебных гирлянд.",[
mirror(4,7,20,35,5),{...mirror(5,8,15,24,3),showD:false},mirror(7,12,28,48,4),mirror(9,14,54,84,6),{...mirror(8,13,56,91,7),showD:false},q('chain','Заполни цепочку '+math(F(3,11)+' = '+F('?',44)+' = '+F(21,'?'))+'. Найди оба дополнительных множителя для исходной дроби.',[4,12,7,77])]),
stage('✨','Мастерская волшебных гирлянд',"Мастер успел спасти пятый кристалл и принёс его сюда. Он пытался зажечь гирлянды, но кристалл потерял силу, а механизм повреждён. Давай восстановим механизм и заберём кристалл.","Гирлянды исправны! Проверочные огоньки погасли, ведь все пять кристаллов без энергии. Чтобы вернуть им силу, отправимся в обсерваторию.",[
{...frac('Вычисли: '+math(F(7,12)+' + '+F(8,12))+'. Запиши смешанным числом.',15,12),form:'mixed'},
{...frac('Вычисли: '+math(M(2,5,8)+' + '+M(1,7,8))+'. Запиши смешанным числом.',36,8),form:'mixed'},
{...frac('Вычисли: '+math(M(2,3,8)+' + '+M(4,5,8)),7,1),form:'integer'},
{...frac('Вычисли: '+math(M(7,8,11)+' − '+M(3,5,11)),47,11),form:'mixed'},
{...frac('Вычисли: '+math(M(6,4,7)+' − '+M(2,4,7)),4,1),form:'integer'}]),
stage('🌟','Тайна Полярной звезды',"В обсерватории хранится волшебная звезда для вершины ёлки. Мы собрали пять кристаллов, теперь нужно вернуть им энергию звезды. Реши последние загадки.","Звезда пробудилась! Её свет заряжает пять кристаллов. Теперь все механизмы готовы. Пора на главную площадь!",[
{...mirror(3,11,12,44,4),showD:false},
single('Два равных запаса света обозначены дробями '+math(F(5,9)+' и '+F('□',63))+'. Найди пропущенный числитель.',35),
frac('Звезда получила '+math(F(5,16))+' энергии, затем ещё '+math(F(7,16))+'. Какую часть всего запаса осталось восстановить?',4,16),{...mirror(11,15,44,60,4),showD:false},frac('Выдели целую часть: '+math(F(29,8))+'.',29,8)])]},

frost:{name:'Дед Мороз',icon:'🎅',time:'20 минут',mission:'Запустить волшебные сани',intro:'Снежная буря повредила механизм саней. Его шесть кристаллов рассыпались по деревне. Без света Полярной звезды сани не взлетят, а подарки останутся в мастерской. Дед Мороз просит тебя восстановить всё до отправления.',stages:[
stage('🔐','Секретный склад','Дверь склада заблокирована. Восстанови код замка, чтобы получить инструменты и первый кристалл.','Замок открыт! Первый кристалл найден среди инструментов.',[
multi('Выбери все числа, которые делятся одновременно на 2 и на 9.',['125','126','235','342','450','513'],[1,3,4]),
multi('Выбери все делители числа 36.',['4','5','6','8','9','12'],[0,2,4,5]),
single('Найди наименьшее трёхзначное число, кратное одновременно 6 и 15.',120)]),
stage('🌲','Заснеженный лес','Буря замела все указатели. Восстанови координаты ориентиров, чтобы обнаружить безопасную тропу и найти кристалл.','Тропа открылась! На дорожном столбе сияет второй кристалл.',[
line('Определи координаты точек A, B и C (дробь или смешанное число).',6,3,{5:'A',8:'B',15:'C'},[[5,6],[4,3],[5,2]]),
place('Отметь точку D с координатой '+math(F(13,6))+'.',6,3,13),
place('Отметь точку E с координатой '+math(M(1,2,3))+'.',6,3,10)]),
stage('🚂','Поезд подарков','Вагоны сошли с правильного пути. Собери их в порядке возрастания чисел. В последнем вагоне спрятан кристалл.','Поезд тронулся! Третий кристалл возвращён.',[
order('Нажимай на вагоны в порядке возрастания.',[math(F(7,4)),math(M(1,1,2)),math(F(9,4)),math(F(3,4))],[3,1,0,2]),
frac('Представь '+math(M(3,2,7))+' неправильной дробью.',23,7),
order('Расставь вагоны по возрастанию. Знаменатели различаются.',[math(F(7,12)),math(F(5,8)),math(F(2,3)),math(F(11,18))],[0,3,1,2])]),
stage('🕰️','Башня часов','Часы остановились, потому что шестерёнки потеряли общий ритм. Подбери наименьший общий знаменатель и дополнительные множители.','Часы снова идут! Четвёртый кристалл выскользнул из механизма.',[
common(5,6,3,8,24,4,3),
common(7,12,5,18,36,3,2),
common(4,9,5,6,18,2,3)]),
stage('🛠️','Мастерская саней','Сани почти готовы. Чтобы включить двигатель, нужно восстановить правильные количества волшебной энергии.','Двигатель запущен. Но вдруг гаснет последний фонарь: Полярная звезда разряжена!',[
frac('Вычисли: '+math(F(5,6)+' + '+F(3,4)),19,12),
frac('Вычисли: '+math(F(7,8)+' − '+F(1,3)),13,24),
frac('Вычисли: '+math('1 − '+F(5,12)+' − '+F(1,6)),5,12),
frac('Вычисли: '+math(M(4,1,6)+' − '+M(2,3,8)),43,24)]),
stage('🌟','Тайна Полярной звезды','Последний кристалл не потерялся — он разрядился. Нужно вычислить недостающую долю энергии, чтобы зарядить его и осветить небо.','Полярная звезда снова светит! Все шесть кристаллов собраны.',[
frac('Первый кристалл восстановил '+math(F(3,8))+', второй — '+math(F(1,6))+', третий — '+math(F(1,4))+' всего запаса энергии. Какую часть ещё нужно восстановить?',5,24),
frac('Вычисли: '+math('5 − ('+M(1,5,6)+' + '+M(2,3,4)+')'),5,12),
single('Восстанови числитель: '+math(F(5,12)+' + '+F('□',18)+' = '+F(29,36)),7)])]}
};
const KEY='ny-drobi-v8',PREVIEW_KEY='ny-drobi-preview-v8',SESSION_KEY='ny-drobi-session-v8';
function blank(){return {revision:15,storyRevision:18,stage:0,answers:{},effects:{},collected:{},charged:false,launched:false,twistSeen:false,thanksSeen:false}}
function loadJSON(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function normalizeProgress(x,k){if(!x||typeof x!=='object')return blank();const total=routes[k].stages.length;if(k==='snow'&&x.revision!==15){x.answers={...x.answers};delete x.answers['4-2'];x.revision=15;}if(k==='snow'&&x.storyRevision!==18){const collected={};for(let i=0;i<5;i++){if(i<(x.stage||0)||x.effects?.[i])collected[i]=true;}x={...x,storyRevision:18,collected,charged:(x.stage||0)>=6,twistSeen:(x.stage||0)>=6?!!x.twistSeen:false};}return {...blank(),...x,stage:Math.max(0,Math.min(total,Number.isInteger(x.stage)?x.stage:0)),answers:x.answers&&typeof x.answers==='object'?x.answers:{},effects:x.effects&&typeof x.effects==='object'?x.effects:{}}}
function read(key=KEY){const x=loadJSON(key)||loadJSON(key+'-backup');return {snow:normalizeProgress(x?.snow,'snow'),frost:normalizeProgress(x?.frost,'frost')}}
let state=read(),mode=null,lastMode='snow';
function writeProgress(key,data){try{const value=JSON.stringify(data);localStorage.setItem(key,value);localStorage.setItem(key+'-backup',value)}catch{}}
function save(){writeProgress(teacher?PREVIEW_KEY:KEY,teacher?previewState:state)}
function saveSession(){try{localStorage.setItem(SESSION_KEY,JSON.stringify({mode,teacher,screen}))}catch{}}
const get=()=>(teacher?previewState:state)[mode],route=()=>routes[mode],idOf=i=>get().stage+'-'+i;
function record(i){return get().answers[idOf(i)]||(get().answers[idOf(i)]={value:null,ok:false})}
function el(tag,cl,html){let e=document.createElement(tag);if(cl)e.className=cl;if(html!==undefined)e.innerHTML=html;return e}
function mkbtn(label,fn,cls=''){let b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b}
function input(value='',label='Ответ',cls='single-input'){let e=el('input',cls);e.inputMode='numeric';e.autocomplete='off';e.setAttribute('aria-label',label);e.value=value??'';return e}
function parseFraction(s){s=String(s).trim().replace(/\s*\/\s*/g,'/');let m=s.match(/^(\d+)\s+(\d+)\/(\d+)$/);if(m&&+m[3]>0&&+m[2]<+m[3])return [+m[1]*+m[3]+ +m[2],+m[3]];m=s.match(/^(\d+)\/(\d+)$/);if(m&&+m[2]>0)return [+m[1],+m[2]];if(/^\d+$/.test(s))return [+s,1];return null}
function eq(a,b){return a&&Number.isSafeInteger(a[0])&&Number.isSafeInteger(a[1])&&a[1]>0&&a[0]*b[1]===b[0]*a[1]}
function fromFields(v){let [w,n,d]=v.map(x=>String(x).trim());if(!w&&!n&&!d)return null;if(!/^\d+$/.test(w||'0'))return null;if(!n&&!d)return w?[+w,1]:null;if(!/^\d+$/.test(n)||!/^\d+$/.test(d)||+d===0)return null;if(w&&+n>=+d)return null;return [+w*+d+ +n,+d]}
function same(a,b){return JSON.stringify(a)===JSON.stringify(b)}
function validate(t,v){
 if(t.type==='fraction'){const a=fromFields(v);if(!eq(a,t.answer))return false;if(t.form==='mixed')return +v[0]>0&&+v[1]>0&&+v[1]<+v[2];if(t.form==='integer')return String(v[0]).trim()!==''&&!String(v[1]).trim()&&!String(v[2]).trim();if(t.prompt.includes('неправильной дробью'))return !String(v[0]).trim()&&+v[1]>=+v[2];if(t.prompt.includes('Выдели целую часть'))return +v[0]>0&&+v[1]>0&&+v[1]<+v[2];return true}
 if(t.type==='single')return /^\d+$/.test(String(v).trim())&&Number(v)===t.answer;
 if(t.type==='multi')return same([...v].sort((a,b)=>a-b),t.answer);
 if(t.type==='order')return same(v,t.answer);
 if(t.type==='line-place')return v===t.answer;
 if(t.type==='line-read')return Array.isArray(v)&&v.length===3&&v.every((x,j)=>eq(Array.isArray(x)?fromFields(x):parseFraction(x),t.answer[j]));
 if(t.type==='chain')return Array.isArray(v)&&v.length===4&&v.every((x,j)=>/^\d+$/.test(String(x).trim())&&+x===t.answer[j]);
 if(t.type==='mirror')return Array.isArray(v)&&v.length===3&&v.every((x,j)=>/^\d+$/.test(String(x).trim())&&+x===t.answer[j]);
 if(t.type==='common')return Array.isArray(v)&&v.length===5&&v.every((x,j)=>/^\d+$/.test(String(x).trim())&&+x===t.answer[j]);
 return false;
}
function renderTask(t,i,parent){const rec=record(i);let card=el('article','task'+(rec.ok?' correct':''));card.dataset.task=i;card.innerHTML='<div class="prompt">'+t.prompt+'</div>';if(t.visual){let v=el('div','visualparts');for(let j=0;j<t.visual[0];j++)v.append(el('i',j<t.visual[1]?'filled':''));card.append(v)}
 let body=el('div','taskrow'),controls=[],readValue=()=>null;
 const field=(val,label,cl)=>{const e=input(val,label,cl);controls.push(e);return e};
 const remember=()=>{rec.value=readValue();save()};
 if(t.type==='fraction'){
 let v=rec.value||['','',''];let wrap=el('div','answer'),w=field(v[0],'Целая часть (если есть)','answhole'),n=field(v[1],'Числитель'),d=field(v[2],'Знаменатель');w.placeholder='целая';n.placeholder='числ.';d.placeholder='знам.';let f=el('div','fracinputs');f.append(n,d);wrap.append(w,f);body.append(wrap);readValue=()=>[w.value,n.value,d.value];card.append(el('p','answer-caption','Целую часть заполняй при необходимости. Для целого числа дробные поля оставь пустыми.'));
 }else if(t.type==='single'){let x=field(rec.value,'Ответ');body.append(x);readValue=()=>x.value}
 else if(t.type==='multi'||t.type==='order'){
 let chosen=Array.isArray(rec.value)?[...rec.value]:[];let options=el('div','options');let list=t.type==='order'?el('div','order-list'):null;
 function repaint(){options.replaceChildren();t.options.forEach((o,j)=>{if(list&&chosen.includes(j))return;let b=mkbtn(o,()=>{chosen=chosen.includes(j)?chosen.filter(x=>x!==j):[...chosen,j];remember();repaint()},'option '+(list?'wagon ':'')+(chosen.includes(j)?'selected':''));b.disabled=rec.ok;options.append(b)});if(list){list.replaceChildren();if(!chosen.length)list.append(el('span','meta','Состав пока пуст'));chosen.forEach(j=>{let b=mkbtn(t.options[j]+' <span class="wagon-remove">×</span>',()=>{chosen=chosen.filter(x=>x!==j);remember();repaint()},'wagon');b.disabled=rec.ok;list.append(b)})}}
 readValue=()=>chosen;repaint();body.append(options);if(list)card.append(list);
 }else if(t.type==='line-read'||t.type==='line-place'){
 const wrap=el('div','linewrap'),nl=el('div','numberline');nl.style.setProperty('--tick-count',t.div*t.max+1);let selected=rec.value;for(let j=0;j<=t.div*t.max;j++){let tick=t.type==='line-place'?mkbtn('',()=>{selected=j;remember();nl.querySelectorAll('.tick').forEach((x,k)=>x.classList.toggle('selected',k===j))},'tick'):el('div','tick');tick.classList.toggle('integer',j%t.div===0);tick.classList.toggle('selected',t.type==='line-place'&&selected===j);tick.innerHTML='<span class="mark"></span>'+(j%t.div===0?'<span class="label">'+j/t.div+'</span>':'')+(t.points?.[j]?'<span class="point">'+t.points[j]+'</span>':'');if(tick.tagName==='BUTTON'){tick.setAttribute('aria-label','Деление '+j+' от нуля');controls.push(tick)}nl.append(tick)}wrap.append(nl);card.append(wrap);
 if(t.type==='line-place'){readValue=()=>selected}
 else{const v=Array.isArray(rec.value)?rec.value:[],cr=el('div','coords coordinate-fractions');
 function oldParts(x){if(Array.isArray(x))return x;let m=String(x??'').match(/^(?:(\d+) )?(\d+)\/(\d+)$/);if(m)return [m[1]||'',m[2],m[3]];return /^\d+$/.test(String(x??''))?[String(x),'','']:['','','']}
 const fields=['A','B','C'].map((l,j)=>{const val=oldParts(v[j]),label=el('div','coordinate-answer'),w=field(val[0],'Точка '+l+': целая часть','answhole'),n=field(val[1],'Точка '+l+': числитель'),d=field(val[2],'Точка '+l+': знаменатель');w.placeholder='цел.';n.placeholder='чис.';d.placeholder='зн.';let f=el('div','fracinputs');f.append(n,d);label.append(el('span','coordinate-label',l+' ='),w,f);cr.append(label);return [w,n,d]});body.append(cr);readValue=()=>fields.map(xs=>xs.map(x=>x.value));card.append(el('p','answer-caption','Запиши дробь или смешанное число. Целую часть заполняй только при необходимости.'))}

 }else if(t.type==='mirror'){
 let v=rec.value||['','',''];const m=field(v[0],'Дополнительный множитель'),n=field(v[1],'Новый числитель'),d=field(v[2],'Новый знаменатель');let group=el('div','mirror');let start=el('span','fraction-with-mult math big',F(t.a,t.b));let mb=el('span','mulblock');mb.append(el('span','','╲'),m);start.append(mb);group.append(start,el('span','math big','='));let fi=el('div','fracinputs');if(t.showD){fi.append(n,el('span','math',String(t.d)));d.value=t.d}else{fi.append(el('span','math',String(t.c)),d);n.value=t.c}group.append(fi);body.append(group);readValue=()=>[m.value,n.value,d.value];
 }else if(t.type==='chain'){
 const v=rec.value||['','','',''];const m1=field(v[0],'Множитель к дроби со знаменателем 44'),n=field(v[1],'Числитель первой равной дроби'),m2=field(v[2],'Множитель к дроби с числителем 21'),d=field(v[3],'Знаменатель второй равной дроби');
 const rows=el('div','chain-equations');
 for(const [m,top,bottom] of [[m1,n,el('span','math','44')],[m2,el('span','math','21'),d]]){const row=el('div','mirror'),start=el('span','fraction-with-mult math big',F(3,11)),mb=el('span','mulblock');mb.append(el('span','','╲'),m);start.append(mb);const f=el('div','fracinputs');f.append(top,bottom);row.append(start,el('span','math big','='),f);rows.append(row)}
 body.append(rows);readValue=()=>[m1.value,n.value,m2.value,d.value];
 }else if(t.type==='common'){
 let v=rec.value||['','','','',''],den=field(v[0],'Общий знаменатель'),m1=field(v[1],'Дополнительный множитель первой дроби'),m2=field(v[2],'Дополнительный множитель второй дроби'),n1=field(v[3],'Новый числитель первой дроби'),n2=field(v[4],'Новый числитель второй дроби');
 let panel=el('div','common-workbench'),label=el('label','common-den','Наименьший общий знаменатель');den.placeholder='?';label.append(den);panel.append(label);
 const eqs=el('div','common-equations');const denominatorLabels=[];
 for(const [a,b,m,n] of [[t.a,t.b,m1,n1],[t.c,t.d,m2,n2]]){let row=el('div','common-equation'),start=el('span','fraction-with-mult math big',F(a,b)),mb=el('span','mulblock');m.placeholder='?';n.placeholder='?';mb.append(el('span','','╲'),m);let f=el('div','fracinputs'),d=el('span','math shared-den',den.value||'?');denominatorLabels.push(d);f.append(n,d);start.append(mb);row.append(start,el('span','math big','='),f);eqs.append(row)}panel.append(eqs);body.append(panel);
 den.addEventListener('input',()=>denominatorLabels.forEach(d=>d.textContent=den.value||'?'));readValue=()=>[den.value,m1.value,m2.value,n1.value,n2.value];

 }
 const fb=el('div','feedback'+(rec.ok?' ok':''),rec.ok?'✓ Верно!':'');fb.setAttribute('aria-live','polite');const check=mkbtn(rec.ok?'✓ Проверено':'Проверить',()=>{if(rec.ok)return;const v=readValue();rec.value=v;const good=validate(t,v);rec.ok=good;save();fb.textContent=good?'✓ Верно!':'Пока не получилось. Проверь ответ и попробуй ещё раз.';fb.classList.toggle('ok',good);card.classList.toggle('correct',good);card.classList.toggle('wrong',!good);if(good){playEffect('check');check.textContent='✓ Проверено';check.disabled=true;card.querySelectorAll('input,button').forEach(e=>e.disabled=true);reward()}},'check');check.disabled=rec.ok;controls.forEach(e=>{e.disabled=rec.ok;e.addEventListener('input',remember);e.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();check.click()}})});body.append(check);card.append(body,fb);parent.append(card);
}

'use strict';
/* A separate, non-persistent rehearsal session is used by the tutor. */
let session=loadJSON(SESSION_KEY),teacher=!!session?.teacher,previewState=read(PREVIEW_KEY),screen='intro',introBeat=0,taskIndex=0,renderVersion=0,transitionTimer=null;
const story=[
 {actor:'frost',name:'Дед Мороз',title:'Новый год под угрозой!',text:'Здравствуй! Сегодня ночью над нашей деревней пронеслась снежная буря. Она разметала волшебные кристаллы, и мои сани больше не могут взлететь. Подарки детям под угрозой!',map:'map-frost'},
 {actor:'snow',name:'Снегурочка',title:'Нам нужна твоя помощь',text:"Каждый год волшебная звезда заряжает пять кристаллов, которые питают огоньки нашей главной ёлки. Но ночью поднялась метель. Звезда погасла, а кристаллы потеряли силу и разлетелись по деревне. Первый ждёт нас на секретном складе. Найдём все пять, восстановим механизмы и разбудим звезду!",map:'map-snow'}
];
const journeyCoords=[[15,79],[16,44],[49,65],[47,27],[74,37],[88,9]];
const mapCoords={snow:journeyCoords,frost:journeyCoords};
const labelSides={snow:['right','right','right','right','left','left'],frost:['right','right','right','right','left','left']};
const fullHero=(key,cls='')=>'<img class="full-hero '+cls+'" src="art/full-'+key+'.webp" alt="'+(key==='frost'?'Дед Мороз':'Снегурочка')+'">';
let nativeFull=false;
function setFull(on){document.body.classList.toggle('game-fullscreen',on);$('#exitFullscreen').hidden=!on;$('#fullscreen').setAttribute('aria-pressed',String(on))}
async function enterFull(){setFull(true);try{if(document.documentElement?.requestFullscreen){await document.documentElement.requestFullscreen();nativeFull=true}}catch{}}
async function leaveFull(){setFull(false);try{if(document.fullscreenElement)await document.exitFullscreen()}catch{}nativeFull=false}
document.addEventListener?.('fullscreenchange',()=>{if(nativeFull&&!document.fullscreenElement){nativeFull=false;setFull(false)}});
$('#fullscreen').onclick=enterFull;$('#exitFullscreen').onclick=leaveFull;
function clearTransition(){clearTimeout(transitionTimer);transitionTimer=null;renderVersion++}
const wideScenes=new Set(['safe','clock','gifts','train','sleigh','garland','polar']);
const immersiveScenes=new Set(Object.values(sceneKeys).flat());
// Keep decoded illustrations alive for the lifetime of the game; never clear the visible scene while loading.
const artworkCache=new Map();
function prepareArtwork(path){
 let entry=artworkCache.get(path);if(entry)return entry;
 const img=new Image();img.decoding='async';entry={img,status:'loading'};artworkCache.set(path,entry);
 entry.promise=new Promise(resolve=>{
  let settled=false;const finish=ok=>{if(settled)return;settled=true;entry.status=ok?'ready':'error';resolve(entry)};
  img.onload=()=>{if(img.decode)img.decode().then(()=>finish(true),()=>finish(img.naturalWidth>0));else finish(true)};
  img.onerror=()=>finish(false);img.src=path;
 });return entry;
}
function sceneAsset(key,phase){const scene=immersiveScenes.has(key)&&['location-intro','task','activation','reward'].includes(phase);let asset=key==='winter'?'winter.webp':(wideScenes.has(key)&&scene?'art/world-'+key+'.webp':'art/'+key+'.webp');if(scene&&key==='woods'&&phase!=='reward')asset='art/woods-dark.webp';if(scene&&key==='safe'&&phase==='reward')asset='art/safe-open.webp';if(scene&&key==='train')asset='art/train-empty.webp';if(scene&&key==='clock')asset='art/clock-wide.webp';if(scene&&key==='polar')asset='art/polar-wide.webp';if(phase==='final'&&key==='final-frost')asset='art/final-sky.webp';if(phase==='final'&&key==='final-snow')asset='art/tree-lit.webp';if(key==='garland')asset='art/world-garland.webp';if(key==='tree-dark')asset='art/tree-dark.webp';return asset}
let pendingScene=0;
function readyScene(fn,path){return function(...args){
 const ticket=++pendingScene,asset=path(...args),entry=prepareArtwork(asset);
 if(entry.status!=='loading'){document.body.classList.remove('scene-loading');return fn(...args)}
 document.body.classList.add('scene-loading');clearTransition();
 entry.promise.then(()=>{if(ticket===pendingScene){document.body.classList.remove('scene-loading');fn(...args)}});
}}
function bg(key){
 const b=$('.landscape'),scene=immersiveScenes.has(key)&&['location-intro','task','activation','reward'].includes(screen);
 document.body.classList.toggle('immersive-stage',scene);document.body.classList.toggle('map-world',screen==='map');document.body.classList.toggle('story-world',screen==='twist');document.body.classList.toggle('final-world',screen==='final');
 if(screen!=='map'){
  const entry=prepareArtwork(sceneAsset(key,screen));
  if(entry.status==='ready'){
   if(b.firstChild!==entry.img){entry.img.className='decoded-backdrop';entry.img.alt='';entry.img.setAttribute('aria-hidden','true');b.replaceChildren(entry.img);}
   b.classList.add('decoded-scene');
   entry.img.style.objectPosition=scene&&key==='clock'?'right center':'center';
  }
  b.style.setProperty('--scene-shade',scene?'linear-gradient(180deg,#07142640 0%,transparent 23%,#06101b20 62%,#06101b9c 100%)':'linear-gradient(180deg,#07142628,transparent 35%,#06101b80)');
 }
 document.body.dataset.scene=key;document.body.dataset.phase=screen;
}
function updateHeader(){document.body.classList.toggle('snowmode',mode==='snow');document.body.classList.toggle('teacher-mode',teacher);$('#teacher').setAttribute('aria-pressed',String(teacher));$('#teacher').textContent=teacher?'Репетитор: вкл.':'Режим репетитора';$('#reset').disabled=!mode;$('#switch').disabled=screen==='choice';$('#mapButton').hidden=!mode||screen==='map';$('#storyButton').hidden=!mode||screen==='intro'||screen==='map';$('#switch').hidden=screen==='map';let label=$('#teacher');label.title=teacher?'Выйти из просмотра без изменения прогресса ученика':'Свободный просмотр всех локаций и заданий';}
function setScreen(s,key){soundtrack?.setCue('');clearTransition();screen=s;bg(key);soundtrack?.selectScene(key);updateHeader();$('#app').className='screen screen-'+s;$('#app').replaceChildren();saveSession();window.scrollTo(0,0)}
function appendButton(parent,label,fn,cls='primary'){const b=mkbtn(label,fn,cls);parent.append(b);return b}
function crystalRow(n,total,charged=true){return '<div class="journey-crystals" aria-label="Кристаллы: '+n+' из '+total+'">'+Array.from({length:total},(_,j)=>j<n?charged?crystal(true):'<span class="crystal dormant" aria-hidden="true"><i></i></span>':crystal(false)).join('')+'</div>'}
const snowCount=s=>Math.min(5,Object.keys(s.collected||{}).filter(k=>+k<5&&s.collected[k]).length);
function routeCrystals(k,s){return k==='snow'?crystalRow(snowCount(s),5,!!s.charged):crystalRow(teacher?Math.min(Object.keys(s.effects||{}).length,6):Math.min(s.stage,6),6)}
function companion(){const r=route(),s=get(),n=mode==='snow'?snowCount(s):teacher?Math.min(Object.keys(s.effects||{}).length,6):s.stage,total=mode==='snow'?5:6;return '<div class="companion">'+art(mode,'companion-portrait')+'<div><b>'+r.name+'</b><small>Кристаллы '+n+' из '+total+(mode==='snow'&&n?' · '+(s.charged?'заряжены':'без энергии'):'')+'</small></div>'+routeCrystals(mode,s)+'</div>'}
function teacherStrip(){return teacher?'<div class="teacher-note">Свободный просмотр: прогресс ученика не изменяется</div>':''}
function home(){choose()}
function intro(){if(!mode){choose();return}const st=story.find(x=>x.actor===mode);setScreen('intro','winter');const app=$('#app');
 app.innerHTML='<section class="opening cinema-opening"><div class="cinema-title" aria-hidden="true"><span>Операция</span><strong>Новый год</strong></div><div class="cinema-hero">'+fullHero(st.actor,'opening-full')+'</div><div class="opening-dialog cinema-dialog"><div class="dialog-body"><div class="speaker">'+st.name+'</div><h1>'+st.title+'</h1><p>'+st.text+'</p><div class="opening-actions"></div></div></div></section>';
 let action=$('.opening-actions');appendButton(action,'Выбор персонажа',choose,'quiet');appendButton(action,'К карте путешествия',showMap);voiceCue('intro-'+st.actor,action);}

function choose(){mode=null;setScreen('choice','winter');const app=$('#app');app.innerHTML='<div class="choice-heading"><h1>Кому поможем?</h1><p>Выбери своего спутника. У каждого — своя дорога и своя миссия.</p></div>'+teacherStrip()+'<div class="hero-choices"></div>';const grid=$('.hero-choices');
 for(const k of ['frost','snow']){const r=routes[k],s=(teacher?previewState:state)[k],card=el('article','hero-choice '+k,'<div class="choice-portrait full-choice">'+fullHero(k)+'</div>'+'<div class="choice-copy"><h2>'+r.name+'</h2><h3>'+r.mission+'</h3><p>'+r.time+' · '+r.stages.length+' локаций'+'</p>'+routeCrystals(k,s)+'<div class="choice-actions"></div></div>');appendButton(card.querySelector('.choice-actions'),'Выбрать',()=>openRoute(k));card.addEventListener('click',e=>{if(!e.target.closest('button'))openRoute(k)});grid.append(card)}
 }
function openRoute(k){mode=lastMode=k;intro()}
function showMap(){if(!mode){choose();return}const r=route(),s=get(),total=r.stages.length;setScreen('map','winter');const app=$('#app');app.innerHTML='<section class="map-screen">'+teacherStrip()+'<div class="map-head"><div><h1>Карта путешествия</h1><p>'+(s.stage>=total?(mode==='snow'?'Все пять кристаллов заряжены! Пора зажечь ёлку.':'Все кристаллы собраны! Можно завершить миссию.'):teacher?'Выбирай любую локацию для просмотра.':'Следующая остановка подсвечена. Нажми на её номер.')+'</p></div>'+companion()+'</div><div class="map-layout"><div class="giant-map">'+art('map-'+mode,'giant-map-art')+'<svg class="map-trail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+mapCoords[mode].map(p=>p.join(',')).join(' ')+'" fill="none" stroke="#f9d08d" stroke-width="1" stroke-dasharray="2.3 1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><div class="map-pins"></div></div><div class="map-legend"><h2>'+r.mission+'</h2><div class="route-stops"></div><div class="map-final"></div></div></div></section>';
 const coords=mapCoords[mode];let pinList=$('.map-pins'),stops=$('.route-stops');
 const mapEntry=prepareArtwork('art/journey-map.webp');if(mapEntry.status==='ready'){const mapArt=$('.giant-map-art');mapEntry.img.className='decoded-map';mapEntry.img.alt='';mapArt.replaceChildren(mapEntry.img);mapArt.classList.add('decoded-map-holder')}
 r.stages.forEach((st,i)=>{let completed=mode==='snow'?(i===5?!!s.charged:!!s.collected?.[i]):teacher?!!s.effects?.[i]:i<s.stage,active=i===s.stage,can=teacher||active;const status=completed?'done':active?'active':'locked';let b=mkbtn('<span class="pin-number">'+(completed?'✓':i+1)+'</span><span class="pin-label">'+st.title+'</span>',()=>enterLocation(i),'journey-pin '+status+' label-'+labelSides[mode][i]);b.style.left=coords[i][0]+'%';b.style.top=coords[i][1]+'%';b.setAttribute('aria-label','Локация '+(i+1)+': '+st.title+(completed?' (пройдено)':can?'':' (закрыто)'));b.title=st.title;b.disabled=!can;pinList.append(b);let stop=mkbtn('<span class="stop-num">'+(completed&&!teacher?'✓':i+1)+'</span>'+art(sceneKeys[mode][i],'stop-art')+'<span>'+st.title+'</span>',()=>enterLocation(i),'route-stop '+status);stop.disabled=!can;stops.append(stop)});
 appendButton($('.map-final'),'В начало',choose,'quiet map-home');const finalBtn=appendButton($('.map-final'),mode==='snow'?'Зажечь главную ёлку':'Запустить волшебные сани',()=>final(),'primary');finalBtn.disabled=!(teacher||(s.stage>=total&&(mode!=='snow'||s.charged)));if(!teacher&&s.stage<total)finalBtn.title='Сначала собери все кристаллы.';}
function enterLocation(i){let r=route(),s=get();if(!teacher&&i!==s.stage)return;if(i<0||i>=r.stages.length)return;if(teacher){s.stage=i;save()}taskIndex=teacher?0:Math.max(0,r.stages[i].tasks.findIndex((_,j)=>!record(j).ok));if(i===5&&!s.twistSeen){showTwist(0);return}showLocationIntro()}
const twistLines=[['frost','Вот мы и собрали пять кристаллов! Пора запрягать оленей… Постой, сани всё ещё не взлетают. Неужели что-то забыли?'],['snow','Дедушка, посмотри! Шестой кристалл не потерялся. Он совсем погас — без его света сани не знают, куда лететь.'],['frost','Тогда нам нужно разбудить Полярную звезду в горной обсерватории. Она зарядит последний кристалл. Вперёд, это наше последнее испытание!']];
const snowTwistLines=[["snow","Все пять кристаллов собраны, но ни один не светится. Дедушка, как же нам вернуть им силу?"],["frost","Внученька, нужна Полярная звезда! Она отдаст свой свет всем пяти кристаллам. Разбудите её в горной обсерватории."],["snow","Тогда разбудим звезду вместе! Она зарядит наши кристаллы, и к полуночи вся площадь засияет."]];
function showTwist(i){setScreen('twist',mode==='snow'?'garland':'sleigh');const [actor,msg]=(mode==='snow'?snowTwistLines:twistLines)[i];const app=$('#app');app.innerHTML='<section class="twist-scene"><h1>'+(mode==='snow'?'Сила Полярной звезды':'Последний кристалл')+'</h1><div class="twist-heroes">'+fullHero('frost','twist-frost '+(actor==='frost'?'speaker-active':''))+fullHero('snow','twist-snow '+(actor==='snow'?'speaker-active':''))+'</div><div class="twist-dialog"><div class="speaker">'+(actor==='frost'?'Дед Мороз':'Снегурочка')+'</div><p>'+msg+'</p><div class="twist-actions"></div></div></section>';let a=$('.twist-actions');if(i>0)appendButton(a,'Предыдущая реплика',()=>showTwist(i-1),'quiet');appendButton(a,i===2?'В обсерваторию':'Далее',()=>{if(i<2)showTwist(i+1);else{get().twistSeen=true;save();showLocationIntro()}});appendButton(a,'К карте',showMap,'quiet');voiceCue(mode+'-twist-'+i,a)}
const nextLines={frost:['Теперь в лес! Нужно найти безопасную тропу к станции.','Тропа свободна. Нас ждёт поезд с подарками — скорее на станцию!','Поезд отправился. Но часы на башне стоят! Пойдём восстановим время.','Часы ожили! Теперь пора в мастерскую саней, проверим волшебную энергию.','Странно… Сани не взлетают! Снегурочка ждёт нас, надо узнать, что случилось.','Все кристаллы светятся! Возвращаемся к саням — пора в путь!'],snow:['Ключ пригодится в мастерской гирлянд. Сначала найдём дорогу к станции!','Тропа открыта! Пора отправить поезд с ёлочными украшениями.','Украшения доставлены. Пойдём в башню: нужно возобновить отсчёт до полуночи!','Часы запущены. Теперь золотым ключом откроем мастерскую гирлянд.','Гирлянды готовы, но звезда погасла. Дед Мороз ждёт нас у обсерватории.','Все кристаллы на месте! Пора на главную площадь.']};
function countSolved(){return route().stages[get().stage].tasks.filter((_,i)=>record(i).ok).length}
const sceneSurface={safe:'Код замка',woods:'Путевой указатель',train:'Состав поезда',clock:'Настройка часов',sleigh:'Энергия саней',garland:'Энергия гирлянд',polar:'Энергия звезды',gifts:'Этикетки подарков',bridge:'Ледяная дорожка',bakery:'Книга рецептов',mirrors:'Отражение дроби'};
function stageShell(phase){const r=route(),i=get().stage,st=r.stages[i],key=sceneKeys[mode][i],data=sceneData[key],total=st.tasks.length,count=countSolved();setScreen(phase,key);const app=$('#app');let visualCount=phase==='reward'?total:count;
 app.innerHTML='<section class="location world-stage stage-'+key+'">'+teacherStrip()+'<div class="location-top"><div class="location-title"><h1>'+st.title+'</h1></div><div class="world-hud">'+companion()+'<div class="world-controls"></div></div></div><div class="location-layout"><div class="location-visual '+(phase==='reward'?'revealed':'')+' object-'+key+'"><div class="object-visual">'+objectMarkup(key,visualCount,total,phase==='reward')+sparks()+'</div><div class="visual-caption">'+(phase==='reward'?(mode==='snow'&&key==='garland'?'Механизм исправен':data.after):data.before)+'</div><div class="visual-progress"><div class="object-meter"><i style="width:'+100*visualCount/total+'%"></i></div><span>'+visualCount+' из '+total+'</span></div></div><div class="location-panel surface-'+key+'"><div class="surface-name">'+sceneSurface[key]+'</div><div class="surface-content"></div></div></div><div class="world-motes" aria-hidden="true">'+sparks()+'</div></section>';
 const plane=el('div','scene-plane plane-'+key);plane.innerHTML=sceneOverlay(key,visualCount,total,phase);app.append(plane);const controls=$('.world-controls');appendButton(controls,'Карта',showMap,'quiet world-map');appendButton(controls,'Персонажи',choose,'quiet');appendButton(controls,'Предыстория',intro,'quiet');appendButton(controls,teacher?'Репетитор: вкл.':'Репетитор',toggleTeacher,'quiet world-teacher');appendButton(controls,'На весь экран',enterFull,'quiet world-full');appendButton(controls,soundEnabled?'Звук вкл.':'Звук выкл.',()=>{$('#sound').onclick();$('.world-sound').textContent=soundEnabled?'Звук вкл.':'Звук выкл.'},'quiet world-sound');
 appendButton(controls,musicPlaying?'Музыка: вкл.':'Музыка: выкл.',toggleMusic,'quiet world-music');if(soundtrack?.hasVoice){appendButton(controls,'Голоса',()=>soundtrack.toggleVoice(),'quiet world-voice');soundtrack.voiceUI()}
 return {r,i,st,key,data,total,count,panel:$('.surface-content')};}
function characterMessage(text){return '<div class="mission-dialog">'+art(mode,'mission-portrait')+'<div><div class="speaker">'+route().name+'</div><p>'+text+'</p></div></div>'}
function showLocationIntro(){let {st,panel,total,count}=stageShell('location-intro');panel.innerHTML=''+characterMessage(st.story)+'<div class="panel-actions"></div>';let actions=panel.querySelector('.panel-actions');appendButton(actions,'К карте',showMap,'quiet');appendButton(actions,count===total&&!teacher?'Завершить испытание':'Начать испытание',()=>{if(!teacher&&count===total){if(effectDone())showReward();else showActivation()}else{if(!teacher){let j=st.tasks.findIndex((_,n)=>!record(n).ok);taskIndex=Math.max(0,j)}showTask()}});voiceCue(mode+'-location-'+get().stage,actions)}
const snowActions=['Открой сейф','Зажги фонари','Отправь поезд','Запусти часы','Почини гирлянды','Зажги Полярную звезду'];
function showTask(){const {st,total,panel}=stageShell('task');if(taskIndex>=total){showActivation();return}if(!teacher&&record(taskIndex).ok){let j=st.tasks.findIndex((_,i)=>!record(i).ok);if(j<0){showActivation();return}taskIndex=j}
 panel.innerHTML='<div class="task-top"><span class="panel-label">Задание '+(taskIndex+1)+' из '+total+'</span><div class="question-dots">'+st.tasks.map((_,i)=>'<span class="'+(record(i).ok?'done':i===taskIndex?'active':'')+'"></span>').join('')+'</div></div><div class="single-task"></div><div class="task-nav"></div>';
 renderTask(st.tasks[taskIndex],taskIndex,panel.querySelector('.single-task'));let nav=panel.querySelector('.task-nav');if(teacher){const prev=appendButton(nav,'Предыдущее',()=>{taskIndex--;showTask()},'quiet');prev.disabled=taskIndex===0;appendButton(nav,'Показать ответ',()=>showTeacherAnswer(st.tasks[taskIndex]),'quiet');appendButton(nav,taskIndex===total-1?(mode==='snow'?snowActions[get().stage]:'К механизму'):'Следующее',()=>{taskIndex++;showTask()},'primary');let jump=el('div','teacher-jump');st.tasks.forEach((_,j)=>{let b=appendButton(jump,String(j+1),()=>{taskIndex=j;showTask()},j===taskIndex?'primary':'quiet');b.setAttribute('aria-label','Задание '+(j+1))});panel.append(jump)}else if(record(taskIndex).ok){appendButton(nav,'Далее',advanceTask)}}
function showTeacherAnswer(t){const card=$('.single-task .task');if(!card)return;let box=card.querySelector('.teacher-answer');if(box){box.remove();return}let a=t.answer,out='';const format=x=>Array.isArray(x)?math(F(x[0],x[1])):String(x);
 if(t.type==='fraction'){if(t.prompt.includes('Выдели целую часть'))out=math(M(Math.floor(a[0]/a[1]),a[0]%a[1],a[1]));else if(a[0]%a[1]===0)out=String(a[0]/a[1]);else if(a[0]>a[1]&&!t.prompt.includes('неправильной дробью'))out=math(M(Math.floor(a[0]/a[1]),a[0]%a[1],a[1]));else out=format(a);}else if(t.type==='single')out=a;else if(t.type==='multi'||t.type==='order')out=a.map(j=>t.options[j]).join(' · ');else if(t.type==='line-read')out=a.map((x,i)=>['A','B','C'][i]+' = '+format(x)).join('; ');else if(t.type==='line-place')out=math(F(a,t.div));else if(t.type==='chain')out='Множители: '+a[0]+' и '+a[2]+'; '+math(F(3,11)+' = '+F(a[1],44)+' = '+F(21,a[3]));else if(t.type==='mirror')out='Множитель: '+a[0]+'; '+math(F(a[1],a[2]));else if(t.type==='common')out='Знаменатель: '+a[0]+'; множители: '+a[1]+' и '+a[2]+'; '+math(F(a[3],a[0]))+' и '+math(F(a[4],a[0]));
 card.append(el('div','teacher-answer','Ответ: '+out))}
function reward(){if(screen!=='task')return;const solved=countSolved(),total=route().stages[get().stage].tasks.length;const key=sceneKeys[mode][get().stage];const vis=$('.location-visual');if(vis){vis.querySelector('.object-visual').innerHTML=objectMarkup(key,solved,total,false)+sparks();vis.classList.add('just-solved');const plane=$('.scene-plane');if(plane)plane.innerHTML=sceneOverlay(key,solved,total,'task');vis.querySelector('.object-meter i').style.width=100*solved/total+'%';vis.querySelector('.visual-progress span').textContent=solved+' из '+total;}
 $('.question-dots')?.children[taskIndex]?.classList.add('done');let v=renderVersion;const task=$('.single-task .task');if(task)task.classList.add('solved-transition');clearTimeout(transitionTimer);transitionTimer=setTimeout(()=>{if(v===renderVersion&&screen==='task')advanceTask()},900);}
function advanceTask(){if(teacher){taskIndex++;showTask();return}let st=route().stages[get().stage];let j=st.tasks.findIndex((_,i)=>!record(i).ok);if(j===-1){showActivation()}else{taskIndex=j;showTask()}}
function showActivation(){const {panel,data,st}=stageShell('activation');panel.innerHTML='<h2>'+(teacher?'Механизм готов к просмотру':'Все загадки разгаданы!')+'</h2>'+characterMessage(mode==='snow'?"Теперь активируй механизм. Посмотрим, что произойдёт!":'Теперь активируй механизм. Кристалл совсем близко!')+'<div class="panel-actions"></div>';appendButton(panel.querySelector('.panel-actions'),(mode==='snow'?snowActions[get().stage]:data.action),()=>{const trigger=panel.querySelector('.panel-actions .primary');if(trigger)trigger.disabled=true;get().effects??={};get().effects[get().stage]=true;save();playEffect('open',sceneKeys[mode][get().stage]);showReward()});voiceCue(mode+'-activate',panel.querySelector('.panel-actions'));}

function snowDormant(){return '<span class="crystal dormant" aria-hidden="true"><i></i></span>'}
function snowCollect(i,src,after){
 const s=get(),v=renderVersion;s.collected??={};s.collected[i]=true;s.stage=Math.min(i+1,6);save();playEffect('crystal');
 let target=$('.companion .journey-crystals'),done=false;function finish(){if(done)return;done=true;if(v!==renderVersion||mode!=='snow')return;const c=$('.companion');if(c){const n=el('div','',companion()).firstElementChild;c.replaceWith(n)}after()}
 if(!src||!target||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finish();return}
 const a=src.getBoundingClientRect(),b=target.getBoundingClientRect(),fly=el('div','flying-crystal dormant-flight',snowDormant());fly.style.left=(a.left+a.width/2)+'px';fly.style.top=(a.top+a.height/2)+'px';document.body.append(fly);src.style.visibility='hidden';
 const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
 if(!fly.animate){fly.remove();finish();return}const anim=fly.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+dx*.45+'px),calc(-50% + '+(dy*.45-65)+'px)) scale(1.25)',opacity:1,offset:.46},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.25)',opacity:.2}],{duration:900,easing:'cubic-bezier(.3,.15,.4,1)',fill:'forwards'});const end=()=>{fly.remove();finish()};anim.onfinish=end;setTimeout(end,1350);
}
function showSnowReward(){
 const i=get().stage,{panel,st,key}=stageShell('reward'),app=$('#app');
 if(i===1){
  app.classList.add('snow-search');const msg=el('div','forest-instruction','<p>'+st.reward+'</p>');app.append(msg);
  const hidden=mkbtn(snowDormant(),()=>{hidden.disabled=true;snowCollect(i,hidden.querySelector('.crystal'),()=>{hidden.remove();msg.innerHTML='<p>'+"Отлично, второй кристалл найден! Теперь поспешим на станцию: следующий оказался среди ёлочных украшений."+'</p>';appendButton(msg,'К карте',showMap);voiceCue('snow-found',msg)})},'hidden-crystal');hidden.setAttribute('aria-label','Найденный в снегу кристалл');app.append(hidden);voiceCue('snow-reward-1',msg);return
 }
 if(i===5){
  const s=get();if(teacher){s.collected={0:true,1:true,2:true,3:true,4:true};save()}
  app.classList.add('snow-charge');const charge=el('div','charge-display','<div class="charge-star" aria-hidden="true">✦</div><div class="charge-crystals">'+Array.from({length:5},(_,k)=>'<div class="charge-gem" style="--delay:'+(.5+k*.37)+'s"><span class="charge-ray"></span>'+snowDormant()+'</div>').join('')+'</div><p class="charge-status" aria-live="polite">Звезда возвращает силу кристаллам…</p>');app.append(charge);
  panel.innerHTML='<h2>Сила Полярной звезды</h2>'+characterMessage(st.reward)+'<div class="panel-actions"></div>';let next=appendButton(panel.querySelector('.panel-actions'),'На главную площадь',()=>{s.stage=6;save();showThanks()});next.disabled=true;const v=renderVersion;
  function charged(){if(v!==renderVersion||mode!=='snow')return;s.charged=true;save();charge.classList.add('fully-charged');charge.querySelector('.charge-status').textContent='Все 5 кристаллов заряжены!';const c=$('.companion');if(c)c.replaceWith(el('div','',companion()).firstElementChild);next.disabled=false;playEffect('crystal')}
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;charge.querySelectorAll('.charge-gem').forEach((gem,k)=>setTimeout(()=>{if(v===renderVersion)gem.classList.add('energized')},reduced?0:1000+k*380));setTimeout(charged,reduced?30:3000);voiceCue('snow-reward-5',panel);return
 }
 const host=key==='safe'?$('.scene-plane'):$('.object-visual');host.append(el('div','reward-crystal world-crystal '+(key==='safe'?'safe-crystal':''),snowDormant()+(key==='safe'?'<i class="gold-key" aria-label="Золотой ключ"></i>':'')));
 if(i===4)app.classList.add('garland-test');
 panel.innerHTML='<h2>Кристалл найден!</h2>'+characterMessage(st.reward)+'<div class="panel-actions"></div>';let button=appendButton(panel.querySelector('.panel-actions'),'Забрать кристалл и вернуться на карту',()=>{button.disabled=true;snowCollect(i,$('.reward-crystal .crystal'),showMap)});voiceCue('snow-reward-'+i,panel);
}

function showReward(){if(mode==='snow'){showSnowReward();return}const {panel,st,key}=stageShell('reward');(key==='safe'?$('.scene-plane'):$('.object-visual')).append(el('div','reward-crystal world-crystal '+(key==='safe'?'safe-crystal':''),crystal(true)+(key==='safe'&&mode==='snow'?'<i class="gold-key" aria-label="Золотой ключ"></i>':'')));panel.innerHTML='<h2>'+(get().stage===5?'Кристалл пробуждён!':'Кристалл найден!')+'</h2>'+characterMessage(st.reward)+'<p class="next-mission">'+nextLines[mode][get().stage]+'</p><div class="panel-actions"></div>';let button=appendButton(panel.querySelector('.panel-actions'),get().stage===route().stages.length-1?'Забрать последний кристалл':'Забрать кристалл и вернуться на карту',()=>{button.disabled=true;const collectedMode=mode,collectedTeacher=teacher;get().stage=Math.min(get().stage+1,route().stages.length);save();playEffect('crystal');const v=renderVersion,src=$('.reward-crystal .crystal'),target=$('.companion-portrait');let finished=false;function finish(){if(finished)return;finished=true;if(v!==renderVersion||mode!==collectedMode||teacher!==collectedTeacher)return;if(get().stage===route().stages.length&&!get().thanksSeen){showThanks()}else showMap()}if(!src?.getBoundingClientRect||!target?.getBoundingClientRect||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finish();return}const a=src.getBoundingClientRect(),b=target.getBoundingClientRect();const flying=el('div','flying-crystal',crystal(true));flying.style.left=(a.left+a.width/2)+'px';flying.style.top=(a.top+a.height/2)+'px';document.body.append(flying);src.style.visibility='hidden';const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;if(!flying.animate){flying.remove();finish();return}const anim=flying.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+dx*.45+'px),calc(-50% + '+(dy*.45-65)+'px)) scale(1.25)',opacity:1,offset:.46},{transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.25)',opacity:.2}],{duration:900,easing:'cubic-bezier(.3,.15,.4,1)',fill:'forwards'});const done=()=>{flying.remove();if(v!==renderVersion)return;target.classList.add('crystal-arrived');setTimeout(finish,260)};anim.onfinish=done;setTimeout(()=>{if(!finished&&v===renderVersion){flying.remove();finish()}},1350)});voiceCue(mode+'-reward-'+get().stage,panel.querySelector('.panel-actions'));}
function showThanks(){setScreen('twist',mode==='snow'?'tree-dark':'sleigh');const isSnow=mode==='snow';const app=$('#app');app.innerHTML='<section class="twist-scene thanks-scene"><h1>'+ (isSnow?'Праздник возвращается!':'Пора в дорогу!')+'</h1><div class="twist-heroes">'+fullHero(mode,'speaker-active thanks-hero')+'</div><div class="twist-dialog"><div class="speaker">'+route().name+'</div><p>'+(isSnow?"Спасибо тебе! Мы нашли пять кристаллов, починили механизмы и вернули им силу звезды. Осталось установить звезду на ёлку, чтобы огоньки засияли!":'Большое спасибо, мой юный помощник! Все шесть кристаллов собраны, сани снова полны энергии. Теперь я успею развезти подарки. Давай запустим сани!')+'</p><div class="twist-actions"></div></div></section>';let a=$('.twist-actions');appendButton(a,isSnow?'На главную площадь':'К волшебным саням',()=>{get().thanksSeen=true;save();final()});appendButton(a,'К карте',()=>{get().thanksSeen=true;save();showMap()},'quiet');voiceCue(mode+'-thanks',a)}
function final(){let r=route(),s=get(),isSnow=mode==='snow';if(!teacher&&(s.stage<r.stages.length||(isSnow&&!s.charged))){showMap();return}if(teacher&&isSnow&&!s.charged){s.collected={0:true,1:true,2:true,3:true,4:true};s.charged=true;s.stage=6;save()}if(!s.launched&&!s.thanksSeen){showThanks();return}setScreen('final',s.launched?(isSnow?'final-snow':'final-frost'):(isSnow?'tree-dark':'sleigh'));let app=$('#app');app.innerHTML='<section class="final final-cinematic '+(s.launched?'celebration':'ready')+' '+(isSnow?'snow-finale':'frost-finale')+'">'+teacherStrip()+'<div class="final-copy">'+(isSnow?crystalRow(5,5,true):crystalRow(r.stages.length,r.stages.length))+'<h1>'+(s.launched?'Новый год спасён!':isSnow?'Звезда восстановлена!':'Сани готовы к вылету!')+'</h1><p id="finaltext">'+(s.launched?(isSnow?'Главная ёлка снова сияет. Праздник начался!':'Полярная звезда осветила путь. Подарки обязательно доберутся до детей!'):(isSnow?'Установи звезду на верхушку ёлки и верни свет деревне.':'Все кристаллы на месте. Время отправляться!'))+'</p></div>'+(!s.launched&&isSnow?'<div class="tree-star-install"><span class="install-star">✦</span></div>':'')+(s.launched&&!isSnow?'<div class="final-flight"><img class="final-reindeer" src="art/flying-sleigh.webp" alt="Дед Мороз летит на санях с оленями"></div>':'')+(s.launched&&isSnow?fullHero('snow','final-snow-hero'):'')+(s.launched?'<div class="final-twinkles">'+sparks()+'</div>':'')+'<div class="actions final-buttons" id="finalActions"></div></section>';let a=$('#finalActions');appendButton(a,'К карте',showMap,'quiet');appendButton(a,'Предыстория',intro,'quiet');if(!s.launched)appendButton(a,isSnow?'Установить звезду и зажечь ёлку':'Запустить сани',()=>{s.launched=true;save();playEffect('crystal');if(isSnow){const v=renderVersion;$('.tree-star-install')?.classList.add('installing');$('#finalActions').querySelectorAll('button').forEach(b=>b.disabled=true);setTimeout(()=>{if(v===renderVersion)final()},1150)}else final()});else{appendButton(a,'Повторить финал',()=>{s.launched=false;s.thanksSeen=false;save();final()},'quiet');appendButton(a,'Выбрать персонажа',choose);soundtrack?.celebrate()}voiceCue(mode+'-final-'+(s.launched?'done':'ready'),a)}
// Every scene is committed only after its artwork is decoded. A newer navigation invalidates a pending one.
const stageBackdrop=phase=>()=>sceneAsset(sceneKeys[mode][get().stage],phase);
intro=readyScene(intro,()=>sceneAsset('winter','intro'));
choose=readyScene(choose,()=>sceneAsset('winter','choice'));
showMap=readyScene(showMap,()=> 'art/journey-map.webp');
showLocationIntro=readyScene(showLocationIntro,stageBackdrop('location-intro'));
showTask=readyScene(showTask,stageBackdrop('task'));
showActivation=readyScene(showActivation,stageBackdrop('activation'));
showReward=readyScene(showReward,stageBackdrop('reward'));
showTwist=readyScene(showTwist,()=>sceneAsset(mode==='snow'?'garland':'sleigh','twist'));
showThanks=readyScene(showThanks,()=>sceneAsset(mode==='snow'?'tree-dark':'sleigh','twist'));
final=readyScene(final,()=>sceneAsset(get().launched?(mode==='snow'?'final-snow':'final-frost'):(mode==='snow'?'tree-dark':'sleigh'),'final'));
 // Start with the map and safe, then warm the rest of the route artwork in the background.
for(const path of ['winter.webp','art/journey-map.webp','art/world-safe.webp','art/safe-open.webp','art/woods-dark.webp','art/woods.webp','art/train-empty.webp','art/clock-wide.webp','art/world-sleigh.webp','art/world-garland.webp','art/polar-wide.webp','art/sleigh.webp','art/tree-dark.webp','art/tree-lit.webp','art/final-sky.webp','art/flying-sleigh.webp','art/full-frost.webp','art/full-snow.webp','art/train-sprite.webp','art/train-aligned.webp'])prepareArtwork(path);
function toggleTeacher(){teacher=!teacher;if(mode)showMap();else choose()}
$('#teacher').onclick=toggleTeacher;$('#home').onclick=home;$('#switch').onclick=choose;$('#mapButton').onclick=showMap;$('#storyButton').onclick=intro;
$('#reset').onclick=()=>{if(mode)$('#resetDialog').showModal()};$('#cancelReset').onclick=()=>$('#resetDialog').close();$('#confirmReset').onclick=()=>{if(!mode)return;(teacher?previewState:state)[mode]=blank();save();$('#resetDialog').close();showMap()};
for(let i=0;i<32;i++){const f=el('span','flake','❄');f.style.cssText='left:'+(i*37%100)+'%;font-size:'+(9+i%9)+'px;animation-duration:'+(9+i%10)+'s;animation-delay:-'+(i*.9)+'s';$('.snowfall').append(f)}
home();

} catch (error) {
  console.error('Ошибка запуска новогодней игры:', error);
  const app = document.getElementById('app');
  if (app) {
    const dialog = app.querySelector('.dialog-body');
    if (dialog) {
      const p = dialog.querySelector('p');
      if (p) p.textContent = 'Игра не смогла загрузиться. Нажмите «Обновить игру», чтобы повторить запуск.';
    } else {
      app.innerHTML = '<section class="opening"><div class="opening-dialog"><div class="dialog-body"><h1>Игра не загрузилась</h1><p>Обновите страницу и попробуйте ещё раз.</p><a href="?v=8">Обновить игру</a></div></div></section>';
    }
  }
}
})();
