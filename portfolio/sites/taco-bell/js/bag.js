// Ordering, on both pages: Add, the customize window, the bag, pickup and the finish. Practice only: nothing leaves this page.
const Bag=(()=>{
const MORE=['tomatoes','sour cream'],PAIR={'nacho-cheese-doritos-locos-tacos':'nacho-cheese-doritos-locos-tacos-supreme','crunchy-taco':'crunchy-taco-supreme','soft-taco':'soft-taco-supreme'},MAX=99;
const can=!calm&&!!window.gsap,money=c=>c?'$'+(c/100).toFixed(2):'Free',list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a.at(-1);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const safe=s=>s.replace(/[&<>"]/g,c=>`&#${c.charCodeAt()};`);

// With tomatoes and sour cream a taco is the menu's own Supreme, and without them a Supreme is the plain one.
function real(id,o){
  const has=a=>MORE.every(x=>a.includes(x)),less=a=>a.filter(x=>!MORE.includes(x)),base=Object.keys(PAIR).find(k=>PAIR[k]===id);
  if(PAIR[id]&&has(o.add))return{id:PAIR[id],out:o.out,add:less(o.add)};
  if(base&&has(o.out))return{id:base,out:less(o.out),add:o.add};
  return{id,out:o.out,add:o.add};
}
const unit=(id,o)=>{const r=real(id,o);return Math.round(ITEMS[r.id].p*100)+r.add.reduce((s,x)=>s+Math.round(EXTRAS[x]*100),0)};
const key=l=>[l.id,[...l.out].sort(),[...l.add].sort()].join('|');
const words=l=>{const p=l.add.find(x=>POP.includes(x)),a=l.add.filter(x=>x!==p);return[l.out.length?'No '+list(l.out):'',a.length?(l.out.length?'add ':'Add ')+list(a):'',p?'With '+p:ITEMS[l.id].pop?'Pick the drink at the restaurant':''].filter(Boolean).join(', ')};
const cals=it=>`${it.cal} cal${it.each?' each':''}`;

// ---- what is in the bag, kept between visits where the browser allows it
let lines=[],gone=null;
const good=l=>l&&ITEMS[l.id]&&Array.isArray(l.out)&&Array.isArray(l.add)&&l.add.every(x=>x in EXTRAS)&&l.q>0;
function load(){try{const a=JSON.parse(localStorage.getItem('tb-bag'));if(Array.isArray(a))lines=a.filter(good).map(l=>({id:l.id,out:l.out,add:l.add,q:Math.min(MAX,Math.round(l.q)||1)}))}catch{}}
function keep(){try{localStorage.setItem('tb-bag',JSON.stringify(lines))}catch{}}
const count=()=>lines.reduce((s,l)=>s+l.q,0),total=()=>lines.reduce((s,l)=>s+l.q*unit(l.id,l),0);
const copy=()=>lines.map(l=>({...l}));
load();

// Rewards: 10 points for every full dollar, a free item at every 250.
const points=()=>Math.floor(total()/100)*10;

// ---- small movements
// Only the figures that changed roll over; the text itself is right from the first instant.
function roll(e,t,up=true){
  const old=e.dataset.t??e.textContent;if(old===t)return;e.dataset.t=t;gsap0(e);
  if(!can||!old){e.textContent=t;return}
  e.textContent='';const n=[...t],o=[...old],d=n.length-o.length,from=/^\$|^\d/.test(t);
  const mv=n.map((c,i)=>{const was=(from?o[i-d]:o[i])??'',s=el('i','rl',c);e.append(s);if(was===c)return null;s.dataset.o=was;s.classList.add(up?'up':'dn');return s}).filter(Boolean);
  gsap.fromTo(mv,{yPercent:up?100:-100},{yPercent:0,duration:.36,ease:'power3.out',stagger:.03,onComplete:()=>{if(e.dataset.t===t)e.textContent=t}});
}
function gsap0(e){if(window.gsap)gsap.killTweensOf([...e.children])}
const ring=()=>{if(!calm)$$('.top .bell').forEach(b=>b.animate({rotate:['0deg','-17deg','11deg','-5deg','0deg']},{duration:760,easing:'cubic-bezier(.2,.8,.25,1)'}))};
const BELL=()=>$('.top .bell path')?.getAttribute('d')||'';
const bell=c=>`<svg class="${c}" viewBox="0 0 31 28" aria-hidden="true"><path d="${BELL()}"/></svg>`;
const btn=$('#bagb');let air=0;
function number(up=true){const n=Math.max(0,count()-air),e=$('.bagn',btn);roll(e,String(n),up);btn.classList.toggle('has',n>0);btn.setAttribute('aria-label',count()?`Open your bag, ${count()} item${count()>1?'s':''}`:'Open your bag, empty')}
function give(){if(!calm)$('svg',btn).animate({scale:['1','1.2 .8','.92 1.1','1'],rotate:['0deg','9deg','-5deg','0deg']},{duration:420,easing:'ease-out'})}
// The food swings down and up into the bag, like the clapper of a bell.
function fly(img,q){
  const done=()=>{air-=q;number();give();if(!air)ring()},r=img?.getBoundingClientRect?.();
  if(!can||air>12*q||document.hidden){number();give();return}
  air+=q;number();
  const ok=r&&r.width>4&&r.bottom>0&&r.top<innerHeight,f=el('div','fly');
  const a=ok?r:{x:innerWidth/2-40,y:innerHeight*.55,width:80,height:72};
  f.append(img?img.cloneNode():'');if(!img)f.innerHTML=bell('');
  f.firstChild.removeAttribute('style');f.style.cssText=`width:${a.width}px;height:${a.height}px`;document.body.append(f);
  try{f.popover='manual';f.showPopover()}catch{}
  const b=btn.getBoundingClientRect(),x0=a.x,y0=a.y,x1=b.x+b.width/2-a.width/2,y1=b.y+b.height/2-a.height/2,dip=Math.max(y0,y1)+Math.min(170,innerHeight*.2),s1=30/Math.max(a.width,a.height),p={t:0};
  const put=()=>{const t=p.t,u=1-t;gsap.set(f,{x:u*u*x0+2*u*t*((x0+x1)/2)+t*t*x1,y:u*u*y0+2*u*t*dip+t*t*y1,rotation:Math.sin(t*Math.PI)*-26,scale:1+(s1-1)*t*t,opacity:t>.94?(1-t)/.06:1})};
  put();gsap.to(p,{t:1,duration:.62,ease:'power1.in',onUpdate:put,onComplete:()=>{f.remove();done()}});
  if(ok&&img&&!img.closest('dialog'))img.animate({scale:['1','.86','1.03','1']},{duration:380,easing:'ease-out'});
}
const say=t=>{const s=$('#bagsay');s.textContent='';s.textContent=t};

// ---- windows: one list of what is open, so Back always closes the top one
const open=[];let going=null;
function opened(shut){const w={shut};open.push(w);try{history.pushState({w:open.length},'')}catch{}}
function back(){const top=open.at(-1);if(!top||going===top)return;let s;try{s=history.state?.w}catch{}
  const now=()=>{while(open.includes(top))open.pop().shut()};
  if(s!==open.length){now();return}going=top;history.back();setTimeout(now,400)}
addEventListener('popstate',e=>{const w=e.state?.w||0;going=null;if(w>open.length){history.go(open.length-w);return}while(open.length>w)open.pop().shut()});
addEventListener('load',()=>{try{if(history.state?.w&&!open.length)history.replaceState(null,'')}catch{}});
function wire(d){
  d.addEventListener('cancel',e=>{e.preventDefault();back()});
  d.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();back()}});
  // Only a press that starts and ends outside the window closes it, so a drag inside never loses what was chosen.
  let away=false;const out=e=>{const r=d.getBoundingClientRect();return e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)};
  d.addEventListener('pointerdown',e=>{away=out(e)});
  d.addEventListener('click',e=>{if(away&&out(e))back();away=false});
}
const phone=()=>innerWidth<=760;
function show(d,from,slide){
  const again=d.open;if(!again)d.showModal();void d.offsetWidth;d.classList.add('on');if(!can)return;
  gsap.killTweensOf(d);
  if(slide){gsap.fromTo(d,{yPercent:again?gsap.getProperty(d,'yPercent'):100},{yPercent:0,duration:.42,ease:'power3.out',clearProps:'transform'});return}
  const r=d.getBoundingClientRect(),b=from?.isConnected?from.getBoundingClientRect():r;d.at=[b.x+b.width/2-r.x,b.y+b.height/2-r.y];
  const o={r:again&&d.rad?d.rad:16},R=Math.hypot(Math.max(d.at[0],r.width-d.at[0]),Math.max(d.at[1],r.height-d.at[1]));d.full=R;
  const put=()=>{d.rad=o.r;d.style.clipPath=`circle(${o.r}px at ${d.at[0]}px ${d.at[1]}px)`};put();
  d.tw?.kill();d.tw=gsap.to(o,{r:R,duration:.46,ease:'power2.inOut',onUpdate:put,onComplete:()=>{d.style.clipPath='';d.rad=0}});
}
function hide(d,slide,after){
  d.classList.remove('on');const end=()=>{d.close();d.style.clipPath='';d.rad=0;if(window.gsap)gsap.set(d,{clearProps:'transform'});after?.()};
  if(!can){end();return}gsap.killTweensOf(d);d.tw?.kill();
  if(slide){gsap.to(d,{yPercent:100,duration:.24,ease:'power2.in',onComplete:end});return}
  const o={r:d.rad||d.full||1500};d.tw=gsap.to(o,{r:0,duration:.24,ease:'power2.in',onUpdate:()=>{d.rad=o.r;d.style.clipPath=`circle(${o.r}px at ${d.at[0]}px ${d.at[1]}px)`},onComplete:end});
}
const STEP='<button type="button" class="mn" aria-label="One less">&minus;</button><output class="qn">1</output><button type="button" class="pl" aria-label="One more">+</button>';
const X=t=>`<button type="button" class="x" aria-label="${t}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>`;
document.body.insertAdjacentHTML('beforeend',`<p id="bagsay" class="vh" role="status"></p>
<dialog id="chd" aria-labelledby="chn"><div class="cpic" aria-hidden="true"></div>
<div class="copt"><h2 id="chn" tabindex="-1"></h2><p class="pc"></p><p class="cds"></p>
<fieldset class="cin"><legend>What’s in it <small>Press to leave out</small></legend><div class="opts"></div></fieldset><fieldset class="cpop"><legend></legend><div class="opts"></div></fieldset><fieldset class="cex"><legend>Extras</legend><div class="opts"></div></fieldset></div>
<div class="cbar"><p class="csup" role="status"></p><div class="step">${STEP}</div><button type="button" class="btn big cgo"><span class="cwd">Add to bag</span><span class="price"></span></button></div>${X('Close')}</dialog>
<dialog id="bagd" aria-label="Your bag"><section class="view vbag"><div class="dtop"><h2 tabindex="-1">Your bag</h2><button type="button" class="quiet emp">Empty bag</button>${X('Close your bag')}</div>
<div class="scroll"><ul class="lines"></ul><div class="nil"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 11h18l2 17H5zM11.500 14V9a4.500 4.500 0 0 1 9 0v5"/></svg><p>Your bag is empty.</p><a class="btn big" href="menu.html">See the menu</a></div></div>
<div class="undo" hidden><span></span><button type="button">Undo</button></div>
<div class="dfoot"><p class="sub"><span>Subtotal</span><b class="price"></b></p><p class="tax">Tax is added at the restaurant.</p><button type="button" class="pts" data-join><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.6 1.500c.5 4.300 6.400 6.600 6.400 12.700a7 7 0 0 1-14 0c0-3 1.500-5 3.100-6.500.1 2 .8 3.200 1.900 3.800C9.800 7.500 10.600 4 12.600 1.500z"/></svg><span>Members earn <b></b> points on this</span></button><button type="button" class="btn big topick">Choose pickup</button></div></section>
<section class="view vpick" inert><div class="dtop"><button type="button" class="bk" aria-label="Back to your bag"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button><h2 tabindex="-1">Pickup</h2>${X('Close pickup')}</div>
<form class="scroll"><fieldset class="big2"><legend>Where</legend><label><input type="radio" name="how" value="Drive-thru" checked><i></i><span>Drive-thru</span></label><label><input type="radio" name="how" value="Inside"><i></i><span>Inside</span></label></fieldset>
<fieldset class="big2"><legend>When</legend><label><input type="radio" name="when" value="now" checked><i></i><span>As soon as possible</span></label><label><input type="radio" name="when" value="later"><i></i><span>Later</span></label></fieldset>
<div class="late"><fieldset class="times"><legend class="vh">Time</legend></fieldset><p class="tax">Opening hours differ by restaurant.</p></div></form>
<div class="dfoot"><p class="sub"><span>Subtotal</span><b class="price"></b></p><button type="button" class="btn big place">Place practice order</button><p class="tax">For practice: nothing is sent or charged.</p></div></section>
<section class="view vfin" inert><div class="sackbox" aria-hidden="true"><div class="sackw"><div class="sack"><div class="sb"></div><div class="drops"></div><div class="sf">${bell('sbell')}</div><div class="fl"></div></div></div></div>
<div class="ftx"><h2 tabindex="-1">All packed.</h2><p class="fno"></p><p class="fhow"></p><ul class="fli"></ul><p class="fpt"></p><p class="fnote">This was a practice order. Nothing was sent to Taco Bell.</p><div class="fbt"><button type="button" class="btn big new">Start a new order</button><a class="ln" data-out target="_blank" rel="noopener" href="https://www.tacobell.com/food">Order for real at tacobell.com</a></div></div></section></dialog>`);
btn.type='button';btn.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 11h18l2 17H5zM11.500 14V9a4.500 4.500 0 0 1 9 0v5"/></svg><span class="bagn" aria-hidden="true">0</span>';

