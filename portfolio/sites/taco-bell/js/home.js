// First page.
const top1=$('.top'),hdr=()=>top1.classList.toggle('solid',scrollY>30);
addEventListener('scroll',hdr,{passive:true});hdr();
$('#low').textContent=Object.values(ITEMS).filter(i=>i.p<3&&!i.s&&!(i.from>DAY)).length;
$$('main a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const t=$(a.getAttribute('href'));e.preventDefault();travel(t.getBoundingClientRect().top+scrollY-(innerWidth>760?top1.offsetHeight:60)-(t.matches('#fest')?24:0));t.focus({preventScroll:true})}));

// The film plays once and rests on the sharp photo of the dip; it plays again when the opening comes back into view.
const film=$('.reel video');
if(!calm){film.addEventListener('playing',()=>film.classList.add('on'));film.addEventListener('ended',()=>film.classList.remove('on'));
  new IntersectionObserver(([e])=>{if(e.isIntersecting){if(film.ended)film.currentTime=0;film.play().catch(()=>{})}else film.pause()},{threshold:.25}).observe(film)}

// Two Quesaritos at one price: the burrito rolls out and the other rolls in.
const two=$('.two'),sides=$$('button',two),qs=$$('.qpic img'),Q=[['ghost-pepper-quesarito','The Quesarito with the heat of ghost pepper. For a limited time.'],['quesarito','Beef, rice, nacho cheese and chipotle sauce, wrapped in a cheese quesadilla.']];
let qi=0;
function pickQ(n){if(n===qi)return;const o=qi,d=n>o?1:-1,it=ITEMS[Q[n][0]];qi=n;
  sides.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));glideTo(two,sides[n]);
  $('.ques h3').textContent=it.n;$('.qd').textContent=Q[n][1];$('.ques .buy .price').textContent='$'+it.p.toFixed(2);const a=$('#qadd');a.dataset.add=Q[n][0];$('.vh',a).textContent=' '+it.n;
  if(calm||!window.gsap){qs.forEach((m,i)=>m.classList.toggle('on',i===n));return}
  gsap.killTweensOf(qs);qs[n].classList.add('on');
  gsap.to(qs[o],{xPercent:-d*45,rotation:-d*50,opacity:0,duration:.24,ease:'power2.in',onComplete(){qs[o].classList.remove('on');gsap.set(qs[o],{clearProps:'all'})}});
  gsap.fromTo(qs[n],{xPercent:d*45,rotation:d*50,opacity:0},{xPercent:0,rotation:0,opacity:1,duration:.5,delay:.1,ease:'power3.out',clearProps:'all'})}
sides.forEach((b,i)=>b.addEventListener('click',()=>pickQ(i)));
const placeQ=()=>glideTo(two,sides[qi]);placeQ();document.fonts?.ready.then(placeQ);addEventListener('resize',placeQ);

// January 7: the photo leans in to the one you point at, and back out when you leave the list.
const pic7=$('.tpic img'),looks=$$('.look');let held=null;
function lean(b){looks.forEach(x=>x.setAttribute('aria-pressed',x===b));if(!b){pic7.style.scale=pic7.style.translate='';return}
  const [x,y]=b.dataset.at.split(' ').map(parseFloat),z=1.75,lim=(z-1)*50,to=p=>Math.max(-lim,Math.min(lim,(50-p)*z));pic7.style.scale=z;pic7.style.translate=`${to(x)}% ${to(y)}%`}
looks.forEach(b=>{b.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&lean(b));b.addEventListener('click',()=>{held=held===b?null:b;lean(held)})});
$('.tt ul').addEventListener('pointerleave',()=>lean(held));

// Rewards: 10 points a dollar, a free item every 250, Fire! at 2,000.
const sp=$('#spend'),play=$('.play'),spots=$$('.arch li'),bigf=$('.bigf');let free=0,run=null;
function feed(v){
  const pts=v*10,f=Math.floor(pts/250),hot=pts>=2000,left=25-v%25;
  sp.value=v;sp.style.setProperty('--v',`calc(22px + (100% - 44px)*${v/200})`);sp.setAttribute('aria-valuetext',`$${v}: ${pts.toLocaleString('en-US')} points, ${f} free item${f===1?'':'s'}${hot?', Fire! unlocked':''}`);
  $('#rs').textContent='$'+v;$('#rp').textContent=pts.toLocaleString('en-US');$('#rf').textContent=f;$('#rw').textContent=f===1?'free item':'free items';
  $('#next2').textContent=hot?'2,000 points in a year unlocks Fire!: 11 points for every $1, and more food to choose from.':f?`$${left} more for the next one. You choose each item.`:`$${left} to your first free item. You choose it.`;
  spots.forEach((s,i)=>s.classList.toggle('got',i<f));play.classList.toggle('hot',hot);bigf.style.setProperty('--f',(.3+.7*v/200).toFixed(3));
  // The flame jumps each time it gives something.
  if(f>free&&!calm)$('svg',bigf).animate({scale:['1','1.16 .88','.92 1.18','1']},{duration:460,easing:'ease-out'});
  free=f;
}
function feedTo(v,t=.9){run?.kill();if(calm||!window.gsap){feed(v);return}const o={v:+sp.value};run=gsap.to(o,{v,duration:t,ease:'power2.inOut',onUpdate:()=>feed(Math.round(o.v))})}
sp.addEventListener('input',()=>{touched=true;run?.kill();feed(+sp.value)});
spots.forEach(s=>s.addEventListener('click',()=>{touched=true;feedTo(+s.dataset.d)}));
let touched=false;feed(0);
const mine=$('#mybag'),inBag=()=>Math.min(200,Math.floor(Bag.total()/100));
function bagLine(){const n=Bag.points();mine.hidden=!n;mine.textContent=`Your bag earns ${n.toLocaleString('en-US')} points. Try it`}
mine.addEventListener('click',()=>{touched=true;feedTo(inBag())});
bagLine();new MutationObserver(bagLine).observe($('#bagb'),{attributes:true,attributeFilter:['aria-label']});
// It shows itself once, when it comes into view, unless the visitor is already using it.
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();if(!touched)feedTo(75,2)},{threshold:.55}).observe(play);

