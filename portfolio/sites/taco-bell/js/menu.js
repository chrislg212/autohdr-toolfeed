// Menu page: search, the two switches and the part you are in. Ordering itself is in bag.js.
const q=$('#q'),box=$('.find-box'),items=$$('.it'),secs=$$('.sec'),rail=$('.rail'),links=$$('.rail a'),filt=$('.filt');
// Some foods stand in two parts, as on the real menu. The second one is left out of searches and counts.
const id=e=>e.id||e.dataset.dup,own=items.filter(e=>e.id);
const on=new Set(),narrow=matchMedia('(max-width:760px)');
const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f®]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const one=w=>w.length>3?w.replace(/ies$/,'y').replace(/(ch|sh|ss|x|to)es$/,'$1').replace(/([^s])s$/,'$1'):w;
// Everyday words for things the menu calls something else.
const SAME={meal:['meal','combo','box'],deal:['box','combo','value'],group:['party','meal'],party:['party'],soda:['pepsi','baja','soda'],pop:['drink'],drink:['drink'],coke:['pepsi'],cola:['pepsi'],slushie:['freeze'],slushy:['freeze'],dessert:['cinnamon'],sweet:['cinnamon'],veggie:['vegetarian'],vegetarian:['vegetarian'],meatless:['vegetarian'],guac:['guacamole'],hashbrown:['hash'],mountain:['mtn'],cheap:['value'],value:['value'],spicy:['spicy','jalapeno','chipotle','ghost'],hot:['hot','spicy','jalapeno','chipotle','ghost'],tater:['potato'],wrap:['crunchwrap','burrito'],salad:['salad','bowl']};
function near(a,b){ // true when a and b differ by one slip, or two in long words
  const m=a.length>6?2:a.length>3?1:0;if(!m||a[0]!==b[0]||Math.abs(a.length-b.length)>m)return a===b;
  let r=[...Array(b.length+1).keys()],o;
  for(let i=1;i<=a.length;i++){const n=[i];for(let j=1;j<=b.length;j++){n[j]=Math.min(r[j]+1,n[j-1]+1,r[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])n[j]=Math.min(n[j],o[j-2]+1)}o=r;r=n}
  return r[b.length]<=m;
}
items.forEach(e=>{const cat=$('h2',e.closest('.sec')).textContent;e.words=[...new Set(flat(ITEMS[id(e)].n+' '+ITEMS[id(e)].d+' '+cat+' '+ITEMS[id(e)].c+' '+(e.dataset.w||'')+(e.hasAttribute('data-v')?' vegetarian':'')).split(' ').map(one))]});
const every=new Set(items.flatMap(e=>e.words));
function hits(e,t){const list=SAME[t]||[t];return list.some(w=>e.words.some(x=>x.startsWith(w)))||(!SAME[t]&&![...every].some(x=>x.startsWith(t))&&e.words.some(x=>near(t,x)))}
let few=false;
function filter(){
  const t=flat(q.value).split(' ').map(one).filter(w=>w&&!['and','with','the','a','in','of','food'].includes(w));let n=0;
  const all1=!t.length&&!on.size;
  items.forEach(e=>{const ok=(e.id||all1)&&(!on.has('best')||e.hasAttribute('data-b'))&&(!on.has('veg')||e.hasAttribute('data-v'))&&(!on.has('low')||+e.dataset.p<3&&!e.hasAttribute('data-s')&&!(ITEMS[id(e)].from>DAY))&&t.every(w=>hits(e,w));e.hidden=!ok;if(e.id)n+=ok});
  secs.forEach((s,i)=>{const empty=!$('.it:not([hidden])',s);s.hidden=empty;links[i].classList.toggle('off',empty);links[i].toggleAttribute('aria-disabled',empty)});
  // A short list is shown as one grid, without the parts and their empty space.
  few=n>0&&n<own.length;document.body.classList.toggle('few',few);
  const bare=items.filter(e=>!e.hidden&&!$('.ph',e));items.forEach(e=>e.classList.remove('brk'));if(few){bare.forEach(e=>e.style.order=1);if(bare.length<n)bare[0]?.classList.add('brk')}else items.forEach(e=>e.style.order='');
  $('#none').hidden=n>0;$('#clr').hidden=!q.value;box.classList.toggle('has',!!q.value);
  $('#cnt').textContent=n===own.length?'':n===1?'1 item':n+' items';
  if(window.ScrollTrigger)ScrollTrigger.refresh();spy();
}
const top0=()=>$('.body').offsetTop-(narrow.matches?60:$('.tools').offsetHeight+$('.top').offsetHeight);
function toList(){if(scrollY>top0())scrollTo({top:top0(),behavior:'instant'})}
let was='';
q.addEventListener('input',()=>{filter();toList();
  if(!was&&q.value&&!calm&&window.gsap)gsap.fromTo('.it:not([hidden])',{y:22},{y:0,duration:.38,ease:'power3.out',stagger:{amount:.16},clearProps:'transform'});was=q.value});