// ---- customize
const chd=$('#chd'),pic=$('.cpic',chd);let cur=null,chFrom=null,chSlide=false;
wire(chd);$('.x',chd).onclick=back;
function photo(id){
  const k=ITEMS[id].k;if(pic.dataset.k===String(k))return;const old=[...pic.children],first=!old.length;pic.dataset.k=k;chd.classList.toggle('nopic',!k);
  let im;if(k){im=el('img');im.src=`img/${k}.webp`;im.alt='';im.draggable=false;pic.append(im)}
  if(old.length&&can){gsap.to(old,{opacity:0,rotation:8,duration:.16,onComplete:()=>old.forEach(o=>o.remove())});if(im)gsap.from(im,{opacity:0,rotation:-12,transformOrigin:'50% -20%',duration:.45,ease:'power3.out'})}else old.forEach(o=>o.remove());
}
function paint(up=true){
  const r=real(cur.id,cur),it=ITEMS[r.id],one=unit(cur.id,cur),c=$('.cgo',chd);
  photo(it.k||!ITEMS[cur.id].k?r.id:cur.id);
  $('#chn').textContent=it.n;$('.csup',chd).textContent=r.id!==cur.id?`That makes it a ${it.n}, ${money(unit(r.id,{out:[],add:[]}))} on the menu.`:ITEMS[cur.id].in&&cur.out.length===ITEMS[cur.id].in.length&&!cur.add.length?'Nothing is left inside.':'';
  // Calories are only known for a dish as the menu has it.
  const cal=$('.pc .cal',chd);if(cal){cal.hidden=!it.pop&&!!(r.out.length||r.add.length)||!it.cal;cal.textContent=cals(it)}$('.cds',chd).textContent=it.d;
  roll($('.pc .price',chd),money(one),up);roll($('.qn',chd),String(cur.q),up);roll($('.price',c),money(one*cur.q),up);
  $('.mn',chd).disabled=cur.q<2;$('.pl',chd).disabled=cur.q>=MAX;
  c.setAttribute('aria-label',`${cur.line?'Save':'Add to bag'}, ${money(one*cur.q)}`);
}
function change(id,from,line){
  const it=ITEMS[id];if(!it||open.at(-1)?.chg)return;
  cur={id,out:[...line?.out||[]],add:[...line?.add||[]],q:line?.q||1,line};chFrom=from;
  pic.replaceChildren();delete pic.dataset.k;
  $('.pc',chd).innerHTML='<span class="price"></span>';if(it.cal)$('.pc',chd).append(el('span','cal',cals(it)));
  $('.cds',chd).textContent=it.d;
  const row=(w,on,extra)=>`<label><input type="checkbox" value="${safe(w)}" ${on?'checked':''} ${extra?'data-x':''}><i></i><span>${safe(w[0].toUpperCase()+w.slice(1))}</span>${extra?`<b class="price">$${EXTRAS[w].toFixed(2)}</b>`:''}</label>`;
  for(const f of $$('fieldset',chd))f.hidden=f.matches('.cpop')?!it.pop:!it.in;
  if(it.pop){$('.cpop legend',chd).textContent=`Your ${it.pop} drink`;$('.cpop .opts',chd).innerHTML=['',...POP].map(w=>`<label><input type="radio" name="pop" value="${safe(w)}" ${(cur.add[0]||'')===w?'checked':''}><i></i><span>${safe(w||'Pick it at the restaurant')}</span></label>`).join('')}
  if(it.in){$('.cin .opts',chd).innerHTML=it.in.map(w=>row(w,!cur.out.includes(w))).join('');$('.cex .opts',chd).innerHTML=Object.keys(EXTRAS).filter(w=>!it.in.includes(w)).map(w=>row(w,cur.add.includes(w),true)).join('')}
  $('.cwd',chd).textContent=line?'Save':'Add to bag';chd.classList.toggle('simple',!it.in&&!it.pop);
  for(const e of $$('.qn,.cgo .price,.pc .price',chd)){e.textContent='';delete e.dataset.t}
  paint();$('.copt',chd).scrollTop=0;
  show(chd,from);peek();$('#chn').focus({preventScroll:true});
  opened(()=>{hide(chd,false,()=>chFrom?.isConnected&&chFrom.focus({preventScroll:true}))});open.at(-1).chg=true;
  const ph=!line&&from?.closest?.('[data-fly]'),a=ph&&$('img',ph)?.getBoundingClientRect(),im=$('img',pic);
  if(can&&a?.width&&im){const go=()=>{const b=im.getBoundingClientRect();if(b.width)gsap.from(im,{x:a.x+a.width/2-b.x-b.width/2,y:a.y+a.height/2-b.y-b.height/2,scale:a.width/b.width,duration:.5,ease:'power3.out'})};im.complete&&im.naturalWidth?go():im.onload=go}
}
// When the extras do not all fit, the last row in view is cut in half, so it is plain that the list goes on.
function peek(){const c=$('.copt',chd),x=$$('fieldset',chd).filter(f=>!f.hidden).at(-1);if(!x)return;x.style.marginTop='';if(c.scrollHeight<=c.clientHeight+6)return;
  const edge=c.getBoundingClientRect().bottom-34,t=$$('label',x).map(l=>l.getBoundingClientRect().top).filter(y=>y<=edge).at(-1);
  if(t!=null)x.style.marginTop=parseFloat(getComputedStyle(x).marginTop)+edge-t+'px'}
