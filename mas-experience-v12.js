(() => {
  'use strict';
  const q = (sel, within = document) => within.querySelector(sel);
  const make = (tag, attrs = {}, txt = '') => {
    const el = document.createElement(tag);
    for (const [k,v] of Object.entries(attrs)) { if (k === 'class') el.className = v; else el.setAttribute(k,String(v)); }
    if (txt) el.textContent = txt;
    return el;
  };
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function intro() {
    if (reduced) return;
    try {
      if (sessionStorage.getItem('mas-intro-v9') === 'seen') return;
      sessionStorage.setItem('mas-intro-v9','seen');
    } catch { return; } // No repeated screens when session storage is unavailable.
    const cover = make('div',{class:'mas-intro',role:'dialog','aria-modal':'true','aria-label':'MAS kısa marka açılışı'});
    const mark = make('div',{class:'mas-intro-mark','aria-label':'MAS'});
    for (const letter of ['M','A','S']) mark.append(make('span',{'aria-hidden':'true'},letter));
    const caption = make('div',{class:'mas-intro-caption'},'Sahne · Kamera · Anlatı');
    const skip = make('button',{class:'mas-intro-skip',type:'button'},'Geç');
    const previous = document.activeElement;
    cover.append(mark,caption,skip);
    document.body.append(cover);
    const inerted=[...document.body.children].filter(e=>e!==cover).map(e=>({e,was:e.inert}));
    inerted.forEach(x=>{x.e.inert=true});
    skip.focus({preventScroll:true});
    let timer;
    let finished = false;
    // Overlay is short, focus is restored and page stays accessible without JS.
    function done() {
      if (finished) return; finished = true;
      clearTimeout(timer); inerted.forEach(x=>{x.e.inert=x.was}); cover.remove();
      document.removeEventListener('keydown',onKey);
      if (previous && previous !== document.body && previous.isConnected && typeof previous.focus === 'function') previous.focus({preventScroll:true});
    }
    const onKey = e => { if(e.key === 'Escape') done(); };
    skip.addEventListener('click',done);
    document.addEventListener('keydown',onKey);
    cover.addEventListener('animationend',e => { if(e.target === cover) done(); });
    timer = setTimeout(done,1470);
  }
  // No background audio; showreel audio remains native and unmodified.
  let voiceActive=false;
  const anyVideo=()=>[...document.querySelectorAll('video')].some(v=>!v.paused&&!v.ended);
  document.addEventListener('play',e=>{if(e.target instanceof HTMLVideoElement&&voiceActive)stopSpeech();},true);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSpeech();});
  window.addEventListener('pagehide',()=>stopSpeech());
  // A transparent, scripted guide. No microphone, network calls or impersonation.
  const guide = make('aside',{class:'mas-guide-panel',id:'mas-guide-panel','aria-label':'MAS dijital rehberi',hidden:''});
  const launch=make('button',{class:'mas-guide-launch',type:'button','aria-controls':'mas-guide-panel','aria-expanded':'false'});
  launch.append(make('img',{src:'/murat-anil-soykok-portre.webp',alt:''}),make('span',{},'MAS Rehberi'));
  const gh=make('div',{class:'mas-guide-header'}); const gb=make('div');
  gb.append(make('h2',{},'MAS Rehberi'),make('p',{},'Hazır yanıtlı dijital rehber'));
  const gc=make('button',{class:'mas-guide-close',type:'button','aria-label':'Rehberi kapat'},'×');
  gh.append(make('img',{src:'/murat-anil-soykok-portre.webp',alt:'Murat Anıl Soykök portresi'}),gb,gc);
  const greeting=make('p',{},'Portfolyoda aradığınız yeri birlikte bulalım. Bir başlık seçin.');
  const choices=make('div',{class:'mas-guide-choices','aria-label':'Rehber seçenekleri'});
  const answers={
    showreel:{label:'Showreel',text:'2026 showreel, 2 dakika 6 saniyelik kamera önü ve performans seçkisidir.',href:'/#showreel',link:'Showreel’i izle'},
    theatre:{label:'Tiyatro',text:'2013 kişisel tiyatro arşivi, III. Reich galası ve seçili tiyatro çalışmaları oyunculuk sayfasında yer alır.',href:'/oyunculuk.html#tiyatro-arsiv',link:'Tiyatro arşivini gör'},
    training:{label:'Eğitim',text:'Oyunculuk, diksiyon, komedi ve doğaçlama, profesyonel koçluk ile mesleki eğitim arşivi burada.',href:'/#training',link:'Eğitimleri incele'},
    contact:{label:'İletişim',text:'Kast ve iş birlikleri, eğitim ve projeler için profesyonel iletişim sayfasını kullanabilirsiniz.',href:'/#contact',link:'İletişime geç'}
  };
  const answer=make('div',{class:'mas-guide-answer','aria-live':'polite'});
  const answerText=make('p',{},'Showreel, tiyatro, eğitim veya iletişim arasında seçim yapın.');
  const answerLink=make('a',{href:'/#showreel',hidden:''},'Showreel’i izle');answer.append(answerText,answerLink);
  const voiceBtn=make('button',{class:'mas-guide-speech',type:'button'},'Yanıtı sesli oku');
  const voiceStatus=make('p',{class:'mas-guide-note',role:'status','aria-live':'polite'},'Sesli okuma isteğe bağlıdır. Murat’ın sesi değildir; yalnız mevcut yerel cihaz sesi kullanılır.');
  function stopSpeech(){if(voiceActive&&'speechSynthesis' in window){window.speechSynthesis.cancel();}voiceActive=false;voiceBtn.textContent='Yanıtı sesli oku';document.dispatchEvent(new Event('mas:voice-off'));}
  Object.entries(answers).forEach(([key,a])=>{
    const b=make('button',{class:'mas-guide-choice',type:'button','aria-pressed':'false'},a.label);
    b.addEventListener('click',()=>{
      stopSpeech();
      choices.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      answerText.textContent=a.text;answerLink.href=a.href;answerLink.textContent=a.link;answerLink.hidden=false;
    });
    choices.append(b);
  });
  voiceBtn.addEventListener('click',()=>{
    if(voiceActive){stopSpeech();return;}
    if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){voiceStatus.textContent='Bu tarayıcı sesli okumayı desteklemiyor.';return;}
    const local=window.speechSynthesis.getVoices().find(v=>/^tr(?:-|_)/i.test(v.lang)&&v.localService===true);
    if(!local){voiceStatus.textContent='Bu cihazda yerel Türkçe ses bulunamadı. Yazılı rehber kullanıma açık.';return;}
    if(anyVideo()){voiceStatus.textContent='Video oynatılırken rehber konuşmaz.';return;}
    const speech=new SpeechSynthesisUtterance(answerText.textContent);speech.lang='tr-TR';speech.voice=local;speech.rate=.92;speech.pitch=.97;
    speech.onend=()=>{voiceActive=false;voiceBtn.textContent='Yanıtı sesli oku';document.dispatchEvent(new Event('mas:voice-off'));};
    speech.onerror=()=>{voiceActive=false;voiceBtn.textContent='Yanıtı sesli oku';voiceStatus.textContent='Yerel sesli okuma başlatılamadı.';document.dispatchEvent(new Event('mas:voice-off'));};
    voiceActive=true;voiceBtn.textContent='Durdur';voiceStatus.textContent='Yerel cihaz sesiyle okunuyor. Murat’ın sesi değildir.';
    document.dispatchEvent(new Event('mas:voice-on'));window.speechSynthesis.speak(speech);
  });
  guide.append(gh,greeting,choices,answer,voiceBtn,voiceStatus);
  document.body.append(launch,guide);
  const toggleGuide=(on)=>{guide.hidden=!on;launch.setAttribute('aria-expanded',String(on));if(on){gc.focus({preventScroll:true});}else{stopSpeech();launch.focus({preventScroll:true});}};
  launch.addEventListener('click',()=>toggleGuide(guide.hidden));gc.addEventListener('click',()=>toggleGuide(false));
  // Keep native showreel controls unobstructed by the floating guide on small screens.
  const homeReel=document.querySelector('.v9-camera video');
  if(homeReel&&'IntersectionObserver' in window){
    new IntersectionObserver(entries=>{
      const visible=entries[0].isIntersecting;
      document.body.classList.toggle('mas-video-in-view',visible);
      if(visible&&matchMedia('(max-width:860px)').matches&&!guide.hidden)toggleGuide(false);
    },{threshold:.18}).observe(homeReel);
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!guide.hidden)toggleGuide(false);});
  intro();
})();
