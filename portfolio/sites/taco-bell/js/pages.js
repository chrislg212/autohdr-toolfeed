// Rewards, Gift cards, Our purpose. Each block runs only where its part exists.
const anim=!calm&&window.gsap;

// Rewards: the food at the top answers the mouse, each at its own depth.
const rf=$('.rf');
if(rf&&anim){gsap.from('.rf img',{y:70,rotation:i=>[-14,12,-8][i],opacity:0,duration:.8,ease:'power3.out',stagger:.09});
  if(matchMedia('(hover:hover)').matches){const to=$$('img',rf).map((im,i)=>[gsap.quickTo(im,'xPercent',{duration:.7,ease:'power3'}),gsap.quickTo(im,'yPercent',{duration:.7,ease:'power3'}),[2,4,7][i]]);
    $('.rh').addEventListener('pointermove',e=>to.forEach(([x,y,d])=>{x((e.clientX/innerWidth-.5)*-d);y((e.clientY/innerHeight-.5)*-d)}))}}

// Hot to Fire!: one number, --t, drives the ground, the flames and the knob; the food changes half way.
const heat=$('.heat');
if(heat){const st={t:0},dial=$('.dial'),knob=$('.knob'),[bh,bf]=$$('button',dial);let on=false;
  const paint=()=>heat.style.setProperty('--t',st.t.toFixed(3));
  function swap(v){if(v===on)return;const hot=$$('.hf li');if(anim)gsap.set(hot,{clearProps:'transform'});const old=hot.map(l=>l.getBoundingClientRect().top);on=v;
    heat.classList.toggle('on',v);bh.setAttribute('aria-pressed',!v);bf.setAttribute('aria-pressed',v);$('.tt.hot').classList.toggle('on',!v);$('.tt.fire').classList.toggle('on',v);
    if(!anim)return;
    hot.forEach((l,i)=>gsap.fromTo(l,{y:old[i]-l.getBoundingClientRect().top},{y:0,duration:.55,ease:'power3.out',delay:i*.02,overwrite:true,clearProps:'transform'}));
    if(v)gsap.fromTo('.ff li',{y:140,scale:.6,opacity:0},{y:0,scale:1,opacity:1,duration:.6,ease:'back.out(1.5)',stagger:.045,overwrite:true,clearProps:'transform,opacity'})}
  function go(v){swap(!!v);if(anim)gsap.to(st,{t:v,duration:.55,ease:'power3.out',overwrite:true,onUpdate:paint});else{st.t=v;paint()}}
  bh.onclick=()=>go(0);bf.onclick=()=>go(1);
  let d=null;
  knob.addEventListener('pointerdown',e=>{d={x:e.clientX,t:st.t,far:0};knob.setPointerCapture(e.pointerId);if(anim)gsap.killTweensOf(st)});
  knob.addEventListener('pointermove',e=>{if(!d)return;const m=e.clientX-d.x;d.far=Math.max(d.far,Math.abs(m));st.t=Math.max(0,Math.min(1,d.t+m/(dial.offsetWidth*.44)));paint();swap(st.t>.5)});
  knob.addEventListener('pointerup',()=>{if(!d)return;const far=d.far;d=null;go(far<6?(on?0:1):st.t>.5?1:0)});knob.addEventListener('pointercancel',()=>{d=null;go(on?1:0)});
  new IntersectionObserver(([e])=>heat.classList.toggle('seen',e.isIntersecting)).observe(heat);
  // The roll-up pays out once: three points count up to the free one.
  if(anim)gsap.from('.eq li',{x:-60,opacity:0,duration:.6,ease:'power3.out',stagger:.14,scrollTrigger:{trigger:'.eq ol',start:'top 82%',once:true}})}

// Members: the line you choose brings its picture up.
const ml=$$('.ml button');ml.forEach((b,i)=>b.onclick=()=>{const p=$$('.mp img');if(p[i].classList.contains('on'))return;ml.forEach(x=>x.setAttribute('aria-pressed',x===b));
  p.forEach(x=>{x.classList.toggle('was',x.classList.contains('on'));x.classList.remove('on')});p[i].classList.add('on')});