addEventListener('resize',()=>{if(chd.open)peek()});
chd.addEventListener('change',e=>{const b=e.target,w=b.value;if(b.type==='radio'){cur.add=w?[w]:[];paint();return}const a=b.hasAttribute('data-x')?cur.add:cur.out,i=a.indexOf(w);i<0?a.push(w):a.splice(i,1);
  const more=b.checked;paint(more);const im=$('img',pic);if(can&&im&&!gsap.isTweening(im))gsap.fromTo(im,{rotation:more?-5:5},{rotation:0,transformOrigin:'50% -20%',duration:.5,ease:'back.out(2.5)'})});
$('.mn',chd).onclick=()=>{if(cur.q>1){cur.q--;paint(false)}};$('.pl',chd).onclick=()=>{if(cur.q<MAX){cur.q++;paint()}};
$('.cgo',chd).onclick=()=>{if(!open.at(-1)?.chg)return;const c=cur,im=$('img',pic);
  if(c.line){const i=lines.findIndex(l=>key(l)===key(c.line)),r={...real(c.id,c),q:c.q};if(i>=0){lines.splice(i,1);const j=lines.findIndex(l=>key(l)===key(r));if(j>=0)lines[j].q=Math.min(MAX,lines[j].q+r.q);else lines.splice(i,0,r)}gone=null;keep();number();draw();const k=key(r);chFrom=$$('.lines>li').find(l=>l.dataset.k===k)?.querySelector('.ed')||$('.vbag h2')}
  else add(c.id,{out:c.out,add:c.add,qty:c.q},im);
  back()};

