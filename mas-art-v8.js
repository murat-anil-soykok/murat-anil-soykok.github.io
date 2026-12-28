(()=> {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const name=document.querySelector('.editorial-home:not(.v9-home) #title');
 if(name&&!reduced){
  try {
   if(!sessionStorage.getItem('mas-title-v8')){
    sessionStorage.setItem('mas-title-v8','1');
    name.setAttribute('aria-label','Murat Anıl Soykök.');
    name.replaceChildren();
    let i=0;
    ['Murat Anıl','Soykök.'].forEach((line,n)=>{
     const row=document.createElement('span');row.className='mas-title-row mas-title-row-'+n;row.setAttribute('aria-hidden','true');
     line.split(' ').forEach((word,w)=>{
      if(w)row.append(document.createTextNode(' '));
      const group=document.createElement('span');group.className='mas-title-word';
      [...word].forEach(l=>{const letter=document.createElement('span');letter.className='mas-title-char';letter.textContent=l;letter.style.setProperty('--char',i++);group.append(letter)});
      row.append(group);
     });name.append(row);
    });
    const reveal=()=>name.classList.add('mas-title-in');
    if(document.querySelector('.mas-intro')){
      const watcher=new MutationObserver(()=>{if(!document.querySelector('.mas-intro')){watcher.disconnect();reveal()}});
      watcher.observe(document.body,{childList:true});
      setTimeout(()=>{watcher.disconnect();reveal()},1700);
    }else reveal();
   }
  }catch{}
 }
 const triggers=[...document.querySelectorAll('a[data-mas-dissolve]')];
 if(!triggers.length)return;
 let busy=false;
 triggers.forEach(trigger=>trigger.addEventListener('click',e=>{
  if(busy||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const selector=trigger.hash;const target=document.getElementById(selector.slice(1));if(!target)return;
  try{if(sessionStorage.getItem('mas-dissolve-v9'))return;sessionStorage.setItem('mas-dissolve-v9','1')}catch{return;}
  e.preventDefault();busy=true;
  const overlay=document.createElement('div');overlay.className='mas-letter-stage';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Kısa sanatsal geçiş');overlay.setAttribute('aria-modal','true');
  const title=document.createElement('div');title.className='mas-letter-title';title.setAttribute('aria-label','Anlatı');
  [...'ANLATI'].forEach((c,i)=>{const span=document.createElement('span');span.textContent=c;span.style.setProperty('--letter',i);span.setAttribute('aria-hidden','true');title.append(span)});
  const line=document.createElement('p');line.textContent='Söz dağılır. Anlam kalır.';line.className='mas-letter-line';
  const skip=document.createElement('button');skip.type='button';skip.textContent='Yayınlara geç';skip.className='mas-letter-skip';overlay.append(title,line,skip);document.body.append(overlay);
  const previous=[...document.body.children].filter(x=>x!==overlay).map(x=>[x,x.inert]);previous.forEach(([x])=>x.inert=true);skip.focus({preventScroll:true});
  let ended=false,timer;function finish(){if(ended)return;ended=true;busy=false;clearTimeout(timer);document.removeEventListener('keydown',key);previous.forEach(([x,b])=>x.inert=b);overlay.remove();location.hash=selector;target.scrollIntoView({block:'start'});let h=target.querySelector('h2')||target;h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}
  const key=x=>{if(x.key==='Escape')finish()};skip.addEventListener('click',finish);document.addEventListener('keydown',key);timer=setTimeout(finish,1950);
 }));
})();
