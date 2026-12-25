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

let musicPlaying=false, musicTrack=null;
function refreshMusic(){const label=musicPlaying?'Музыка: вкл.':'Музыка: выкл.';for(const b of document.querySelectorAll('#music,.world-music')){b.textContent=label;b.setAttribute('aria-pressed',String(musicPlaying))}}
function toggleMusic(){if(musicPlaying){musicTrack?.pause();musicPlaying=false;refreshMusic();return}try{musicTrack??=new window.Audio('winter-music.mp3');musicTrack.loop=true;musicTrack.volume=.16;const attempt=musicTrack.play();musicPlaying=true;refreshMusic();attempt?.catch(()=>{musicPlaying=false;refreshMusic()})}catch{musicPlaying=false;refreshMusic()}}
document.querySelector('#music').onclick=toggleMusic;