// ---- adding
function add(id,o={},img){
  if(!ITEMS[id])return;if(ITEMS[id].from>DAY){say('Not on sale yet.');return}const r=real(id,{out:o.out||[],add:o.add||[]}),q=o.qty||1,k=key(r),l=lines.find(x=>key(x)===k),n=Math.min(q,MAX-(l?.q||0));
  if(n<1){say(`${MAX} is the most of one item.`);return}
  if(l)l.q+=n;else lines.push({...r,q:n});gone=null;keep();say(`${ITEMS[r.id].n} added. ${count()} in your bag.`);fly(img,n);if(bagd.open)draw();
}
document.addEventListener('click',e=>{
  const b=e.target.closest?.('[data-add]'),c=!b&&e.target.closest?.('[data-change]');
  if(c){e.preventDefault();change(c.dataset.change,c);if(!c.matches('button'))chFrom=$('.nmb',c.closest('[data-fly]')||document);return}if(!b)return;e.preventDefault();
  const box=b.closest('[data-fly]');add(b.dataset.add,{},(box&&$('img',box))||(b.dataset.from&&$(b.dataset.from+(b.dataset.from.endsWith('img')?'':' img'))||b.dataset.from&&$(b.dataset.from))||null);
  const t=$('[data-say]',b)||(!b.children.length||b.dataset.w0?b:null);if(!t)return;t.dataset.w0??=t.textContent;roll(t,'Added');clearTimeout(t.tm);t.tm=setTimeout(()=>roll(t,t.dataset.w0),1100);
});

