/* Movement. Nothing is ever hidden and waiting: each thing is in place already, and only plays its small arrival as it comes over the bottom edge. */
(()=>{
const off=matchMedia('(prefers-reduced-motion:reduce)'),home=document.body.classList.contains('p-index');
const ease='cubic-bezier(.22,1,.36,1)';

/* 1. the strip of plates: glides left, slows under the pointer, follows the hand, stops when asked or out of sight */
(()=>{
const run=document.querySelector('[data-plates]'),stop=document.querySelector('[data-plates-stop]');if(!run||off.matches)return;
const first=run.querySelector('.plates-set'),track=document.createElement('div');track.className='plates-track';run.scrollLeft=0;run.append(track);track.append(first);run.classList.add('plates-live');stop.hidden=false;
let W=0,x=0,v=0,over=false,held=null,paused=false,keys=false,seen=false,raf=0,last=0,moved=0;
const put=()=>{if(W)x=((x%W)-W)%W;track.style.transform=`translate3d(${x.toFixed(2)}px,0,0)`};
const fit=()=>{const w=first.offsetWidth;if(w<50)return;   // hidden or not laid out yet: no copies, or this would never end
  const o=W;W=w;if(o&&W!==o)x=x/o*W;const need=Math.min(12,Math.ceil(innerWidth/W)+1);
  while(track.children.length<need){const c=first.cloneNode(true);c.setAttribute('aria-hidden','true');c.querySelectorAll('a').forEach(a=>a.tabIndex=-1);track.append(c)}
  while(track.children.length>need)track.lastChild.remove();put()};
const tick=t=>{raf=0;const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(!held){const go=paused||keys?0:-W/52*(over?.22:1);v+=(go-v)*(1-Math.exp(-dt/(paused?.15:.45)));if(Math.abs(v)<.3&&!go)v=0;x+=v*dt;put();if(!v&&!go)return}
  wake()};
const wake=()=>{if(seen&&!raf&&!document.hidden)raf=requestAnimationFrame(tick)},start=()=>{if(!raf)last=performance.now();wake()};
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen)start();else{cancelAnimationFrame(raf);raf=0}},{rootMargin:'80px'}).observe(run);
document.addEventListener('visibilitychange',start);new ResizeObserver(fit).observe(first);addEventListener('resize',fit);fit();
run.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')over=true});run.addEventListener('pointerleave',()=>{over=false});
run.addEventListener('dragstart',e=>e.preventDefault());
run.addEventListener('pointerdown',e=>{if(e.button||held)return;held={id:e.pointerId,px:e.clientX,x,t:e.timeStamp,lx:e.clientX,free:false};v=0;moved=0});
addEventListener('pointermove',e=>{if(!held||e.pointerId!==held.id)return;const d=e.clientX-held.px;
  if(!held.free){if(Math.abs(d)<6)return;held.free=true;held.px=e.clientX;run.classList.add('is-held');try{run.setPointerCapture(e.pointerId)}catch(_){}return}
  moved=Math.max(moved,Math.abs(d)+6);const dt=(e.timeStamp-held.t)/1000;if(dt>.004){v=.6*v+.4*(e.clientX-held.lx)/dt;held.t=e.timeStamp;held.lx=e.clientX}
  x=held.x+d;const r=x;put();if(x!==r){held.x+=x-r}});
const drop=e=>{if(!held||e.pointerId!==held.id)return;if(e.timeStamp-held.t>90)v=0;v=Math.max(-1600,Math.min(1600,v));if(held.free)moved=9;held=null;run.classList.remove('is-held');start()};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
run.addEventListener('click',e=>{if(moved>5){e.preventDefault();e.stopPropagation()}moved=0},true);
run.addEventListener('wheel',e=>{if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;e.preventDefault();x-=e.deltaX;v=0;put();start()},{passive:false});
/* keyboard: bring the plate into view and hold still while it is chosen */
run.addEventListener('focusin',e=>{if(!e.target.matches(':focus-visible'))return;keys=true;v=0;run.parentNode.scrollLeft=run.scrollLeft=0;const r=e.target.getBoundingClientRect();x=Math.min(0,x-(r.left-(innerWidth-r.width)/2));if(-x>W)x=-W;
  const m=((x%W)-W)%W;x=m;put();const q=e.target.getBoundingClientRect();if(q.left<0){x+=W;track.style.transform=`translate3d(${x}px,0,0)`}});
run.addEventListener('focusout',()=>{keys=false;start()});
stop.addEventListener('click',()=>{paused=!paused;stop.setAttribute('aria-pressed',paused);stop.lastElementChild.textContent=paused?'Play':'Pause';start()});
off.addEventListener('change',()=>{if(off.matches&&!paused)stop.click()});
})();

/* 2. photos, headings and prices settle once as they come up */
const clips=e=>/hidden|clip/.test(getComputedStyle(e).overflow);
const photos=[...document.querySelectorAll('main img')].filter(i=>!i.closest('.first,.plates,dialog')&&!/logo|icon/.test(i.src));
photos.forEach(i=>{const p=i.parentElement;i.decoding='async';                       // big photos never hold up a scroll
  if(clips(p)&&!p.matches('section'))p.classList.add('move-near')});
if(home&&!off.matches&&'IntersectionObserver'in window&&Element.prototype.animate){
  const io=new IntersectionObserver(es=>{let n=0;es.forEach(e=>{if(!e.isIntersecting)return;const el=e.target;io.unobserve(el);
    const top=e.boundingClientRect.top,h=innerHeight;if(top<h*.7||off.matches)return;           // jumped to, or flew past: already there, leave it
    if(el.tagName==='IMG'){if(e.boundingClientRect.width<150)return;const free=!clips(el.parentElement),d=Math.min(n++,3)*70;
      el.animate(free?[{scale:1.06,clipPath:'inset(2.83%)'},{scale:1,clipPath:'inset(0%)'}]:[{scale:1.07},{scale:1}],{duration:1500,delay:d,fill:'backwards',easing:ease})}
    else el.animate([{transform:'translateY(18px)',opacity:0},{transform:'none',opacity:1}],{duration:620,easing:ease});
  })});
  photos.forEach(i=>io.observe(i));
  document.querySelectorAll('main section:not(.first):not(.plates) :is(h2,h3,.price)').forEach(e=>{if(!e.closest('dialog')&&getComputedStyle(e).display!=='inline')io.observe(e)});
}

/* 3. links to a place on this page glide there; the address and the keyboard follow */
if(home)document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('a[href]');if(!a||a.target==='_blank'||!a.hash)return;
  if(a.origin!==location.origin&&a.protocol!=='file:'||a.pathname.replace(/index\.html$/,'')!==location.pathname.replace(/index\.html$/,''))return;
  const to=document.getElementById(decodeURIComponent(a.hash.slice(1)));if(!to)return;e.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  to.scrollIntoView({behavior:off.matches?'auto':'smooth'});if(!to.hasAttribute('tabindex'))to.tabIndex=-1;to.focus({preventScroll:true});to.style.outline='none'});
})();
