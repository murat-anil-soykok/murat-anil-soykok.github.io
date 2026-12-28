(() => {
 'use strict';
 // Only the audio file supplied by Murat. No remote music request.
 const audio=new Audio('/ethno-landscape-119949.mp3');
 audio.preload='metadata';audio.loop=true;audio.volume=.12;audio.hidden=true;audio.setAttribute('aria-hidden','true');document.body.append(audio);
 const key='mas-approved-ethno-v12';
 const safeGet=()=>{try{return JSON.parse(sessionStorage.getItem(key)||'{}')}catch{return{}}};
 const state=safeGet();
 let enabled=state.enabled!==false, playing=false, pending=false, pausedByMedia=false, pausedByVoice=false, suspended=false, playToken=0, seeked=false;
 const button=document.createElement('button');button.type='button';button.className='mas-audio-indicator';button.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path class="mas-audio-waves" d="M16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/><path class="mas-audio-cross" d="M16 9l5 6m0-6l-5 6"/></svg>';
 document.body.append(button);
 const credit=document.createElement('p');credit.className='mas-audio-credit';credit.textContent='Ambiyans: ';
 const link=document.createElement('a');link.href='https://pixabay.com/tr/music/sahneler-olu%C5%9Fturmak-ethno-landscape-119949/';link.target='_blank';link.rel='noopener noreferrer';link.textContent='Ethno Landscape — Lexin Music, Pixabay';credit.append(link);
 const footer=document.querySelector('footer');if(footer)footer.append(credit);
 function store(){try{sessionStorage.setItem(key,JSON.stringify({enabled,time:Number.isFinite(audio.currentTime)?audio.currentTime:0}))}catch{}}
 function update(){button.dataset.playing=String(playing);button.setAttribute('aria-pressed',String(!enabled));const label=(playing||pending)?'Arka plan müziğini kapat':'Arka plan müziğini aç';button.setAttribute('aria-label',label);button.title=label}
 function rewindFromState(){if(seeked)return;seeked=true;const time=Number(state.time);if(Number.isFinite(time)&&time>0&&Number.isFinite(audio.duration)&&time<audio.duration){try{audio.currentTime=time}catch{}}}
 audio.addEventListener('loadedmetadata',rewindFromState,{once:true});if(audio.readyState>=1)rewindFromState();
 const mediaPlaying=()=>[...document.querySelectorAll('video')].some(v=>!v.paused&&!v.ended);
 function pause(){++playToken;pending=false;audio.pause();playing=false;store();update()}
 async function play(){
   if(!enabled||pending||playing||suspended||pausedByMedia||pausedByVoice||document.hidden||mediaPlaying())return;
   const token=++playToken;pending=true;
   try{await audio.play();if(token!==playToken||!enabled||document.hidden||mediaPlaying()||pausedByVoice||pausedByMedia){audio.pause();return;}playing=true;pending=false;update();store();}
   catch{if(token===playToken){pending=false;playing=false;update();}}
 }
 audio.addEventListener('error',()=>{pending=false;playing=false;enabled=false;store();update();button.title='Arka plan müziği kullanılamıyor';});
 button.addEventListener('click',e=>{if(playing||pending){enabled=false;pausedByMedia=false;pausedByVoice=false;pause();}else if(enabled&&!playing){void play();}else{enabled=true;pausedByMedia=false;pausedByVoice=false;store();update();void play();}});
 // A blocked autoplay remains silent. A real pointer/key gesture can start playback once;
 // do not trigger behind video controls or the explicit sound button.
 function gesture(e){if(!e.isTrusted||e.target.closest?.('.mas-audio-indicator,video,.mas-guide-speech'))return;if(enabled&&!playing&&!pending)void play();}
 document.addEventListener('pointerup',gesture,{passive:true});
 document.addEventListener('keydown',gesture);
 document.addEventListener('play',e=>{if(e.target instanceof HTMLVideoElement){pausedByMedia=playing||pending;pause();}},true);
 function resumeMedia(){if(!mediaPlaying()&&pausedByMedia){pausedByMedia=false;if(enabled&&!pausedByVoice)void play();}}
 document.addEventListener('pause',e=>{if(e.target instanceof HTMLVideoElement)resumeMedia();},true);
 document.addEventListener('ended',e=>{if(e.target instanceof HTMLVideoElement)resumeMedia();},true);
 document.addEventListener('mas:voice-on',()=>{pausedByVoice=playing||pending;pause();});
 document.addEventListener('mas:voice-off',()=>{if(pausedByVoice){pausedByVoice=false;if(enabled&&!pausedByMedia)void play();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){suspended=playing||pending;pause();}else if(suspended){suspended=false;if(enabled)void play();}});
 window.addEventListener('pagehide',()=>{store();audio.pause();});
 update();void play();
})();