// ---- the bag
const bagd=$('#bagd'),ul=$('.lines',bagd),undo=$('.undo',bagd);let view='bag',bagSlide=false;
wire(bagd);$$('.x',bagd).forEach(x=>x.onclick=()=>{view==='pick'?closeAll():back()});
function closeAll(){const n=open.length;let s;try{s=history.state?.w}catch{}const now=()=>{while(open.length)open.pop().shut()};if(s===n&&n){if(going)return;going=open.at(-1);history.go(-n);const w=going;setTimeout(()=>{if(open.includes(w))now()},400)}else now()}
function row(l){
  const li=el('li');li.dataset.k=key(l);const it=ITEMS[l.id];
  li.innerHTML=`<div class="lp">${it.k?`<img src="img/${it.k}.webp" alt="" draggable="false">`:bell('')}</div><div class="lt"><h3>${safe(it.n)}</h3><p>${safe(words(l))}</p><div class="la">${it.in||it.pop?`<button type="button" class="ed">${it.pop?'Change drink':'Edit'}</button>`:''}<button type="button" class="rm">Remove</button></div></div><div class="lr"><b class="price"></b><div class="step">${STEP}</div></div>`;
  for(const[c,t]of[['ed',it.pop?'Change drink,':'Edit'],['rm','Remove'],['mn','One less'],['pl','One more']])$('.'+c,li)?.setAttribute('aria-label',`${t} ${it.n}`);
  return li;
}
function draw(up=true){
  const was=new Map($$(':scope>li:not(.bye)',ul).map(x=>[x.dataset.k,x])),top=new Map([...was].map(([k,x])=>[k,x.getBoundingClientRect().top]));
  const now=lines.map(l=>{const k=key(l),li=was.get(k)||row(l);was.delete(k);roll($('.qn',li),String(l.q),up);roll($('.price',li),money(l.q*unit(l.id,l)),up);$('.pl',li).disabled=l.q>=MAX;return li});
  const u=ul.getBoundingClientRect();
  for(const[k,x]of was){if(!can||!bagd.open){x.remove();continue}x.classList.add('bye');x.inert=true;x.style.top=top.get(k)-u.top+'px';gsap.to(x,{xPercent:-112,opacity:0,duration:.22,delay:lines.length?0:.05*[...was.keys()].indexOf(k),ease:'power2.in',onComplete:()=>x.remove()})}
  now.forEach((x,i)=>{if(ul.children[i]!==x)ul.insertBefore(x,ul.children[i]||null)});
  if(can&&bagd.open&&top.size)now.forEach(x=>{const a=top.get(x.dataset.k),d=a==null?0:a-x.getBoundingClientRect().top;if(a==null)gsap.fromTo(x,{xPercent:30,opacity:0},{xPercent:0,opacity:1,duration:.3,ease:'power3.out',clearProps:'transform,opacity'});else if(Math.abs(d)>1)gsap.fromTo(x,{y:d},{y:0,duration:.34,delay:was.size?.17:0,ease:'power3.out',clearProps:'transform'})});
  const none=!lines.length;bagd.classList.toggle('bare',none);for(const e of $$('.sub .price',bagd))roll(e,money(total()),up);roll($('.pts b',bagd),String(points()),up);
  undo.hidden=!gone;if(gone)$('span',undo).textContent=gone.t;
}
const go=v=>{const a=$('.v'+view,bagd),b=$('.v'+v,bagd),fwd=v!=='bag';if(a===b)return;view=v;a.inert=true;b.inert=false;b.style.visibility='visible';const end=()=>{for(const x of $$('.view',bagd)){x.style.visibility=x===$('.v'+view,bagd)?'visible':'hidden';if(window.gsap)gsap.set(x,{clearProps:'transform'})}};
  if(!can||v==='fin'||a.matches('.vfin')){end();return}gsap.killTweensOf([a,b]);gsap.fromTo(b,{xPercent:fwd?100:-35},{xPercent:0,duration:.36,ease:'power3.out'});gsap.to(a,{xPercent:fwd?-35:100,duration:.36,ease:'power3.out',onComplete:end});b.style.zIndex=fwd?2:1;a.style.zIndex=fwd?1:2};
