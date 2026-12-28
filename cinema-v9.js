(()=>{
 'use strict';
 const root=document.querySelector('.v9-show');if(!root||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const blocks=[...root.querySelectorAll('.v9-scene,.v9-final')];
 const split=title=>{
  const label=title.innerText.replace(/\s+/g,' ').trim();
  title.setAttribute('aria-label',label);
  const parts=title.innerHTML.split(/<br\s*\/?\s*>/i);
  title.replaceChildren();let i=0;
  parts.forEach((part,row)=>{if(row)title.append(document.createElement('br'));
   part.split(' ').forEach((word,n)=>{if(n)title.append(document.createTextNode(' '));const w=document.createElement('span');w.className='v9-word';w.setAttribute('aria-hidden','true');[...word].forEach(letter=>{const c=document.createElement('span');c.className='v9-char';c.textContent=letter;c.style.setProperty('--letter',i++);w.append(c)});title.append(w)});
  });
 };
 root.querySelectorAll('[data-v9-letters]').forEach(split);
 root.classList.add('v9-motion');
 let first=true;
 const enter=block=>{if(first&&block.classList.contains('v9-hero')&&document.querySelector('.mas-intro')){
  const watcher=new MutationObserver(()=>{if(!document.querySelector('.mas-intro')){watcher.disconnect();block.classList.add('v9-in')}});
  watcher.observe(document.body,{childList:true});setTimeout(()=>{watcher.disconnect();block.classList.add('v9-in')},1600);
 }else block.classList.add('v9-in');first=false;};
 if('IntersectionObserver' in window){const io=new IntersectionObserver(entries=>entries.forEach(x=>{if(x.isIntersecting)enter(x.target);else if(x.boundingClientRect.y>0)x.target.classList.remove('v9-in')}),{threshold:.18});blocks.forEach(b=>io.observe(b));}
 else blocks.forEach(enter);
 let pending=false;
 function parallax(){pending=false;const h=innerHeight;blocks.forEach(b=>{const r=b.getBoundingClientRect();if(r.bottom<0||r.top>h)return;const v=Math.max(-24,Math.min(24,(r.top+r.height/2-h/2)*.05));b.style.setProperty('--v9-parallax',v.toFixed(1)+'px')});}
 addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(parallax)}},{passive:true});parallax();
 // Direct home education link takes visitors to the correct anchor; the existing theatrical reveal is
 // available on the ordinary actor-page education link, and publications retain their distinct animation.
})();