// Gift cards: turn it, tilt it, write on it. The name never leaves the page.
const hold=$('.hold');
if(hold){const K=['hot','fire','bell'],W={hot:'HOT',fire:'FIRE!',bell:'LIVE MÁS'},flip=$('.flip'),who=$('#who'),ways=$('.ways');let k='hot';
  const dress=()=>$$('.gc').forEach(c=>{c.classList.remove(...K);c.classList.add(k);$('[data-word]',c).textContent=W[k]});
  function turn(n){if(n===k)return;const way=(K.indexOf(n)-K.indexOf(k)+3)%3===1?1:-1;k=n;$$('.pickg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
    if(!anim)return dress();gsap.killTweensOf(flip);if(flip._t)flip._t.kill();flip._t=gsap.timeline().to(flip,{rotationY:90*way,duration:.16,ease:'power2.in'}).add(dress).set(flip,{rotationY:-90*way}).to(flip,{rotationY:0,duration:.55,ease:'back.out(1.6)'})}
  $$('.pickg button').forEach(b=>b.onclick=()=>turn(b.dataset.k));hold.onclick=()=>turn(K[(K.indexOf(k)+1)%3]);
  const seg=window.Intl?.Segmenter?new Intl.Segmenter():null;
  // The name always fits its label: it gets smaller, and a very long one ends in three dots.
  const write=()=>{let g=[...(seg?[...seg.segment(who.value.trim())].map(x=>x.segment):who.value.trim())];if(g.length>22)g=[...g.slice(0,21),'…'];const v=g.join('')||'you';
    $$('[data-name]').forEach(e=>{e.textContent=v;e.style.fontSize='';const room=(e.closest('.tag').parentElement.clientWidth||1)*.6,w=e.scrollWidth;if(w>room)e.style.fontSize=Math.max(.34,room/w).toFixed(2)+'em'})};write();
  who.addEventListener('input',()=>{write();if(anim)gsap.fromTo('.hold .tag',{scale:1.07},{scale:1,duration:.3,ease:'power2.out',overwrite:true})});
  if(anim){gsap.from(hold,{rotationY:-55,y:60,opacity:0,duration:.9,ease:'power3.out'});
    const rx=gsap.quickTo(hold,'rotationX',{duration:.5,ease:'power3'}),ry=gsap.quickTo(hold,'rotationY',{duration:.5,ease:'power3'}),gs=$('.gs');let ready=false;setTimeout(()=>ready=true,950);
    gs.addEventListener('pointermove',e=>{if(!ready)return;const r=gs.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;ry((x-.5)*28);rx((.5-y)*24);hold.style.setProperty('--mx',x*100+'%');hold.style.setProperty('--my',y*100+'%');hold.style.setProperty('--gl',1)});
    for(const ev of['pointerleave','pointercancel'])gs.addEventListener(ev,()=>{if(ready){rx(0);ry(0)}hold.style.setProperty('--gl',0)})}
  const o=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;o.disconnect();ways.classList.add('seen');setTimeout(()=>ways.classList.add('done'),900)},{rootMargin:'0px 0px -35% 0px'});o.observe(ways);
  $('.gt>.btn').onclick=e=>{e.preventDefault();history.pushState(null,'','#ways');travel(ways.getBoundingClientRect().top+scrollY-72)}}

// Purpose: one of three open at a time.
const pans=$$('.pan');pans.forEach(p=>$('button',p).onclick=()=>pans.forEach(q=>{q.classList.toggle('on',q===p);$('button',q).setAttribute('aria-expanded',q===p)}));