function reset(){bagd.classList.remove('fin');go('bag');gone=null}
function openBag(from=btn){
  if(open.some(w=>w.bag))return;reset();draw();for(const e of $$('.qn,.price',bagd))if(e.dataset.t!=null){gsap0(e);e.textContent=e.dataset.t}
  bagSlide=phone();show(bagd,btn,bagSlide);$('.vbag h2').focus({preventScroll:true});
  opened(()=>hide(bagd,bagSlide&&!bagd.classList.contains('fin'),()=>{reset();btn.focus({preventScroll:true})}));open.at(-1).bag=true;
}
btn.onclick=()=>openBag();
ul.addEventListener('click',e=>{const b=e.target.closest('button'),li=b?.closest('li');if(!li)return;const i=lines.findIndex(l=>key(l)===li.dataset.k),l=lines[i];if(!l)return;
  if(b.matches('.ed')){change(l.id,b,{...l});return}
  if(b.matches('.pl')){if(l.q<MAX)l.q++;gone=null;keep();number();draw();return}
  if(b.matches('.mn')&&l.q>1){l.q--;gone=null;keep();number(false);draw(false);return}
  gone={lines:copy(),t:`${ITEMS[l.id].n} removed`};lines.splice(i,1);keep();number(false);draw(false);say(gone.t);$('button',undo).focus({preventScroll:true})});
