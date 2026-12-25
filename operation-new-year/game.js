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
snow:{name:'Снегурочка',icon:'❄️',time:'15–20 минут',mission:'Зажечь ёлку на главной площади',intro:'Буря погасила главную ёлку. Нужно восстановить шесть кристаллов праздничного света, чтобы деревня встретила Новый год.',stages:[
stage('🔐','Секретный склад','В сейфе хранится золотой ключ от механизма главной ёлки и первый кристалл. Восстанови код, и мы сможем открыть мастерскую.','Замок открыт! Забираем ключ и первый кристалл. Теперь у нас есть доступ к механизму ёлки.',[
multi('Из предложенных чисел выбери все x, при которых дробь '+math(F('x',7))+' неправильная, но меньше 2.',['5','7','9','13','14','15'],[1,2,3]),
single('В коробке 24 ёлочные игрушки. '+math(F(3,8))+' всех игрушек — серебряные. Сколько серебряных игрушек?',9),
single('Восстанови число: '+math(F('□',9)+' = 2'),18)]),
stage('🌲','Заснеженный лес','Буря погасила фонари. Без света не найти дорогу к станции. Восстанови координаты ориентиров.','Тропа освещена! Второй кристалл найден у последнего фонаря.',[
line('Запиши координаты точек A, B и C в виде дроби или смешанного числа.',4,3,{3:'A',5:'B',10:'C'},[[3,4],[5,4],[5,2]]),
place('Отметь на прямой точку '+math(F(7,4))+'.',4,3,7),
place('Отметь на прямой точку '+math(M(2,1,4))+'.',4,3,9)]),
stage('🚂','Поезд украшений','На станции ждут вагоны с игрушками для главной ёлки. Расставь состав правильно, чтобы поезд доставил украшения на площадь.','Поезд с украшениями отправился! Третий кристалл у нас.',[
order('Нажимай на вагоны в порядке возрастания.',[math(F(11,8)),math(F(5,8)),math(F(17,8)),math(F(9,8))],[1,3,0,2]),
frac('Выдели целую часть: '+math(F(23,6))+'.',23,6),
frac('Представь '+math(M(3,4,7))+' неправильной дробью.',25,7)]),
stage('🕰️','Башня часов','Ёлка должна зажечься с последним ударом часов. Но часы остановились! Восстанови равные дроби: меняем их вид, не меняя значения.','Часы снова идут! Четвёртый кристалл восстановлен — отсчёт до полуночи продолжился.',[
mirror(4,7,20,35,5),{...mirror(5,8,15,24,3),showD:false},mirror(7,12,28,48,4)]),
stage('✨','Мастерская волшебных гирлянд','Мы открыли мастерскую золотым ключом. После бури гирлянды ёлки не получают энергию. Восстанови её запас, чтобы зажечь все лампочки.','Все гирлянды восстановлены! Пятый кристалл сияет. Но звезда для верхушки ещё не светится.',[
frac('Вычисли: '+math(F(7,12)+' + '+F(8,12)),15,12),
frac('Вычисли: '+math(M(2,5,8)+' + '+M(1,7,8)),36,8),
frac('Вычисли: '+math(M(5,2,9)+' − '+M(2,7,9)),22,9)]),
stage('🌟','Тайна Полярной звезды','В обсерватории хранится волшебная звезда для вершины ёлки. Дед Мороз поможет её пробудить, но нужны точные вычисления.','Звезда пробудилась! Все шесть кристаллов собраны. Теперь можно зажечь главную ёлку.',[
{...mirror(3,11,12,44,4),showD:false},
single('Два равных запаса света обозначены дробями '+math(F(5,9)+' и '+F('□',63))+'. Найди пропущенный числитель.',35),
frac('Звезда получила '+math(F(5,16))+' энергии, затем ещё '+math(F(7,16))+'. Какую часть всего запаса осталось восстановить?',4,16)])]},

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
function blank(){return {stage:0,answers:{},effects:{},launched:false,twistSeen:false,thanksSeen:false}}
function loadJSON(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function normalizeProgress(x,k){if(!x||typeof x!=='object')return blank();const total=routes[k].stages.length;return {...blank(),...x,stage:Math.max(0,Math.min(total,Number.isInteger(x.stage)?x.stage:0)),answers:x.answers&&typeof x.answers==='object'?x.answers:{},effects:x.effects&&typeof x.effects==='object'?x.effects:{}}}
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
 if(t.type==='fraction'){const a=fromFields(v);if(!eq(a,t.answer))return false;if(t.prompt.includes('неправильной дробью'))return !String(v[0]).trim()&&+v[1]>=+v[2];if(t.prompt.includes('Выдели целую часть'))return +v[0]>0&&+v[1]>0&&+v[1]<+v[2];return true}
 if(t.type==='single')return /^\d+$/.test(String(v).trim())&&Number(v)===t.answer;
 if(t.type==='multi')return same([...v].sort((a,b)=>a-b),t.answer);
 if(t.type==='order')return same(v,t.answer);
 if(t.type==='line-place')return v===t.answer;
 if(t.type==='line-read')return Array.isArray(v)&&v.length===3&&v.every((x,j)=>eq(Array.isArray(x)?fromFields(x):parseFraction(x),t.answer[j]));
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
 const wrap=el('div','linewrap'),nl=el('div','numberline');let selected=rec.value;for(let j=0;j<=t.div*t.max;j++){let tick=t.type==='line-place'?mkbtn('',()=>{selected=j;remember();nl.querySelectorAll('.tick').forEach((x,k)=>x.classList.toggle('selected',k===j))},'tick'):el('div','tick');tick.classList.toggle('integer',j%t.div===0);tick.classList.toggle('selected',t.type==='line-place'&&selected===j);tick.innerHTML='<span class="mark"></span>'+(j%t.div===0?'<span class="label">'+j/t.div+'</span>':'')+(t.points?.[j]?'<span class="point">'+t.points[j]+'</span>':'');if(tick.tagName==='BUTTON'){tick.setAttribute('aria-label','Деление '+j+' от нуля');controls.push(tick)}nl.append(tick)}wrap.append(nl);card.append(wrap);
 if(t.type==='line-place'){readValue=()=>selected}
 else{const v=Array.isArray(rec.value)?rec.value:[],cr=el('div','coords coordinate-fractions');
 function oldParts(x){if(Array.isArray(x))return x;let m=String(x??'').match(/^(?:(\d+) )?(\d+)\/(\d+)$/);if(m)return [m[1]||'',m[2],m[3]];return /^\d+$/.test(String(x??''))?[String(x),'','']:['','','']}
 const fields=['A','B','C'].map((l,j)=>{const val=oldParts(v[j]),label=el('div','coordinate-answer'),w=field(val[0],'Точка '+l+': целая часть','answhole'),n=field(val[1],'Точка '+l+': числитель'),d=field(val[2],'Точка '+l+': знаменатель');w.placeholder='цел.';n.placeholder='числ.';d.placeholder='знам.';let f=el('div','fracinputs');f.append(n,d);label.append(el('span','coordinate-label',l+' ='),w,f);cr.append(label);return [w,n,d]});body.append(cr);readValue=()=>fields.map(xs=>xs.map(x=>x.value));card.append(el('p','answer-caption','Запиши дробь или смешанное число. Целую часть заполняй только при необходимости.'))}

 }else if(t.type==='mirror'){
 let v=rec.value||['','',''];const m=field(v[0],'Дополнительный множитель'),n=field(v[1],'Новый числитель'),d=field(v[2],'Новый знаменатель');let group=el('div','mirror');group.innerHTML='<span class="math big">'+F(t.a,t.b)+'</span>';let mb=el('span','mulblock');mb.append(el('span','','╲'),m);group.append(mb,el('span','math big','='));let fi=el('div','fracinputs');if(t.showD){fi.append(n,el('span','math',String(t.d)));d.value=t.d}else{fi.append(el('span','math',String(t.c)),d);n.value=t.c}group.append(fi);body.append(group);readValue=()=>[m.value,n.value,d.value];
 }else if(t.type==='common'){
 let v=rec.value||['','','','',''],den=field(v[0],'Общий знаменатель'),m1=field(v[1],'Дополнительный множитель первой дроби'),m2=field(v[2],'Дополнительный множитель второй дроби'),n1=field(v[3],'Новый числитель первой дроби'),n2=field(v[4],'Новый числитель второй дроби');
 let panel=el('div','common-workbench'),label=el('label','common-den','Наименьший общий знаменатель');den.placeholder='?';label.append(den);panel.append(label);
 const eqs=el('div','common-equations');const denominatorLabels=[];
 for(const [a,b,m,n] of [[t.a,t.b,m1,n1],[t.c,t.d,m2,n2]]){let row=el('div','common-equation'),start=el('span','math big',F(a,b)),mb=el('span','mulblock');m.placeholder='?';n.placeholder='?';mb.append(el('span','','╲'),m);let f=el('div','fracinputs'),d=el('span','math shared-den',den.value||'?');denominatorLabels.push(d);f.append(n,d);row.append(start,mb,el('span','math big','='),f);eqs.append(row)}panel.append(eqs);body.append(panel);
 den.addEventListener('input',()=>denominatorLabels.forEach(d=>d.textContent=den.value||'?'));readValue=()=>[den.value,m1.value,m2.value,n1.value,n2.value];

 }
 const fb=el('div','feedback'+(rec.ok?' ok':''),rec.ok?'✓ Верно!':'');fb.setAttribute('aria-live','polite');const check=mkbtn(rec.ok?'✓ Проверено':'Проверить',()=>{if(rec.ok)return;const v=readValue();rec.value=v;const good=validate(t,v);rec.ok=good;save();fb.textContent=good?'✓ Верно!':'Пока не получилось. Проверь ответ и попробуй ещё раз.';fb.classList.toggle('ok',good);card.classList.toggle('correct',good);card.classList.toggle('wrong',!good);if(good){playEffect('check');check.textContent='✓ Проверено';check.disabled=true;card.querySelectorAll('input,button').forEach(e=>e.disabled=true);reward()}},'check');check.disabled=rec.ok;controls.forEach(e=>{e.disabled=rec.ok;e.addEventListener('input',remember);e.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();check.click()}})});body.append(check);card.append(body,fb);parent.append(card);
}