q.addEventListener('keydown',e=>{if(e.key==='Escape'&&q.value){q.value=was='';filter()}if(e.key==='Enter')q.blur()});
$('#clr').addEventListener('click',()=>{q.value=was='';filter();q.focus()});
function set(k,yes){yes?on.add(k):on.delete(k);$$('button',filt).forEach(b=>b.setAttribute('aria-pressed',on.has(b.dataset.f)))}
const all=()=>{q.value=was='';set('best');set('veg');set('low');filter()};
$$('button',filt).forEach(b=>b.addEventListener('click',()=>{const yes=!on.has(b.dataset.f);if(narrow.matches)all();set(b.dataset.f,yes);filter();toList();
  if(!calm&&window.gsap)gsap.fromTo('.it:not([hidden])',{y:22},{y:0,duration:.38,ease:'power3.out',stagger:{amount:.16},overwrite:true,clearProps:'transform'})}));
$('#allveg').addEventListener('click',()=>{all();set('veg',true);filter();toList()});
$('#reset').addEventListener('click',()=>{all();q.focus()});

// The part being read is marked in the list: at the side on a computer, in the line that stays at the top on a phone.
const bar=()=>narrow.matches?60+rail.offsetHeight:$('.top').offsetHeight+$('.tools').offsetHeight;
let cur=null;
function spy(){if(few){if(narrow.matches&&cur){cur.removeAttribute('aria-current');cur=null;rail.scrollLeft=0}return}if(narrow.matches){mark(links[Math.max(0,secs.findIndex(s=>s.matches('.here')))]);return}const y=bar()+(narrow.matches?60:120);let a=null;secs.forEach((s,i)=>{if(!s.hidden&&(!a||s.getBoundingClientRect().top<y))a=links[i]});
  mark(a)}
function mark(a){if(a!==cur){cur?.removeAttribute('aria-current');cur=a;a?.setAttribute('aria-current','true');if(a&&narrow.matches)rail.scrollTo({left:a.offsetLeft-(innerWidth-a.offsetWidth)/2,behavior:calm?'instant':'smooth'})}if(a)glideTo(rail,a)}
addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);
const place=e=>e.getBoundingClientRect().top+scrollY-bar()-(narrow.matches?16:24);
// On a phone one part is open at a time, and each ends with the way to the next one.
function part(i,keep){secs.forEach((s,n)=>s.classList.toggle('here',n===i));if(few)all();spy();if(keep)return;if(window.ScrollTrigger)ScrollTrigger.refresh();toList();
  if(!calm&&window.gsap)gsap.fromTo($$('.it',secs[i]).slice(0,9),{y:26,opacity:0},{y:0,opacity:1,duration:.38,ease:'power3.out',stagger:.03,overwrite:true,clearProps:'transform,opacity'})}
secs.forEach((s,i)=>{const n=secs[i+1];if(!n)return;const b=document.createElement('button');b.type='button';b.className='nxp';b.innerHTML='<small>Next</small>';b.append($('h2',n).textContent);b.onclick=()=>{part(i+1);n.tabIndex=-1;n.focus({preventScroll:true})};s.append(b)});
const strip=()=>narrow.matches?rail.append(filt):$('.tools').insertBefore(filt,$('#cnt'));strip();narrow.addEventListener('change',()=>{strip();filter()});secs[0].classList.add('here');
links.forEach((a,i)=>a.addEventListener('click',e=>{e.preventDefault();if(narrow.matches){part(i);return}if(secs[i].hidden)all();travel(place(secs[i]));secs[i].tabIndex=-1;secs[i].focus({preventScroll:true})}));

// Photos rise a little as they come up the page.
if(window.gsap)gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{$$('.ph img').forEach(im=>gsap.fromTo(im,{y:26},{y:0,ease:'none',scrollTrigger:{trigger:im.parentNode,start:'top bottom',end:'bottom 70%',scrub:true}}))});

// Arriving from the first page at one dish, at "under $3", or ready to customize.
filter();
const arrive=()=>{const h=decodeURIComponent(location.hash.slice(1));if(!h)return;
  const only={'under-3':'low','best-sellers':'best',vegetarian:'veg'}[h];if(only){all();set(only,true);filter();scrollTo({top:0,behavior:'instant'});return}
  const c=h.startsWith('change-')&&h.slice(7),e=document.getElementById(c||h);if(!e)return;if(narrow.matches)part(secs.indexOf(e.closest('.sec')),true);
  scrollTo({top:place(e),behavior:'instant'});if(e.matches('.it'))e.classList.add('hit');
  if(c&&ITEMS[c])Bag.change(c,$('.chg',e)||$('.nmb',e))};
addEventListener('hashchange',arrive);
addEventListener('load',()=>{arrive();document.fonts?.ready.then(spy)});