$('.emp',bagd).onclick=()=>{if(!lines.length)return;gone={lines:copy(),t:'Bag emptied'};lines=[];keep();number(false);draw(false);say(gone.t);$('button',undo).focus({preventScroll:true})};
$('button',undo).onclick=()=>{if(!gone)return;lines=gone.lines;gone=null;keep();number();draw();say('Put back.');$('.vbag h2').focus({preventScroll:true})};
$('.nil a',bagd).addEventListener('click',e=>{if(document.body.classList.contains('menu')){e.preventDefault();back()}});

// ---- pickup
const form=$('form',bagd),late=$('.late',bagd),Q=18e5;
function times(){const t0=Math.ceil((Date.now()+6e5)/Q)*Q,day=new Date().getDate();$('.times',bagd).innerHTML='<legend class="vh">Time</legend>'+[...Array(12).keys()].map(i=>{const d=new Date(t0+i*Q),t=d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});return`<label><input type="radio" name="at" value="${+d}" data-w="${t}${d.getDate()!==day?' tomorrow':''}" ${i?'':'checked'}><span>${t}</span></label>`}).join('')}
function when(){const on=form.when.value==='later';late.inert=!on;if(!can){late.style.height=on?'auto':0;return}gsap.to(late,{height:on?'auto':0,duration:.32,ease:'power3.out',onUpdate:on&&!phone()?()=>{form.scrollTop=form.scrollHeight}:null})}
late.inert=true;form.addEventListener('submit',e=>e.preventDefault());form.addEventListener('change',e=>{if(e.target.name==='when')when()});
$('.topick',bagd).onclick=()=>{if(!lines.length||view!=='bag')return;const k=form.at?.value;times();const o=k&&$(`[name=at][value="${k}"]`,form);if(o)o.checked=true;go('pick');$('.vpick h2').focus({preventScroll:true});opened(()=>{if(view==='pick'){go('bag');$('.topick',bagd).focus({preventScroll:true})}})};
$('.bk',bagd).onclick=back;
$('.place',bagd).onclick=()=>{
  if(!lines.length||view!=='pick')return;const on=form.when.value==='later',at=on&&$('[name=at]:checked',form);
  if(at&&+at.value<Date.now()){times();say('That time has passed. Please choose another.');return}
  finish(form.how.value,on?'at '+at.dataset.w:'as soon as possible');
};

