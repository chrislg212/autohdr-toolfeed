(()=>{
const {S,money,grp,photo,sideImg,span}=SY;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const cap=s=>s[0].toUpperCase()+s.slice(1);
/* V and GF are written out, so nobody needs a key */
const words=t=>t?cap(['V','GF'].filter(k=>t.split(', ').includes(k)).map(k=>({V:'vegetarian',GF:'gluten free'})[k]).join(', ')):'';
const say=d=>esc(d||'').replace('(GF)','(gluten free)');
/* what each large photo really shows, and where to crop it */
const PIC={
  'Fried Chicken Wings':['Fried chicken wings in a small iron pan','50% 45%'],
  'Catfish Fingers':['Fried catfish fingers with a dish of tartar sauce','50% 60%'],
  'Chicken Livers':['Chicken livers with red and green peppers in a small iron pan','50% 78%'],
  "Sylvia's Down Home Fried Chicken":['Fried chicken with candied yams and black eyed peas','50% 72%'],
  'Oven Baked Half Chicken':['Baked half chicken with macaroni and cheese and string beans','62% 50%'],
  'Bar-B-Que Ribs':['Ribs in red barbecue sauce with collard greens and macaroni and cheese','50% 52%'],
  'Pork Chops':['Grilled pork chop with macaroni and cheese and string beans','50% 62%'],
  'Pork Ribs & Chicken':['Ribs and fried chicken with macaroni and cheese and string beans','50% 62%'],
  'Carolina Style Catfish':['Grilled catfish with collard greens and grits','30% 80%'],
  "Grandma Julia's Cornmeal Fried Whiting":['Cornmeal fried whiting with grits and lemon on a yellow and red plate','50% 50%'],
  'Grilled Atlantic Bar-B-Que Salmon':['Grilled salmon in barbecue sauce with lemon and pickled beets','40% 70%'],
  'Waffle with Harlem Style Fried Chicken':['Waffle with butter and a piece of fried chicken','50% 92%'],
  'Veggie Platter':['Plate with candied yams, string beans, collard greens and macaroni and cheese','50% 55%'],
  'Peach Cobbler':['Bowl of peach cobbler topped with whipped cream','50% 62%'],
  'Sweet Potato Pie':['Sweet potato pie with whipped cream','50% 78%'],
  'Red Velvet Cake':['Slice of red velvet cake','50% 60%'],
  'Chocolate Layer Cake':['Slice of yellow cake with chocolate frosting','50% 60%'],
  'Stewed Turkey Wings':['Stewed turkey wings with cornbread dressing and greens','50% 66%'],
  'Grilled BBQ Short Ribs of Beef':['Short ribs with string beans and mashed potatoes','50% 70%'],
  'Chitterlings with Hog Maws':['Chitterlings with peppers on a yellow plate','50% 62%']
};
const LARGE={'Pork Ribs & Chicken':'img/ribs-chicken.jpg'};
const cost=x=>x.p2?`<span class="mn-pr two"><span>${x.pl} <b class="price">${money(x.p)}</b></span><span>${x.p2l} <b class="price">${money(x.p2)}</b></span></span>`:`<b class="mn-pr price">${money(x.p)}</b>`;
const text=(x,h,day)=>{
  const d=[day?`<strong>${day}.</strong>`:'',say(x.d)].filter(Boolean).join(' ');
  return`<${h} class="mn-n">${esc(x.n).replace('Bar-B-Que','<span class="mn-k">Bar-B-Que</span>')}</${h}>${cost(x)}${d||x.t?`<div class="mn-d">${d?`<p>${d}</p>`:''}${x.t?`<p>${words(x.t)}</p>`:''}</div>`:''}`;
};
/* a dish with its photo, or, when there is no photo, a line of strong text across the group */
const card=(x,cls='',h='h4',day)=>{
  const src=LARGE[x.n]||photo(x),[alt,pos]=PIC[x.n]||['','50% 50%'];
  if(!src)return`<li class="mn-r mn-wr${/ /.test(x.n)?'':' one'}">${text(x,h,day)}</li>`;
  return`<li class="mn-c ${cls}"><div class="mn-ph"><img src="${src}" alt="${esc(alt)}" style="object-position:${pos}"${cls.includes('now')?'':' loading="lazy"'}></div><div class="mn-t">${text(x,h,day)}</div></li>`;
};
const row=(x,h='h4')=>`<li class="mn-r">${text(x,h)}</li>`;
const side=x=>{const src=sideImg(x);
  return src?`<li class="mn-s"><img src="${src}" alt="" loading="lazy"><div class="mn-t">${text(x,'h3')}</div></li>`:`<li class="mn-s none"><div class="mn-t">${text(x,'h3')}</div></li>`};
const sec=(id,name,body,note='')=>`<section class="mn-g" id="${id}" aria-labelledby="${id}-h"><div class="wrap"><div class="mn-h"><h2 id="${id}-h">${name}</h2>${note}</div>${body}</div></section>`;
const list=(a,h)=>`<ul class="mn-l">${a.map(x=>row(x,h)).join('')}</ul>`;
const by=(a,n)=>a.find(x=>x.n===n);

function draw(){
  const st=grp('starters').items,ch=grp('chicken').items,po=grp('pork').items,se=grp('seafood').items;
  const wa=grp('waffles').items,sa=grp('salads').items,sw=grp('sandwiches'),de=grp('dessert').items;
  const pic=a=>a.filter(photo),bare=a=>a.filter(x=>!photo(x));
  const D={3:'Wednesday',4:'Thursday','5,6,0':'Friday to Sunday'},L=S.lunch,H=S.happy;
  const wide=n=>x=>card(x,x.n===n?'w2':'');
  const ends=[...se].sort((a,b)=>a.n.startsWith('Grandma')-b.n.startsWith('Grandma'));
  return sec('starters','Starters',`<ul class="mn-4 three">${[...pic(st),...bare(st)].map(x=>card(x,'now','h3')).join('')}</ul>`)
  +sec('mains','Mains',
    `<h3>Chicken</h3><ul class="mn-4 tall duo">${[ch[0],ch[2],ch[1]].map(x=>card(x)).join('')}</ul>
    <h3>Pork</h3><ul class="mn-4 tall">${po.map((x,i)=>card(x,i?'w2':'w4')).join('')}</ul>
    <h3>Seafood</h3><ul class="mn-4 tall">${ends.map(wide("Grandma Julia's Cornmeal Fried Whiting")).join('')}</ul>
    <h3>Daily specials</h3><ul class="mn-4 three">${S.specials.map(x=>card(x,'','h4',D[x.days])).join('')}</ul>
    <div class="mn-lunch"><h3>Lunch <b class="price">${money(L.p)}</b></h3><p>Monday to Friday, ${span(L.from,L.to)}.<br>${esc(L.d)}</p><ul>${L.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`,
    `<p>${esc(S.plateNote)}</p><a class="b" href="#plate">Build a plate</a>`)
  +sec('waffles','Waffles',`<ul class="mn-wa">${card(wa[0],'','h3')}${wa.slice(1).map(x=>row(x,'h3')).join('')}</ul>`)
  +sec('salads','Salads &amp; sandwiches',`<div class="mn-sa"><ul>${card(sa[0],'','h3')}</ul><div>${list([...sa.slice(1),...sw.items],'h3')}<p class="mn-note">${esc(sw.note)}</p></div></div>`)
  +sec('sides','Sides',`<ul class="mn-sd">${[...grp('sides').items].sort((a,b)=>!sideImg(a)-!sideImg(b)).map(side).join('')}</ul>`)
  +sec('dessert','Dessert',`<div class="mn-de"><ul class="mn-dp">${pic(de).map(x=>card(x,'','h3')).join('')}</ul>${list(bare(de),'h3')}</div>`)
  +sec('drinks','Drinks',`<ul class="mn-dr">${H.items.map(([n,p])=>`<li><h3 class="mn-n">${n}</h3><b class="mn-pr price">${money(p)}</b></li>`).join('')}</ul>`,
    `<p>Happy hour, Monday to Friday, ${span(H.from,H.to)}. For other drinks and prices, call <a class="mn-k" href="tel:${S.tel}">${S.phone}</a>.</p>`);
}
const all=JSON.stringify([S.menu,S.specials,S.lunch,S.happy,S.plateNote]),key=all.length+'-'+[...all].reduce((a,c)=>(a*31+c.charCodeAt())|0,7);
if(!window.document){window.MENU={html:draw(),key};return}

const box=document.getElementById('mn-list');
if(box.dataset.key!==key)box.innerHTML=draw();

/* the row of links marks where you are */
const nav=document.querySelector('.mn-nav'),links=[...nav.querySelectorAll('a')],secs=links.map(a=>document.querySelector(a.hash));
let cur=-1,wait=0;
function mark(){
  wait=0;
  const line=nav.getBoundingClientRect().bottom+90;
  let i=-1;secs.forEach((s,n)=>{if(s.getBoundingClientRect().top<=line)i=n});
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)i=secs.length-1;
  if(i===cur)return;
  cur=i;links.forEach((a,n)=>n===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  const a=links[Math.max(i,0)],r=nav.firstElementChild;
  if(r.scrollWidth>r.clientWidth&&!nav.querySelector(':focus-visible'))r.scrollLeft=a.offsetLeft-(r.clientWidth-a.offsetWidth)/2;
}
nav.addEventListener('focusin',e=>{const r=nav.firstElementChild,a=e.target;if(a.matches(':focus-visible'))r.scrollLeft=a.offsetLeft-(r.clientWidth-a.offsetWidth)/2});
const ask=()=>{wait||=requestAnimationFrame(mark)};
addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);mark();

/* opened at a group from another page: the week strip draws itself late and pushes things down, so land again once */
let moved=performance.getEntriesByType('navigation')[0]?.type!=='navigate';['wheel','touchstart','keydown','pointerdown'].forEach(e=>addEventListener(e,()=>{moved=true},{once:true,passive:true}));
const land=()=>{const t=location.hash.length>1&&document.getElementById(location.hash.slice(1));if(t&&!moved)t.scrollIntoView()};
addEventListener('load',()=>{land();document.fonts?.ready.then(land)});
})();
