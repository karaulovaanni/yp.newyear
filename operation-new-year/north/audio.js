/* Holiday melodies: Jingle Bells, The Blue Book of Favorite Songs (1928), p.120;
   Deck the Hall, Welsh Melodies with Welsh and English Poetry vol.2 (1862).
   New instrumental rendering, not commercial recordings. */
const AudioFX=(()=>{
let ctx,started=false,player=null,timer=null,scene=-1,quiet=false,vol={music:.17,fx:.42};
try{Object.assign(vol,JSON.parse(localStorage.getItem('north-audio-v1')||'{}'))}catch{}
const save=()=>localStorage.setItem('north-audio-v1',JSON.stringify(vol));
function init(){ctx??=new (window.AudioContext||window.webkitAudioContext)();ctx.resume().catch(()=>{});started=true}
function tone(f,t,d,g=.15,kind='sine'){if(!ctx||!g)return;const o=ctx.createOscillator(),a=ctx.createGain();o.type=kind;o.frequency.value=f;a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(Math.max(.0001,g),t+.02);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(ctx.destination);o.start(t);o.stop(t+d+.03)}
function noise(d,g=.15,filter=800){if(!ctx||!g)return;const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*d),ctx.sampleRate),p=b.getChannelData(0);for(let i=0;i<p.length;i++)p[i]=Math.random()*2-1;const s=ctx.createBufferSource(),a=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=b;f.type='lowpass';f.frequency.value=filter;a.gain.setValueAtTime(g,ctx.currentTime);a.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+d);s.connect(f).connect(a).connect(ctx.destination);s.start()}
const fx=(name='click')=>{if(!started)init();const g=vol.fx*.23,t=ctx.currentTime;if(!g)return;switch(name){case 'ok':tone(880,t,.15,g);tone(1320,t+.09,.3,g*.8);break;case 'wrong':tone(200,t,.17,g*.6,'triangle');break;case 'bag':noise(.3,g*.7,1550);break;case 'radio':noise(.5,g*.65,2400);tone(430,t+.06,.1,g*.5);break;case 'ice':noise(.7,g,6000);tone(140,t,.25,g*.4);break;case 'train':noise(1.3,g,400);tone(80,t,1.3,g*.4,'triangle');break;case 'safe':tone(180,t,.25,g,'triangle');noise(.25,g,2900);break;case 'mirror':tone(1200,t,.45,g*.6);tone(1580,t+.06,.5,g*.3);break;case 'alarm':tone(660,t,.3,g,'triangle');tone(490,t+.35,.35,g,'triangle');break;case 'final':for(let i=0;i<5;i++)tone([523,659,784,1047,1319][i],t+i*.14,.55,g*.7);break;default:noise(.09,g*.7,1700);tone(450,t,.06,g*.4,'triangle');}};
const midi=n=>440*2**((n-69)/12);
const jingle=[[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[64,1],[62,1],[62,1],[64,1],[62,2],[67,2],[64,1],[64,1],[64,2],[64,1],[64,1],[64,2],[64,1],[67,1],[60,1.5],[62,.5],[64,4],[65,1],[65,1],[65,1.5],[65,.5],[65,1],[64,1],[64,1],[64,.5],[64,.5],[67,1],[67,1],[65,1],[62,1],[60,4]];
const deck=[[67,1.5],[65,.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,.5],[64,.5],[65,.5],[62,.5],[64,1.5],[62,.5],[60,1],[59,1],[60,2],[67,1.5],[65,.5],[64,1],[62,1],[60,1],[62,1],[64,1],[60,1],[62,.5],[64,.5],[65,.5],[62,.5],[64,1.5],[62,.5],[60,1],[59,1],[60,2]];
let notes=[];
function stopNotes(){clearTimeout(timer);timer=null;for(const o of notes){try{o.stop()}catch{}}notes=[]}
function bell(n,t,d){const o=ctx.createOscillator(),a=ctx.createGain();o.frequency.value=midi(n);o.type='sine';a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(Math.max(.0001,vol.music*(quiet?.085:.18)),t+.025);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a).connect(ctx.destination);o.start(t);o.stop(t+d+.02);notes.push(o)}
function carol(seq,beat){if(!started||!vol.music||document.hidden)return;let t=ctx.currentTime+.05;for(const [n,d] of seq){bell(n,t,Math.min(.6,d*beat+.07));t+=d*beat}timer=setTimeout(()=>{notes=[];carol(seq,beat)},(t-ctx.currentTime+.75)*1000)}
function stop(){stopNotes();if(player){player.pause();player=null}}
function play(i){scene=i;if(!started)return;stop();if(!vol.music||document.hidden)return;if(i===0||i===8){carol(jingle,.35);return}if(i===5){carol(deck,.4);return}const file=[null,'../audio/music/holiday-1.mp3','../audio/music/holiday-2.mp3','atmosphere.mp3','atmosphere.mp3',null,'../audio/music/holiday-3.mp3','atmosphere.mp3'][i]||'atmosphere.mp3';player=new Audio(file);player.loop=true;player.volume=0;const a=player;a.play().then(()=>{let n=0;const f=setInterval(()=>{if(player!==a){clearInterval(f);return}a.volume=vol.music*(quiet?.45:1)*Math.min(1,++n/15);if(n>=15)clearInterval(f)},45)}).catch(()=>{})}
function change(k,v){vol[k]=Number(v);save();if(k==='music'){if(player)player.volume=vol.music*(quiet?.45:1);else play(scene)}}
document.addEventListener('visibilitychange',()=>document.hidden?stop():play(scene));window.addEventListener('pagehide',stop);
return {fx,play,change,vol,duck(v){quiet=!!v;if(player)player.volume=vol.music*(quiet?.45:1)},unlock(i){if(!started){init();play(i)}},get started(){return started}};
})();