// ---- the finish
let tl=null;
const fli=$('.fli',bagd),fade=()=>{const more=fli.scrollHeight-fli.clientHeight-fli.scrollTop>6;fli.classList.toggle('more',more);if(fli.scrollHeight>fli.clientHeight+6)fli.tabIndex=0;else fli.removeAttribute('tabindex')};fli.addEventListener('scroll',fade,{passive:true});addEventListener('resize',fade);
function finish(how,t){
  const got=copy(),pt=points(),cost=money(total()),r=bagd.getBoundingClientRect();lines=[];gone=null;keep();number(false);
  const no=String(100+Math.floor(Math.random()*900)),f=$('.vfin',bagd),drops=$('.drops',f);
  const many=got.reduce((n,l)=>n+l.q,0);$('.fhow',f).textContent=`${many} item${many>1?'s':''}. ${how}, ${t}. ${cost} plus tax.`;
  $('.fli',f).replaceChildren(...got.map(l=>{const li=el('li'),w=words(l);li.append(el('b','',String(l.q)),el('span','',ITEMS[l.id].n+(w?`. ${w}`:'')));return li}));
  // At most seven fall, so a big order does not keep anyone waiting.
  const ks=got.flatMap(l=>Array(Math.min(l.q,3)).fill(ITEMS[l.id].k)).slice(0,7);
  drops.innerHTML=ks.map(k=>k?`<img src="img/${k}.webp" alt="">`:bell('')).join('');
  $('.fno',f).innerHTML='Practice order <b></b>';$('.fpt',f).textContent=pt?`A Rewards member earns ${pt} points on an order like this.`:'';const n=$('.fno b',f);n.textContent=no;
  bagd.classList.add('fin');go('fin');f.scrollTop=0;$('.fli',f).scrollTop=0;fade();
  // A second quick press on Place must not land on what comes next.
  const fbt=$('.fbt',f);fbt.inert=true;clearTimeout(finish.t);finish.t=setTimeout(()=>fbt.inert=false,can?3400:900);
  // The pickup step is gone from Back's list: Back from here closes the finish.
  if(open.length>1){open.pop();let s;try{s=history.state?.w}catch{}if(s===2)history.back()}
  $('h2',f).focus({preventScroll:true});tl?.kill();if(!can)return;
  const b=bagd.getBoundingClientRect(),sack=$('.sack',f),L=innerWidth,H=innerHeight;gsap.killTweensOf(bagd);bagd.tw?.kill();bagd.at=[L/2,H/2];bagd.full=Math.hypot(L,H)/2;
  gsap.fromTo(bagd,{clipPath:`inset(${r.top-b.top}px ${b.right-r.right}px ${b.bottom-r.bottom}px ${r.left-b.left}px)`},{clipPath:'inset(0px 0px 0px 0px)',duration:.42,ease:'power3.inOut',clearProps:'clipPath'});
  gsap.set('.fl',{scaleY:0});const im=[...drops.children];tl=gsap.timeline({delay:.2});n.textContent='000';n.dataset.t='000';
  tl.set('.fl',{scaleY:0}).from(sack,{rotation:-10,duration:.5,ease:'back.out(2)'},0);
  tl.call(()=>roll(n,no),null,.1+im.length*.07+.56+.45);
  // Each one lands looking out of the mouth of the bag; then they sink together as it folds shut.
  im.forEach((x,i)=>{const s=.1+i*.07,side=i%2?1:-1;tl.fromTo(x,{xPercent:-50,x:side*(70+i*9),y:-H*.7,rotation:side*50,opacity:1},{x:side*(im.length<2?0:22+i%3*18),y:-34+i%3*9,rotation:side*-12,duration:.5,ease:'power2.in'},s).to('.sf,.sb',{scaleY:.95,duration:.07,yoyo:true,repeat:1,ease:'power1.out'},s+.47)});
  const e=.1+im.length*.07+.56;
  // The words come once the bag is shut, not before.
  gsap.killTweensOf('.ftx>*');tl.fromTo('.ftx>*',{y:26,opacity:0},{y:0,opacity:1,duration:.42,ease:'power3.out',stagger:.04,clearProps:'transform,opacity'},e+.2);tl.call(()=>{$('.fbt',f).inert=false},null,e+1.5);
  tl.to(im,{y:60,duration:.2,ease:'power2.in'},e).to('.fl',{scaleY:1,duration:.24,ease:'power2.in'},e+.08).set(im,{opacity:0},e+.33).to(sack,{scaleY:.93,scaleX:1.04,duration:.09,yoyo:true,repeat:1},e+.3)
    .fromTo('.sbell',{rotation:0},{keyframes:{rotation:[0,-20,14,-7,3,0]},duration:1,ease:'power1.inOut'},e+.38).call(ring,null,e+.38);
}
$('.new',bagd).onclick=back;

draw();number();$('.bagn',btn).textContent=count();
addEventListener('storage',e=>{if(e.key==='tb-bag'){lines=[];load();number();draw()}});
addEventListener('pageshow',e=>{if(e.persisted){lines=[];load();number();draw()}});
return{add,change,open:openBag,count,total,lines:copy,points,win:{wire,show,hide,opened,back,phone}};
})();
