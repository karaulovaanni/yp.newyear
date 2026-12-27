/* Independent soundtrack and recorded dialogue player; no browser TTS. */
(function(){
'use strict';
const playlist=['winter-music.mp3','audio/music/holiday-1.mp3','audio/music/holiday-2.mp3','audio/music/holiday-3.mp3','audio/music/holiday-4.mp3'];
const clips=window.QuestVoiceFiles||{};
const hasVoice=Object.keys(clips).length>0;
const pref=(key,defaultValue)=>{try{const v=localStorage.getItem(key);return v===null?defaultValue:v==='1'}catch{return defaultValue}};
const save=(key,v)=>{try{localStorage.setItem(key,v?'1':'0')}catch{}};
let enabled=pref('ny-music-enabled',true),voiceEnabled=hasVoice&&pref('ny-voice-enabled',true),unlocked=false,index=0,current=null,incoming=null,fade=null,voice=null,cue='',generation=0,duck=false,volumeTimer=null,playedCue='';
const base=()=>duck?.055:.19;
const gain=(a,v)=>{if(a)try{a.volume=Math.max(0,Math.min(1,v))}catch{}};
function musicUI(){for(const b of document.querySelectorAll('#music,.world-music')){b.textContent=enabled?'Музыка: вкл.':'Музыка: выкл.';b.setAttribute('aria-pressed',String(enabled))}}
function voiceUI(){for(const b of document.querySelectorAll('#voice,.world-voice')){b.hidden=!hasVoice;b.textContent=voiceEnabled?'Голоса: вкл.':'Голоса: выкл.';b.setAttribute('aria-pressed',String(voiceEnabled))}for(const b of document.querySelectorAll('.replay-voice')){b.hidden=!hasVoice||!clips[cue];b.textContent=playedCue===cue?'Повторить реплику':'Прослушать реплику'}for(const b of document.querySelectorAll('.stop-voice'))b.hidden=!voice}
function cancelFade(){if(fade){clearInterval(fade);fade=null}if(incoming){incoming.pause();incoming=null}gain(current,base())}
function makeTrack(i){const a=new Audio(playlist[i]);a.preload='auto';a.loop=false;gain(a,base());a.addEventListener('timeupdate',()=>{if(current!==a||incoming||!enabled||!Number.isFinite(a.duration))return;if(a.duration-a.currentTime<=2.2&&a.duration-a.currentTime>0)advance(true)});a.addEventListener('ended',()=>{if(current===a&&enabled&&!incoming)advance(false)});return a}
function startMusic(){if(!enabled||!unlocked||document.hidden)return;if(!current)current=makeTrack(index);gain(current,base());current.play().catch(()=>{});}
function advance(crossfade=true,requested=null){if(!enabled||!unlocked||incoming||document.hidden)return;let next=requested===null?(index+1)%playlist.length:requested;if(next===index)return;const from=current;const target=makeTrack(next);incoming=target;gain(target,0);target.play().then(()=>{if(incoming!==target||!enabled||document.hidden){target.pause();return}if(!crossfade||!from||from.ended){from?.pause();current=target;incoming=null;index=next;gain(current,base());return}const started=performance.now();fade=setInterval(()=>{let p=Math.min(1,(performance.now()-started)/1800);gain(from,base()*(1-p));gain(target,base()*p);if(p>=1){clearInterval(fade);fade=null;from.pause();current=target;incoming=null;index=next;gain(current,base())}},40)}).catch(()=>{if(incoming===target)incoming=null;target.pause();gain(current,base())})}
function toggleMusic(){enabled=!enabled;save('ny-music-enabled',enabled);if(enabled){unlocked=true;startMusic()}else{cancelFade();current?.pause()}musicUI();return enabled}
function changeDuck(on){duck=on;clearInterval(volumeTimer);if(fade)return;const a=current;if(!a)return;let initial=a.volume,goal=base(),start=performance.now();volumeTimer=setInterval(()=>{if(a!==current||fade){clearInterval(volumeTimer);return}let t=Math.min(1,(performance.now()-start)/250);gain(a,initial+(goal-initial)*t);if(t===1)clearInterval(volumeTimer)},30)}
function stopVoice(){generation++;if(voice){voice.pause();voice=null}changeDuck(false);voiceUI()}
function speak(){stopVoice();if(!hasVoice||!voiceEnabled||!unlocked||!clips[cue]||document.hidden)return;const token=generation;let a=new Audio(clips[cue]);a.preload='auto';voice=a;playedCue=cue;voiceUI();a.addEventListener('ended',()=>{if(token===generation){voice=null;changeDuck(false);voiceUI()}});a.addEventListener('error',()=>{if(token===generation){voice=null;changeDuck(false);voiceUI()}});changeDuck(true);a.play().catch(()=>{if(token===generation){voice=null;changeDuck(false);voiceUI()}})}
function setCue(id){stopVoice();cue=id||'';playedCue='';voiceUI();if(cue)speak()}
function toggleVoice(){if(!hasVoice)return;unlocked=true;voiceEnabled=!voiceEnabled;save('ny-voice-enabled',voiceEnabled);if(voiceEnabled)speak();else stopVoice();voiceUI()}
function replay(){if(!hasVoice||!clips[cue])return;unlocked=true;if(!voiceEnabled){voiceEnabled=true;save('ny-voice-enabled',true)}voiceUI();speak()}
function addReplay(parent){if(!hasVoice||!parent||!clips[cue])return;const b=document.createElement('button');b.type='button';b.className='quiet replay-voice';b.textContent=playedCue===cue?'Повторить реплику':'Прослушать реплику';b.addEventListener('click',replay);const stop=document.createElement('button');stop.type='button';stop.className='quiet stop-voice';stop.textContent='Пропустить озвучку';stop.hidden=!voice;stop.addEventListener('click',stopVoice);parent.append(b,stop)}
function unlock(e){if(unlocked)return;unlocked=true;if(!e.target?.closest?.('#music,.world-music'))startMusic();if(!e.target?.closest?.('button,a')||e.target?.closest?.('#voice,.world-voice,.replay-voice'))return;if(cue&&e.target?.closest?.('#app')===null)speak()}
// Start only after a real user gesture, respecting mobile autoplay policies.
document.addEventListener('click',unlock,{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelFade();current?.pause();stopVoice()}else startMusic()});
window.addEventListener('pagehide',()=>{cancelFade();current?.pause();stopVoice()});
window.QuestAudio={get musicEnabled(){return enabled},hasVoice,musicUI,voiceUI,toggleMusic,toggleVoice,setCue,addReplay,replay,celebrate(){if(index!==4)advance(true,4)}};
})();
