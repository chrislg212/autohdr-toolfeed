(function(){
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const pane=$('.pane'),wide=matchMedia('(min-width:1180px)');
const rows=$$('.shape').map(b=>({b,li:b.closest('li'),body:b.closest('li').querySelector('.in'),open:false}));
let peek=rows[0];

// Laptop: one body shows in the pane, as a plate (peek) or a plate with its dishes (open).
// Narrow: every body opens under its own row, and opening one never closes another.
function draw(){
  const pinned=wide.matches&&rows.find(r=>r.open),shown=pinned||peek;
  rows.forEach(r=>{
    const home=wide.matches?pane:r.li;
    if(r.body.parentNode!==home)home.append(r.body);
    r.body.hidden=wide.matches?r!==shown:!r.open;
    r.body.className='in '+(r.open?'open':'peek');
    r.b.setAttribute('aria-expanded',r.open);
  });
}
rows.forEach(r=>{
  const look=()=>{if(wide.matches&&peek!==r){peek=r;draw()}};
  r.b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')look()});
  r.b.addEventListener('focus',look);
  r.b.addEventListener('click',()=>{
    const to=!r.open;
    if(wide.matches)rows.forEach(x=>x.open=false);
    r.open=to;peek=r;draw();
  });
});
wide.addEventListener('change',()=>{
  if(wide.matches){const first=rows.find(r=>r.open);rows.forEach(r=>r.open=r===first)}
  draw();
});
draw();
if(wide.matches)$$('.in img').forEach(i=>i.loading='eager'),new Image().src='img/table.jpg';

$$('.more').forEach(b=>{
  b.setAttribute('aria-expanded',false);
  b.addEventListener('click',()=>b.setAttribute('aria-expanded',b.closest('.quiet').classList.toggle('on')));
});
function fromHash(){const r=rows.find(r=>'#'+r.li.id===location.hash);if(r&&!r.open)r.b.click()}
addEventListener('hashchange',fromHash);fromHash();

// Find
const q=$('#q'),found=$('#found'),all=$('#all'),msg=$('.msg'),hits=$('.hits');
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
const SAME={steak:'asada',beef:'asada',carne:'asada',res:'asada',pork:'adobada',pastor:'adobada',puerco:'adobada',cerdo:'adobada',pig:'adobada',chicken:'pollo',mushroom:'champinon',hongo:'champinon',cactus:'nopal',prickly:'nopal',sandwich:'torta',california:'cali',guac:'guacamole',avocado:'guacamole',queso:'cheese',cheesy:'cheese',bean:'frijol',egg:'eggs',fries:'fries',asado:'',tuesday:'tuesday',coke:'coca',cola:'coca',coca:'coca',soda:'soda',pop:'soda',cucumber:'pepino',hibiscus:'jamaica',rice:'horchata',papa:'fries',potato:'potatoes',tomato:'tomatoes',spicy:'spicy',hot:'spicy',picante:'spicy',crema:'sour',agua:'agua',combo:'',the:'',a:'',and:'',with:'',de:'',y:'',con:'',of:'',in:'',al:'',food:'',dish:''};
const MEAT=/asada|adobada|pollo|chicken|pork|steak|bacon|ham\b|turkey|chorizo|sausage|protein/;
const D=MENU.map(i=>{
  let t=plain(i.n+' '+i.d+' '+i.s);
  if(/coke|coca/.test(t))t+=' coca soda';
  if(/jarritos|sangria/.test(t))t+=' soda';
  if(i.k==='drinks')t+=' drink';
  if(/topochico/.test(t))t+=' water';
  if(i.k==='tacos')t+=' tuesday special deal';
  if(/serrano|chorizo/.test(t))t+=' spicy';
  if(MEAT.test(t)&&i.k!=='drinks')t+=' meat';
  return {i,t,w:[...new Set(t.split(' '))]};
});
const words=[...new Set(D.flatMap(d=>d.w).concat(Object.keys(SAME)))].filter(w=>w.length>3&&SAME[w]!=='');
const one=w=>w.length>3&&w.endsWith('s')&&!w.endsWith('ss')?w.slice(0,-1):w;
function far(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
const same=w=>w in SAME?SAME[w]:one(w) in SAME?SAME[one(w)]:one(w);
const has=(d,w)=>d.w.some(x=>x.startsWith(w));
function word(w){
  let s=same(w);
  if(!s||D.some(d=>has(d,s)))return s;
  if(w.length<4)return s;
  const best=words.map(x=>[far(w,x),x]).sort((a,b)=>a[0]-b[0])[0];
  return best&&best[0]<=(w.length>6?2:1)?same(best[1]):s;
}
const CALL='<a href="tel:+12122560098">(212) 256-0098</a>';
const ALLERGY=/allerg|alerg|gluten|celiac|coeliac|\bnuts?\b|peanut|cacahuate|almond|dairy|lactose|\bmilk\b|\bsoy|sesame|shellfish|wheat|halal|kosher|intoleran|anaphyl|\w free\b/;
const say=(m,list,full)=>{
  msg.innerHTML=m;
  hits.innerHTML=list.map(({i})=>`<li>${i.n} <b>$${i.p.toFixed(2)}</b>${full?`<p>${i.d}</p>`:''}</li>`).join('');
};
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function find(){
  const raw=q.value.trim(),t=plain(raw);
  found.hidden=!t;all.hidden=!!t;
  if(!t)return;
  if(ALLERGY.test(t))return say(`The restaurant publishes no allergy or diet information, so this page cannot tell you what is safe. Ask at the counter or call ${CALL}.`,[]);
  if(/\bvegan/.test(t))return say(`The menu marks nothing as vegan. Call ${CALL} and ask. These list no meat, egg, cheese, mayonnaise or sour cream.`,noMeat().filter(d=>!/\b(eggs?|cheese|sour|mayonnaise)\b/.test(d.t)),false);
  if(/vegetarian|veggie|meatless|sin carne|\b(no|without) meat/.test(t))return say(`These list no meat. How they are cooked is not published, so ask if it matters to you.`,noMeat(),false);
  if(/\b(beer|wine|alcohol|cerveza|margarita|tequila)s?\b/.test(t))return say('No alcohol is listed on the menu. The Sangria is a soda.',D.filter(d=>d.i.k==='drinks'),false);
  // "no onion", "without cheese", "not spicy"
  const no=[],yes=[];let neg=false;
  t.replace(/\bsour cream\b|\bcrema\b/g,'sour').split(' ').forEach(w=>{if(/^(no|not|non|without|sin)$/.test(w)){neg=true;return}const s=word(w);if(!s)return;(neg?no:yes).push(s);neg=false});
  if(no.includes('spicy'))no.push('salsa');
  if((!no.length&&!yes.length)||t.length<2)return say('Keep typing a dish or a filling.',[]);
  const list=D.filter(d=>yes.every(w=>has(d,w))&&no.every(w=>!has(d,w))&&(!no.length||!/^(drinks|extras)$/.test(d.i.k)));
  if(!list.length)return say(`Nothing on the menu lists “${esc(raw)}”. The fillings are steak, marinated pork, chicken, mushroom and cactus.`,[]);
  if(no.length)return say(`These descriptions do not mention ${no.map(w=>w==='adobada'?'pork':w==='asada'?'steak':w==='pollo'?'chicken':w==='sour'?'sour cream':w).join(' or ')}. Not everything is written down, so say it when you order.`,list,false);
  say(`${list.length} ${list.length===1?'item':'items'} for “${esc(raw)}”`,list,list.length<9);
}
const noMeat=()=>D.filter(d=>!/\bmeat\b/.test(d.t)&&!/^(drinks|extras)$/.test(d.i.k));
const clear=()=>{q.value='';find()};
q.addEventListener('input',find);
$('.find').addEventListener('submit',e=>{e.preventDefault();q.blur()});
$('.back').addEventListener('click',()=>{clear();scrollTo(0,0);q.focus({preventScroll:true})});
addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(q.value)return clear();
  if(wide.matches&&rows.some(r=>r.open)){rows.forEach(r=>r.open=false);draw()}
});
if(q.value)find();
})();