// The row under $3 slides by hand and by the arrows.
const row=$('#row'),ends=()=>{$('#prev').disabled=row.scrollLeft<8;$('#next').disabled=row.scrollLeft>row.scrollWidth-row.clientWidth-8};
// A press moves by whole foods, as many as fit.
const slide=d=>row.scrollBy({left:d*(row.clientWidth+34),behavior:calm?'instant':'smooth'});
$('#prev').addEventListener('click',()=>slide(-1));$('#next').addEventListener('click',()=>slide(1));
row.addEventListener('scroll',ends,{passive:true});addEventListener('resize',ends);ends();

$('.bigbell').addEventListener('click',()=>{if(calm||!window.gsap)return;gsap.killTweensOf('.bigbell svg');gsap.timeline().to('.bigbell svg',{rotation:-16,duration:.18,ease:'power2.out'}).to('.bigbell svg',{rotation:0,duration:2,ease:'elastic.out(1.1,.22)'})});

if(window.gsap)gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
  const scrub=(el,from,to,o={})=>gsap.fromTo(el,from,{...to,ease:'none',scrollTrigger:{trigger:o.t||el,start:o.s||'top bottom',end:o.e||'bottom top',scrub:true}});
  scrub('.reel',{yPercent:0},{yPercent:5},{t:'.film',s:'top top'});
  // The Quesarito rolls in from the left as the page comes up to it.
  scrub('.qpic',{xPercent:-22,rotation:-14},{xPercent:0,rotation:0},{e:'center 62%'});
  $$('.bowl').forEach((b,i)=>scrub($('img',b),{x:70+i*40},{x:0},{t:b,s:'top 110%',e:'top 72%'}));
  scrub('.hor>img',{y:60},{y:0},{e:'center 60%'});
  scrub('.tpic',{xPercent:-12},{xPercent:0},{e:'center 62%'});
  // The white page comes up with the curve of a bell's rim and flattens as it arrives.
  scrub('.rise',{'--rim':'9vw'},{'--rim':'0vw'},{e:'top 15%'});
  // The row would snap after the shifted foods, so it snaps only once they have landed.
  row.style.scrollSnapType='none';row.scrollLeft=0;
  gsap.from('#row li',{onComplete:()=>row.style.scrollSnapType='',x:160,stagger:.05,duration:.8,ease:'power3.out',clearProps:'transform',scrollTrigger:{trigger:'#row',start:'top 92%'}});
  $$('.kinds li').forEach((l,i)=>scrub(l,{y:50+(innerWidth>760?i%4*22:0)},{y:0},{e:'top 72%'}));
  if($('.fpic'))scrub('.fpic img',{yPercent:-10},{yPercent:0});
});

// Two Luxe Boxes: the second one shows what $2 more puts in the box.
{const lx=$('.lux'),set=$('.two',lx),bs=$$('button',set),ims=$$('.lpic img'),L=['classic-luxe-box','supreme-luxe-box'];let at=0;
const go=n=>{if(n===at)return;const d=n>at?1:-1;at=n;const it=ITEMS[L[n]];bs.forEach((b,i)=>b.setAttribute('aria-pressed',i===n));glideTo(set,bs[n]);
  $('.plus',lx).classList.toggle('in',!!n);$('.plus',lx).setAttribute('aria-hidden',!n);$('.price',lx).textContent='$'+it.p.toFixed(2);$('#ladd').dataset.add=$('#lpop').dataset.change=L[n];$('#ladd .vh').textContent=' '+it.n;
  ims.forEach((m,i)=>m.classList.toggle('on',i===n));if(!calm&&window.gsap){gsap.killTweensOf(ims);gsap.fromTo(ims[n],{xPercent:d*14,scale:.9,opacity:0},{xPercent:0,scale:1,opacity:1,duration:.45,ease:'power3.out',clearProps:'transform,opacity'})}};
bs.forEach((b,i)=>b.addEventListener('click',()=>go(i)));const put=()=>glideTo(set,bs[at]);put();document.fonts?.ready.then(put);addEventListener('resize',put);
if(!calm&&window.gsap)gsap.from('.lpic',{y:90,scale:.92,ease:'none',scrollTrigger:{trigger:'.lux',start:'top bottom',end:'top 30%',scrub:true}})}
