(() => {
  'use strict';
  // Optional orientation filter. Every venue remains visible with JavaScript disabled.
  const filters=[...document.querySelectorAll('[data-venue-filter]')];
  const venues=[...document.querySelectorAll('.venue-card[data-side]')];
  const count=document.querySelector('.venue-count');
  filters.forEach(b=>b.addEventListener('click',()=>{
    const side=b.dataset.venueFilter;
    filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    let visible=0;
    venues.forEach(v=>{v.hidden=side!=='all'&&v.dataset.side!==side;if(!v.hidden)visible++;});
    if(count)count.textContent=visible+' sahne gösteriliyor.';
  }));
  const trigger=document.querySelector('a[data-mas-stage-transition]');
  if(!trigger)return;
  let active=false;
  trigger.addEventListener('click',e=>{
    if(active||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||trigger.target)return;
    if(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    try{
      if(sessionStorage.getItem('mas-secret-stage-v9')==='seen')return;
      sessionStorage.setItem('mas-secret-stage-v9','seen');
    }catch{return;}
    const targetUrl=new URL(trigger.href,location.href);
    const target=targetUrl.hash;
    const otherPage=targetUrl.pathname!==location.pathname;
    if(!target||(!otherPage&&!document.getElementById(target.slice(1))))return;
    e.preventDefault();active=true;
    const overlay=document.createElement('div');overlay.className='mas-secret-stage';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Kısa teatral sahne geçişi');
    const inner=document.createElement('div');inner.className='mas-secret-inner';
    const silhouette=document.createElementNS('http://www.w3.org/2000/svg','svg');silhouette.setAttribute('viewBox','0 0 80 80');silhouette.setAttribute('aria-hidden','true');
    const line=document.createElementNS('http://www.w3.org/2000/svg','path');line.setAttribute('d','M16 66Q23 53 30 50V43Q21 38 23 23Q27 10 40 10Q57 9 60 27L65 37L59 39V48Q54 52 46 49V52Q58 57 66 66M16 66H66');line.setAttribute('fill','none');line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','1.4');line.setAttribute('stroke-linejoin','round');silhouette.append(line);
    const kicker=document.createElement('p');kicker.className='mas-secret-kicker';kicker.textContent='MAS · Kısa teatral geçiş';
    const heading=document.createElement('h2');heading.textContent='Gerçeğin arasından.';
    const text=document.createElement('p');text.textContent='Bir sahne bazen çatlar. Yeni bir bakış, o aralıktan geçer.';
    const note=document.createElement('small');note.className='mas-secret-note';note.textContent='Orhan Veli’nin gündelik bakışından çağrışımla MAS için özgün sahne yorumu; şairden alıntı değildir.';
    const skip=document.createElement('button');skip.className='mas-secret-skip';skip.type='button';skip.textContent='Eğitime geç';
    inner.append(silhouette,kicker,heading,text,note);overlay.append(inner,skip);document.body.append(overlay);
    const inerted=[...document.body.children].filter(x=>x!==overlay).map(x=>({x,initial:x.inert}));
    inerted.forEach(v=>v.x.inert=true);skip.focus({preventScroll:true});
    let completed=false,timer;
    const key=e=>{if(e.key==='Escape')done();};
    function done(){
      if(completed)return;completed=true;active=false;clearTimeout(timer);document.removeEventListener('keydown',key);
      inerted.forEach(v=>v.x.inert=v.initial);overlay.remove();
      // Always fulfill the original link destination. Focus the actual education heading.
      if(otherPage){location.assign(targetUrl.href);return;}
      if(location.hash!==target)location.hash=target;
      const destination=document.getElementById(target.slice(1));
      if(destination){
        destination.scrollIntoView({block:'start'});
        const heading=destination.querySelector('h2')||destination;
        if(!heading.hasAttribute('tabindex'))heading.setAttribute('tabindex','-1');
        heading.focus({preventScroll:true});
      }else{location.assign(trigger.href);}
    }
    skip.addEventListener('click',done);
    document.addEventListener('keydown',key);
    overlay.addEventListener('animationend',x=>{if(x.target===overlay)done();});
    timer=setTimeout(done,2520);
  });
})();
