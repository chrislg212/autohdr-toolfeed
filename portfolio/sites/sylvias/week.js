/* The week: seven days, one chosen, its food large. Draws into [data-week="full"] (home) and [data-week="band"] (menu).
   The chosen day lives in SY.day; picking one calls SY.setDay, and every box listens to sy:day. */
(()=>{
const {S,DN,MN,calm,money,all,now,wd,t12,up,nice,shut,nextOpen,isToday,isTom,over,spec,has,photo,plus,iso,setDay}=SY;
const span=(a,b)=>SY.span(a,b).replace(/ ([AP]M)/g,'\u00a0$1');
const boxes=[...document.querySelectorAll('[data-week]')];if(!boxes.length)return;
const WEEK=[1,2,3,4,5,6,0];
const date={};for(let i=0;i<7;i++){const d=plus(now.d,i);date[wd(d)]=d}
const dish=r=>all.find(x=>r.test(x.n)),every=(r,o)=>{const x=dish(r);return{src:photo(x),n:x.n,p:money(x.p),pre:'Every day: ',...o}};
const ROW={1:'$17 lunch',2:'$17 lunch',3:'Oxtails',4:'Turkey wings',5:'Short ribs',6:'Short ribs',0:'Short ribs, gospel'};
const WORD={'Oxtails':'Oxtails','Stewed Turkey Wings':'Turkey wings','Grilled BBQ Short Ribs of Beef':'Short ribs','Chitterlings with Hog Maws':'Chitterlings'};
const tel=`<a class="wk-tel" href="tel:${S.tel}">${S.phone}</a>`;
const state=(d,o)=>!isToday(d)||shut(d)?'':now.h>=o.to?'Over for today':now.h>=o.from?'On now':'';
const mark=s=>s?` <b class="wk-st${s==='On now'?' on':''}">${s}</b>`:'';
const opens=d=>{const o=nextOpen(d);return`Open ${DN[wd(o)]} at ${t12(S.hours[wd(o)][0])}`};
const xmas=d=>`Closed for ${shut(d).replace(/ Day$/,'')}`;
const when=d=>isToday(d)?'today':isTom(d)?'tomorrow':nice(d);
const hours=d=>isToday(d)&&over()?'Closed for the night':`Open ${span(...S.hours[wd(d)])}`;
const lunchPic=(src,n)=>({src:`img/${src}.jpg`,n,pos:src==='leg'?'82% 50%':'',p:`${money(S.lunch.p)} at lunch`});
const pic=(x,o)=>({src:photo(x),n:x.n,p:money(x.p),...o});
const LEG=lunchPic('leg','Fried chicken leg'),LIV=lunchPic('livers','Chicken livers');

/* what a day offers: the big word, its price, what comes with it, and photos that each show the dish they name */
function day(w){
  const d=date[w];
  if(shut(d))return{d,shut:1,word:xmas(d)};
  const s=spec(w);
  if(s.length){
    const x=s[0],y=s[1],pics=x.img?[pic(x)]:[every(/^Red Velvet/,{src:'img/velvet-wide.jpg'})]; // no photo of the oxtails: a cake in its own box, never another stew
    if(y)pics.push(pic(y));
    if(w===4)pics.push(every(/^Peach Cobbler$/));
    return{d,word:WORD[x.n],name:x.n,price:money(x.p),txt:x.d,x,y,pics,tall:!x.img};
  }
  if(isToday(d)&&now.h>=S.lunch.to){ // lunch is over: the plate you can have now
    const x=dish(w===1?/^Bar-B-Que Ribs/:/Catfish$/);
    return{d,word:w===1?'Bar-B-Que Ribs':'Catfish',name:x.n,price:money(x.p),txt:'With two sides and homemade cornbread.',pics:[pic(x),every(w===1?/^Sweet Potato Pie/:/^Peach Cobbler$/)]};
  }
  return{d,word:'$17 lunch',lunch:1,tall:1,name:'',price:up(span(S.lunch.from,S.lunch.to)),txt:'One dish and one side. Choose chicken leg, chicken livers, one pork chop or fried whiting. Not on holidays.',pics:w===1?[LEG,LIV]:[LIV,LEG]};
}
function times(D){
  const w=wd(D.d),r=[],add=(t,n,p,x,s)=>r.push(`<li><span>${up(t)}${mark(s)}</span><span><b>${n}${p?`, ${p}`:''}</b>${x?`<br>${x}`:''}</span></li>`);
  if(w===0)add(span(S.gospel.from,S.gospel.to),'Live gospel','',`Call to check the date: ${tel}`,'');
  if(has(S.lunch,w)&&!D.lunch)add(span(S.lunch.from,S.lunch.to),'Lunch',money(S.lunch.p),'One dish, one side, not on holidays',state(D.d,S.lunch));
  if(has(S.happy,w))add(span(S.happy.from,S.happy.to),'Happy hour','',S.happy.items.slice(0,D.lunch?4:3).map(([n,p],i)=>(i?n.toLowerCase():n)+' '+money(p)).join(', '),state(D.d,S.happy));
  if(D.y)add('all day',WORD[D.y.n],money(D.y.p),w===0?'':D.y.d,'');
  return r.join('');
}
const fig=(o,c='')=>`<figure class="wk-pic${c}"><img src="${o.src}" alt="${o.n}"${o.pos?` style="object-position:${o.pos}"`:''}><figcaption>${o.pre||''}${o.n} <b>${o.p}</b></figcaption></figure>`;

function full(w){
  const D=day(w),head=`<p class="wk-when"><b>${DN[w]}</b>, ${when(D.d)}${D.shut?'':`. ${hours(D.d)}`}</p><h3 class="wk-word"><span>${D.word}</span></h3>`;
  if(D.shut)return[' wk-shut',`${head}<div class="wk-facts"><p class="wk-price">${opens(D.d)}</p><p>${DN[wd(nextOpen(D.d))]} has short ribs and chitterlings.</p></div><figure class="wk-pic wk-wide"><img src="img/storefront-night.jpg" alt="Sylvia's at night, with its tall lit sign" style="object-position:0 22%"></figure>`];
  if(w===3){ // no photo of the oxtails: the menu's own words, in the colors of the sign, are the picture
    const c=D.pics[0],[t,more]=D.txt.split(/(?<=\.) (?=Subject)/);
    return[' wk-big wk-ox',`${head}<div class="wk-say"><b>${D.price}</b><p>${t}${more?`<small>${more}</small>`:''}</p></div><div class="wk-facts"><ul>${times(D)}</ul><p class="wk-cake"><img src="${c.src}" alt=""><span>Dessert: ${c.n}, <b>${c.p}</b></span></p></div>`];
  }
  const g=!D.pics[1]?'':w===0?`<div class="wk-two">${fig(D.pics[1])}<figure class="wk-pic"><img src="img/gospel.jpg" alt="A singer and an organ player in the dining room" style="object-position:50% 16%"><figcaption>Live gospel <b>${span(S.gospel.from,S.gospel.to)}</b></figcaption></figure></div>`:fig(D.pics[1]);
  return[D.tall?' wk-big':'',`${head}<div class="wk-facts">${D.price?`<p class="wk-price">${D.price}</p>`:''}<p>${!D.name||D.name===D.word?'':`<b>${D.name}</b><br>`}${D.txt}${D.lunch?mark(state(D.d,S.lunch)):''}</p><ul>${times(D)}</ul></div>${fig(D.pics[0],D.pics[1]?'':' wk-wide')}${g}`];
}
function band(w){
  const D=day(w),d=D.d;
  if(D.shut)return['',`<div class="wk-bi"><b class="wk-bw">Closed</b><p><b>${opens(d)}</b>${xmas(d)}</p></div>`];
  const item=(img,n,p,t)=>`<div class="wk-bi">${img?`<img src="${img}" alt="${n}">`:`<b class="wk-bw">${n}</b>`}<p><b>${img?n+', ':''}${p}</b>${t}</p></div>`;
  const out=[];
  if(D.x){out.push(item(D.x.img?photo(D.x):'',WORD[D.x.n],money(D.x.p),{3:'With salad and a choice of rice',4:'With cornbread dressing and one side'}[w]||'With salad and one side'));
    if(D.y)out.push(item(photo(D.y),WORD[D.y.n],money(D.y.p),'Southern style'))}
  const lp=w===1?LEG:LIV;
  if(has(S.lunch,w))out.push(D.x?`<div class="wk-bi"><p><b>Lunch, ${money(S.lunch.p)}</b>${up(span(S.lunch.from,S.lunch.to))}${mark(state(d,S.lunch))}</p></div>`:`<div class="wk-bi"><img src="${lp.src}" alt="${lp.n}"><p><b>Lunch, ${money(S.lunch.p)}</b>${up(span(S.lunch.from,S.lunch.to))}, ${lp.n.toLowerCase()} and one side${mark(state(d,S.lunch))}</p></div>`);
  if(has(S.happy,w))out.push(`<div class="wk-bi"><p><b>Happy hour</b>${up(span(S.happy.from,S.happy.to))}${mark(state(d,S.happy))}</p></div>`);
  if(w===0)out.push(`<div class="wk-bi"><p><b>Live gospel, ${span(S.gospel.from,S.gospel.to)}</b>Call to check the date: ${tel}</p></div>`);
  return['',out.join('')];
}

let cur=wd(SY.day);
boxes.forEach(box=>{
  const big=box.dataset.week==='full',id=big?'wk-h':'wk-hb',panes={};
  box.classList.add('wk',big?'wk-full':'wk-band');
  box.innerHTML=`<div class="wrap"><h2 id="${id}">${big?"This week at Sylvia's":'This week'}</h2><div class="wk-days" role="group" aria-labelledby="${id}">${WEEK.map(w=>`<button type="button" data-w="${w}" aria-label="${DN[w]}${isToday(date[w])?', today':''}: ${shut(date[w])?'closed':ROW[w]}"><span class="wk-n"><span class="l">${DN[w]}</span><span class="s">${DN[w].slice(0,3)}</span>${isToday(date[w])?'<i>today</i>':''}</span><span class="wk-f">${shut(date[w])?`Closed ${MN[date[w].getUTCMonth()].slice(0,3)} ${date[w].getUTCDate()}`:big?ROW[w]:ROW[w].split(',')[0]}</span></button>`).join('')}</div><div class="wk-stage"></div></div>`;
  const stage=box.querySelector('.wk-stage'),btn=w=>box.querySelector(`[data-w="${w}"]`);
  WEEK.forEach(w=>{const[c,h]=(big?full:band)(w),e=panes[w]=document.createElement('div');e.className='wk-day'+c;e.setAttribute('role','group');e.setAttribute('aria-label',DN[w]);e.innerHTML=h;stage.append(e)});
  let at=null;
  function show(w){
    if(w===at)return;const old=at,dir=WEEK.indexOf(w)>WEEK.indexOf(old)?1:-1;at=w;
    WEEK.forEach(v=>{const e=panes[v];if(window.gsap)gsap.killTweensOf(e);e.style.transform='';e.classList.toggle('on',v===w);e.inert=v!==w;btn(v).setAttribute('aria-pressed',v===w)});
    if(old===null||calm)return;
    const o=panes[old],n=panes[w],end=e=>{e.style.transform=''};o.classList.add('on');
    gsap.fromTo(o,{xPercent:0},{xPercent:-100*dir,duration:.32,ease:'power3.out',onComplete(){o.classList.remove('on');end(o)}});
    gsap.fromTo(n,{xPercent:100*dir},{xPercent:0,duration:.32,ease:'power3.out',onComplete(){end(n)}});
  }
  const pick=w=>setDay(date[w]);
  box.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(b)pick(+b.dataset.w)});
  box.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||!/^Arrow(Left|Right)$/.test(e.key))return;
    e.preventDefault();const w=WEEK[(WEEK.indexOf(at)+(e.key==='ArrowRight'?1:6))%7];pick(w);btn(w).focus({preventScroll:true});
  });
  document.addEventListener('sy:day',e=>show(wd(e.detail.date)));
  /* each day's word fills the line, the way letters fill a sign */
  const fit=()=>box.querySelectorAll('.wk-word').forEach(b=>{
    const s=b.firstChild;s.style.letterSpacing='';const W=b.clientWidth,H=b.clientHeight;if(!W||!H)return;let a=62,z=125,f=H*(/\$/.test(s.textContent)?1.1:1.3);
    const m=v=>{s.style.fontStretch=v+'%';return s.offsetWidth};b.style.fontSize=f+'px';
    if(m(125)<=W)s.style.letterSpacing=`${Math.min(.1*f,(W-s.offsetWidth)/s.textContent.length)-.02*f}px`;else if(m(62)>W)f*=W/s.offsetWidth;else{for(let i=0;i<9;i++){const c=(a+z)/2;m(c)>W?z=c:a=c}m(a)}
    b.style.fontSize=f+'px';
  });
  show(cur);
  if(big){let last=0;new ResizeObserver(()=>{const k=stage.clientWidth+'x'+innerHeight;if(k!==last){last=k;fit()}}).observe(stage);document.fonts&&document.fonts.ready.then(fit)}
});
})();