// 1,200 dots, 10,000 young people each, gather into the bell as you scroll, and step aside for the mouse.
const cv=$('#cv');
if(cv){const g=cv.getContext('2d'),P=new Path2D($('.bell path').getAttribute('d')),N=1200;let pts=[],q=anim?0:1,mx=-999,my=-999,W,H,near=0,wait=false,s=.8;
  for(;pts.length<N;s-=.01){pts=[];for(let y=0,r=0;y<28;y+=s*.87,r++)for(let x=r%2*s/2;x<31;x+=s)if(g.isPointInPath(P,x,y))pts.push([x,y])}
  const n=pts.length;pts=Array.from({length:N},(_,i)=>pts[Math.floor(i*n/N)]);
  const rnd=i=>{const v=Math.sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)};
  const D=pts.map(([x,y],i)=>({x,y,a:rnd(i),b:rnd(i+5000),s:rnd(i+9000)*.35,c:rnd(i+700)<.16?'#FFCB45':'#fff'}));
  function draw(){wait=false;const r=Math.min(devicePixelRatio||1,2);if(W!==cv.clientWidth||H!==cv.clientHeight){W=cv.clientWidth;H=cv.clientHeight;cv.width=W*r;cv.height=H*r}
    g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);const z=Math.min(W/32,H/29),ox=(W-31*z)/2,oy=(H-28*z)/2,R=z*s*.36;
    for(const o of D){let e=Math.max(0,Math.min(1,(q-o.s)/.65));e=1-(1-e)**3;let x=o.a*W+(ox+o.x*z-o.a*W)*e,y=o.b*H+(oy+o.y*z-o.b*H)*e;
      const dx=x-mx,dy=y-my,l=Math.hypot(dx,dy)||1;if(near&&l<90){const f=(1-l/90)*34*near;x+=dx/l*f;y+=dy/l*f}
      g.fillStyle=o.c;g.beginPath();g.arc(x,y,R,0,7);g.fill()}}
  const ask=()=>{if(!wait){wait=true;requestAnimationFrame(draw)}};draw();new ResizeObserver(ask).observe(cv);
  if(anim){const p={q:0};gsap.to(p,{q:1,ease:'none',onUpdate(){q=p.q;ask()},scrollTrigger:{trigger:cv,start:'top 88%',end:'center 56%',scrub:.5}});
    const o={v:0},fade=v=>gsap.to(o,{v,duration:v?.25:.5,overwrite:true,onUpdate(){near=o.v;ask()}});
    cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top;ask()});
    cv.addEventListener('pointerenter',()=>fade(1));for(const ev of['pointerleave','pointercancel'])cv.addEventListener(ev,()=>fade(0));
    gsap.from('.ph1>img',{scale:1.08,duration:1.2,ease:'power3.out'});
    gsap.fromTo('.sp img',{yPercent:-4},{yPercent:4,ease:'none',scrollTrigger:{trigger:'.sp',scrub:true}});
    $$('.prin span').forEach(e=>gsap.fromTo(e,{'--k':0},{'--k':1,ease:'none',scrollTrigger:{trigger:e,start:'top 88%',end:'top 52%',scrub:.4}}))}}

// About: the year rolls like a counter, and the first restaurant gives way to today's.
const yr=$('.yr');
if(yr){const ys=$$('.yl button'),yp=$('#yp'),w=$('.yw');yr.innerHTML='<span>'+[...'0123456789'].map(d=>`<i>${d}</i>`).join('')+'</span>';for(let i=0;i<3;i++)yr.append(yr.firstChild.cloneNode(true));
  const go=(b,k=ys.indexOf(b))=>{ys.forEach(x=>x.setAttribute('aria-pressed',x===b));[...b.dataset.y].forEach((d,i)=>yr.children[i].style.transform=`translateY(-${d}em)`);yp.textContent=b.dataset.t;$('p',w).textContent='The first Taco Bell, in Downey, 1962'+(k>1?', and one of today’s':'');w.style.setProperty('--w',Math.max(0,k-1)*10+'%');
    if(anim)gsap.fromTo(yp,{y:16,opacity:0},{y:0,opacity:1,duration:.4,ease:'power3.out',overwrite:true})};
  ys.forEach((b,i)=>{b.onclick=()=>go(b);b.onkeydown=e=>{const n=ys[i+({ArrowRight:1,ArrowLeft:-1}[e.key]||0)];if(n&&n!==b){e.preventDefault();n.focus();go(n)}}});go(ys[1]);
  if(anim){gsap.from('.jp img',{scale:1.12,ease:'none',scrollTrigger:{trigger:'.jobs',start:'top bottom',end:'bottom bottom',scrub:true}});$('.jp').style.overflow='hidden';
    gsap.from('.own li',{x:120,opacity:0,stagger:.12,duration:.7,ease:'power3.out',scrollTrigger:{trigger:'.own ul',start:'top 82%',once:true}});
    gsap.from('.world li',{y:24,opacity:0,stagger:.018,duration:.4,ease:'power3.out',scrollTrigger:{trigger:'.world ul',start:'top 88%',once:true}})}}
