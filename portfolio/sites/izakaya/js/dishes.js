/* One dish in focus. Used by the menu and the takeout page.
   Dishes.mount(root,{menus,start,switches,also,extra,url}) draws a stage, a scrolling column of names and one row of words. */
window.Dishes=(function(){
const E=window.EAST,P=window.PHOTOS||{},byName=window.photoByName||(()=>null),d=document;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'');
const slug=s=>fold(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const cash=c=>E.money(Math.round(c*100)).replace(/\.00$/,'');
const TEL='<a href="tel:+19052283688">905-228-3688</a>';
const phone=matchMedia('(max-width:820px)'),still=matchMedia('(prefers-reduced-motion:reduce)');

/* ---- the dishes, corrected where the restaurant's own text contradicts itself ---- */
const SAME={'cucumber-in-sour-and-spicy-sauce':'soup-cucumber-salad','spicy-yellowtail-roll':'maki-spicy-yellow-tail-roll','sake-pan-fried-mushrooms':'kitchen-sake-pan-fried-mushroom','beef-wrapped-enoki-mushroom':'kitchen-beef-with-enoki-mushroom','beef-with-enoki':'kitchen-beef-with-enoki-mushroom','tobiko-fish-eggs':'sushi-tobiko-sushi','tobiko-sushi-fish-eggs':'sushi-tobiko-sushi','pan-fried-green-bean':'wok-pan-fried-green-beans','deep-fried-scallops':'starters-deep-fried-scallop','deep-fried-mars-bars':'dessert-tempura-mars-bar'};
const AYCE={};for(const s of window.MENU.ayce)for(const i of s.items)if(P[i.id])AYCE[slug(i.n)+(s.id==='sashimi'?'|s':'')]=P[i.id];
function photo(s,i){const k=slug(i.n);
  if(s.id==='a-nigiri')return P['sushi-'+k+'-sushi']||P[SAME[k]]||byName(i.n+' Sushi')||byName(i.n);
  if(s.id==='a-sashimi'&&/sushi/i.test(i.n))return null;
  if(s.id==='a-sashimi'||s.id==='ta-sashimi-nigiri'&&i.v)return byName(i.n,true)||AYCE[k+'|s']||null;
  return byName(i.n)||AYCE[k]||P[SAME[k]]||null}
const SEC={},DISH={};
for(const g of ['ayce','carte','drinks','takeout'])for(const s of window.MENU[g]){s.g=g;s.note=(s.note||'').trim();SEC[s.id]=s;
  for(const i of s.items){
    i.n=i.n.replace(/^[A-Z]\d+\.?\s+/,'').replace(/^Handroll/,'Hand Roll').replace(/Red Tuna Handroll/,'Red Tuna Hand Roll');
    if(!i.id){let k=s.id+'-'+slug(i.n),n=2;while(DISH[k])k=s.id+'-'+slug(i.n)+'-'+n++;i.id=k}
    i.photo=g==='ayce'?P[i.id]||null:photo(s,i);i.s=s;i.g=g;
    if(i.d&&/\(vegan\)/i.test(i.d)&&/bonito/i.test(i.d)){i.d=i.d.replace(/\s*\(vegan\)/i,'');i.warn='Bonito flakes are fish.';i.veg=0}
    if(i.d)i.d=i.d.replace(/\s*\|\s*/g,'. ').replace(/\.\. /g,'. ');
    DISH[i.id]=i}}
DISH['kitchen-vegetarian-ramen'].warn='No meat on top, but the broth is made from bones.';
/* The ice creams are one name with its flavours */
{const s=SEC.dessert,ice=s.items.filter(i=>/ ice cream$/i.test(i.n)),one={id:'ice-cream',n:'Ice Cream',photo:P['dessert-green-tea-ice-cream'],s,g:'ayce',of:ice,d:ice.map((x,k)=>{const f=x.n.replace(/ ice cream$/i,'').toLowerCase();return k?f:f[0].toUpperCase()+f.slice(1)}).join(', ').replace(/, ([^,]*)$/,' or $1')+'. Green tea in the photo.'};
 s.shown=[...s.items.filter(i=>!ice.includes(i))];s.shown.splice(0,0,one);DISH[one.id]=one;ice.forEach(i=>i.in=one)}
const real=id=>DISH[id]&&(DISH[id].in||DISH[id]);

/* ---- search ---- */
const SYN={unagi:'eel',ebi:'shrimp',prawn:'shrimp',tako:'octopus',ika:'squid',squid:'calamari',tamago:'egg',tamagoyaki:'egg',hamachi:'yellowtail',kani:'crabmeat',crab:'crabmeat',saba:'mackerel',tai:'snapper',hotate:'scallop',gyoza:'dumpling',potsticker:'dumpling',skewer:'yakitori',kebab:'yakitori',kushiyaki:'yakitori',nigiri:'sushi',temaki:'hand',aubergine:'eggplant',nasu:'eggplant',tso:'tao',goma:'sesame',shoyu:'soy',cocktail:'cocktails',soda:'non-alcoholic',pop:'non-alcoholic',juice:'juice',coke:'cola',mocktail:'non-alcoholic',beef:'beef',steak:'striploin',icecream:'ice cream',starter:'appetizers',noodle:'udon'};
const one=w=>w.length>3&&/[^s]s$/.test(w)?w.replace(/(ch|sh|x)es$/,'$1').replace(/s$/,''):w;
const words=s=>fold(s).split(/[^a-z0-9%]+/).filter(Boolean).map(one);
const near=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let r=[...Array(b.length+1).keys()],pp;for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++){c[j]=Math.min(r[j]+1,c[j-1]+1,r[j-1]+(a[i-1]!==b[j-1]));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],pp[j-2]+1)}pp=r;r=c}return r[b.length]};
const SK=Object.keys(SYN);
const SMALL=['the','a','an','and','with','of','menu','dish','any','for','i','have','is','in','are'];
/* Allergies and diets: never answer these with a list of dishes alone */
const CARE=['shellfish','crustacean','mollusc','allergy','allergic','allergen','allergie','anaphylaxis','epipen','gluten','celiac','coeliac','wheat','nut','almond','cashew','walnut','pecan','pistachio','hazelnut','peanut','soy','soya','soybean','sesame','dairy','milk','lactose','egg','mustard','sulfite','sulphite','msg','halal','kosher','haram','vegan','pregnant','pregnancy'];
const FILL=['allergy','allergic','allergen','allergie','anaphylaxis','epipen','safe','contain','to','friendly','im','am','my','we','you','do','doe','eat','eating','want','need','please','food','option','anything','something','meal','what','which','son','daughter','wife','husband','kid','child','it','that','thing','reaction','severe','diet','kind'];
const NOT=['no','non','not','without','free','less','cant','dont','wont','avoid','avoiding','intolerant','intolerance','intolerances','sensitive','sensitivity','minus','except','skip','hold','zero','sans','never'];
const DIET={halal:'halal',haram:'halal',kosher:'kosher',vegan:'vegan',pregnant:'safe in pregnancy',pregnancy:'safe in pregnancy'};
const DRINK=['sake','wine','beer','cocktail','drink','lager','ipa','sangria','martini','mojito','juice','alcohol','merlot','riesling','prosecco','mocktail','soda','pop','tea','umeshu'];
function searcher(lists){
  const IDX=[];for(const g of lists)for(const s of Object.values(SEC).filter(s=>s.g===g))for(const i of s.items){const n=words(i.n);IDX.push({s,i,g,n,c:n.join(''),s2:words(s.n+' '+(/yakitori/.test(s.id)?'skewers yakitori':'')),d:words(i.d||'')})}
  const VOC=new Set(IDX.flatMap(x=>[...x.n,...x.s2]));
  function score(x,t,loose,exact){
    if(t==='vegetarian')return x.i.veg&&!x.i.warn?6:0;
    const alt=[t].concat(SYN[t]?SYN[t].split(' '):[]);let b=t==='spicy'&&x.i.hot?5:0;
    for(const k of alt){const has=(l,v)=>{if(l.some(w=>w===k))b=Math.max(b,v+1);else if(!exact&&k.length>1&&l.some(w=>w.startsWith(k)))b=Math.max(b,v)};
      has(x.n,8);if(!exact&&k.length>3&&x.c.includes(k))b=Math.max(b,7);has(x.s2,4);has(x.d,2)}
    if(!b&&loose&&t.length>4&&[...x.n,...x.s2].some(w=>w.length>3&&near(t,w)<=(t.length>6?2:1)))b=3;
    return b}
  const NAMES=new Set(IDX.map(x=>x.c)),named=t=>t.length>1&&[...NAMES].some(c=>c.includes(t.join('')));
  const cares=w=>CARE.find(c=>c===w)||(w.length>3&&CARE.find(c=>c.startsWith(w)&&!VOC.has(w)))||(w.length>4&&!VOC.has(w)&&CARE.find(c=>c.length>4&&near(w,c)===1))||null;
  /* "no shrimp", "without pork", "fish free", "allergic to crab", "can't eat egg": a question about what is NOT in the food.
     No list can answer that safely, so none is shown. A single ingredient ("soy") shows what mentions it, clearly marked. */
  function care(text){const plain=fold(text).replace(/tree nuts?/g,'nuts').replace(/shell fish/g,'shellfish').replace(/sea food/g,'seafood').replace(/\bcan ?not\b/g,'cant');
    if(/\b(alcohol[ -]?free|non?[ -]?alcohol\w*|without alcohol)\b/.test(plain))return null;
    const raw=words(plain.replace(/([a-z]{3,})free\b/g,'$1 free')).filter(w=>!SMALL.includes(w)),hit=raw.map(cares);
    if(named(raw))return null;
    const ALL=['allergy','allergic','allergen','allergie','anaphylaxis','epipen'],ill=hit.some(h=>ALL.includes(h)),not=raw.some(w=>NOT.includes(w)),say=raw.map((w,k)=>hit[k]||w).filter(w=>!FILL.includes(w)&&!NOT.includes(w));
    const intent=ill||(not&&say.length>0);if(!intent&&!hit.some(Boolean))return null;
    const diet=say.map(w=>DIET[w]).find(Boolean),nice=w=>({nut:'nuts',peanut:'peanuts',egg:'eggs',sulfite:'sulfites',sulphite:'sulfites',celiac:'gluten',coeliac:'gluten',almond:'almonds',cashew:'cashews',walnut:'walnuts'}[w]||w);
    const known=[...new Set((intent?say:say.filter((w,k)=>CARE.includes(w))).map(nice))];
    return{about:diet?diet:known.length?'free of '+esc(known.join(intent?' ':' or ')):'safe for an allergy',intent:intent||!!diet,left:say.filter(w=>!DIET[w]),vegan:say.includes('vegan'),raw:say.includes('raw')}}
  function look(t,strict,veg){if(!t.length)return{l:[]};
    for(const loose of strict?[false]:[false,true]){const l=[];IDX.forEach((x,k)=>{if(veg&&!(x.i.veg&&!x.i.warn))return;let n=0;for(let w of t){if(loose&&w.length>4&&!SYN[w])w=SK.find(k=>k.length>3&&near(w,k)===1&&!VOC.has(w))||w;let v=score(x,w,loose,strict);if(!v)return;if(x.g==='drinks'&&DRINK.includes(w)&&x.s2.includes(w))v+=9;n+=v}l.push([x,n/t.length+(x.i.photo?.4:0),k])});
      if(l.length)return{loose,l:l.sort((a,b)=>b[1]-a[1]||a[2]-b[2]).map(a=>a[0])}}
    return{l:[]}}
  const VEGS=/^(veg|vegg?y|vegg?ies?|vege|vegi|vegetar\w*|meatless|plant ?based)$/;
  return(q,veg)=>{const c=care(q),t=words(q).filter(w=>!SMALL.includes(w));let r={l:[]},green=false;
    if(c){if(!c.intent){r=look(c.left,true,veg);r.l=r.l.filter(x=>x.s.id!=='dr-sake')}} // tasting notes such as nuts are not ingredients
    else if(!t.length&&veg||t.some(w=>VEGS.test(w))&&(!named(t)||t.some(w=>/^vegetar/.test(w)))){ // the vegetarian mark decides, never the word
      green=true;const left=t.filter(w=>!VEGS.test(w));r=left.length?look(left,false,true):look(['vegetarian'],false,true);
      const warned=IDX.filter(x=>x.i.warn&&/vegeta/i.test(x.i.n)&&left.length&&left.every(w=>x.n.includes(w)));r={loose:r.loose,l:[...warned,...r.l]}}
    else r=look(t,false,veg);
    const raw=!c&&t.some(w=>['raw','cooked','uncooked'].includes(w));if(raw&&r.loose)r={l:[]};
    return{care:c,raw,green,loose:r.loose,l:r.l,drink:t.some(w=>DRINK.includes(w))}}}

/* ---- the page ---- */
/* The lunch or dinner choice is shared with the Prices page */
const KEY='east-table-2',EAT=['lunch','dinner'];
const chosen=()=>{try{const m=JSON.parse(sessionStorage.getItem(KEY)||'{}').m;return EAT.includes(m)?m:null}catch(e){return null}};
const choose=m=>{if(!EAT.includes(m))return;try{const o=JSON.parse(sessionStorage.getItem(KEY)||'{}')||{};o.m=m;sessionStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const LENS='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M10.2 3.4c-4.300 0-7 3-6.800 6.900.2 3.900 3.100 6.500 6.900 6.300 3.900-.2 6.500-3 6.300-6.800-.2-3.900-2.700-6.400-6.400-6.400zM15.400 15.300l5.500 5.400" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
function mount(root,cfg){
  root.classList.add('dz');
  root.innerHTML=`<div class="cols"><div class="stage"><div class="view"><div class="shot"></div><div class="shot"></div></div><div class="say"></div></div><nav class="names" aria-label="Dishes"></nav></div>
<div class="deck"><p class="only" hidden><button type="button" class="vegoff">Vegetarian only. Show everything</button></p><div class="row"><p class="meals">${(cfg.switches||[]).map(s=>`<a data-menu="${s.key}" href="${cfg.url(s.key)}">${s.n} <span>${s.price}</span></a>`).join('')}${cfg.lead||''}</p><nav class="groups" aria-label="Sections"></nav><p class="also"><button type="button" class="findb">${LENS}<span>Find a dish</span></button></p></div></div><p class="sr" aria-live="polite"></p>
<dialog class="find" aria-label="Find a dish"><div class="fin"><form method="dialog"><label class="sr" for="fq">Find a dish</label><input id="fq" type="search" placeholder="Find a dish" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="button" class="shut">Close</button></form><p class="ways"><button type="button" class="vegb" aria-pressed="false">Vegetarian only</button>${(cfg.also||[]).map(s=>`<a data-menu="${s.key}" href="${cfg.url(s.key)}">${s.n}</a>`).join('')}</p><div class="found" aria-live="polite"></div></div></dialog>`;
  const $=s=>root.querySelector(s),stage=$('.stage'),shots=[...root.querySelectorAll('.shot')],sayBox=$('.say'),names=$('.names'),groups=$('.groups'),live=$('.sr'),dlg=$('.find'),fq=$('#fq'),found=$('.found'),vegb=$('.vegb');
  let st={},rows=[],cur=-1,top=0,shown=null,hold=-1,force=-1,line=0,rowH=64,seen=false,touch=false,drawn='',tried=-1;
  const menu=()=>cfg.menus[st.m],hall=(m,sec)=>cfg.menus[m].groups.find(g=>g.id===sec||g.subs.some(s=>s.id===sec));
  const has=(i,m=st.m)=>(!st.veg||(i.veg&&!i.warn))&&(!i.w||!EAT.includes(m)||i.w===m[0]);
  const items=s=>{const l=(s.shown||s.items).filter(i=>has(i));return[...l.filter(i=>i.photo),...l.filter(i=>!i.photo)]}; // food first
  const price=m=>(cfg.switches.find(s=>s.key===m)||{}).price||'';

  /* where am I: from the address */
  function read(){const p=new URLSearchParams(location.search).get('menu');let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
    let m=cfg.menus[p]?p:null,dish=null,sec=null;const start=chosen()||cfg.start;
    if(h.startsWith('dish-')&&real(h.slice(5))){dish=real(h.slice(5));sec=dish.s.id}else if(SEC[h])sec=h;else if(Object.keys(cfg.menus).some(k=>hall(k,h)))sec=h;
    if(sec){if(!m||!hall(m,sec))m=[start,...Object.keys(cfg.menus)].find(k=>cfg.menus[k]&&hall(k,sec))||null;
      if(m&&dish&&dish.w&&EAT.includes(m)&&dish.w!==m[0])m=dish.w==='d'?'dinner':'lunch';
      if(m==='lunch'&&!dish&&!p&&SEC[sec]&&SEC[sec].items.every(i=>i.w==='d'))m='dinner';
      if(!m)sec=dish=null}
    return{m:m||(cfg.menus[start]?start:cfg.start),sec,dish:dish&&dish.id}}
  const url=o=>cfg.url(o.m)+(o.dish?'#dish-'+o.dish:o.sec?'#'+o.sec:'');
  function write(how,u,o){o=o||{veg:!!st.veg};try{history[how](o,'',u)}catch(e){try{history[how](o,'')}catch(x){}}}
  const keep=()=>{const r=rows[cur];if(r&&seen&&!r.i.turn)write('replaceState',url({m:st.m,dish:r.i.id}))}; // Back returns to the same dish
  function go(o,how='pushState'){ // a jump: remember this place, then move
    if(how==='pushState')keep();st.m=o.m||st.m;choose(st.m);write(how,url({m:st.m,sec:o.sec,dish:o.dish}));draw();names.classList.remove('jump');void names.offsetWidth;names.classList.add('jump');land(o);seen=true}

  /* the list: the whole menu, one name under another */
  function draw(){
    const key=st.m+(st.veg?'v':'');if(key===drawn)return;drawn=key;const eat=EAT.includes(st.m);
    root.querySelectorAll('[data-menu]').forEach(a=>a.dataset.menu===st.m?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    root.querySelector('.only').hidden=!st.veg;
    let h='',k=0;rows=[];const full={};
    const ask=(g,s)=>{const t=eat&&!st.veg&&s.turn&&s.turn[st.m];if(!t)return;const m=st.m==='lunch'?'dinner':'lunch',i={id:'turn-'+s.id,n:t.n,photo:P[t.face],dim:1,turn:m,sec:s.id};
      h+=`<a class="n ask" href="${url({m,sec:s.id})}" data-turn="${m}" data-sec="${s.id}" data-k="${k++}" tabindex="-1"><span>${esc(t.n)}</span></a>`;rows.push({i,s,g})};
    for(const g of menu().groups){for(const s of g.subs){const S=SEC[s.id],l=items(S),note=s.note??S.note;
      if(l.length){full[g.id]=1;h+=`<section class="sec" data-g="${g.id}"><p class="sub"><b>${esc(s.n)}</b>${note?`<span>${esc(note)}</span>`:''}</p><div class="list">`}
      for(const i of l){const pr=i.p?cash(i.p):i.v?'from '+cash(Math.min(...i.v.map(v=>v[1]))):'';
        h+=`<a class="n" href="${url({m:st.m,dish:i.id})}" data-k="${k++}" tabindex="-1"><span>${esc(i.short||i.n)}</span>${pr?`<i>${pr}</i>`:''}</a>`;rows.push({i,s,g})}
      if(l.length)h+='</div></section>';
      if(!s.late)ask(g,s)}
      g.subs.filter(s=>s.late).forEach(s=>ask(g,s))}
    groups.innerHTML=menu().groups.filter(g=>rows.some(r=>r.g===g)).map(g=>`<a href="${url({m:st.m,sec:g.id})}" data-sec="${g.id}"${full[g.id]?'':' class="off"'}>${esc(g.n)}${full[g.id]?'':'<small>dinner menu</small>'}</a>`).join('');
    const ways=[...(cfg.also||[]),...(eat?[]:cfg.switches||[]).filter(s=>s.key==='dinner').map(s=>({key:s.key,n:'Dinner menu'}))].filter(s=>s.key!==st.m);
    names.innerHTML=h+`<div class="tail">${st.veg?'<p>Soups and sauces can be made with fish or bone stock. Please tell your server.</p>':''}${ways.length?`<p class="next">${ways.map(s=>`<a data-menu="${s.key}" href="${cfg.url(s.key)}">${s.n}</a>`).join('')}</p>`:''}${cfg.end||''}</div>`;
    [...names.querySelectorAll('.n')].forEach((n,k)=>{rows[k].el=n;rows[k].t=n.firstChild});
    cur=-1;force=-1;tried=-1;measure();motion()}
  /* Scrolling, laptops only. Each section arrives as one piece with your scroll, and its word fills with the brush stroke. */
  let mm=null;
  function motion(){if(mm){mm.revert();mm=null}if(!window.gsap||!window.ScrollTrigger)return;gsap.registerPlugin(ScrollTrigger);mm=gsap.matchMedia();
    mm.add('(min-width:821px) and (prefers-reduced-motion:no-preference)',()=>{
      const secs=[...names.querySelectorAll('.sec')];
      secs.forEach((s,k)=>{if(!k&&!cfg.hero)return; // the first one is simply there
        gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:s,start:'top 96%',end:'top 58%',scrub:.45}})
          .fromTo(s.querySelector('.sub'),{x:110,opacity:0},{x:0,opacity:1,duration:1},0)
          .fromTo(s.querySelector('.list'),{y:70,opacity:0},{y:0,opacity:1,duration:.85},.15)});
      [...groups.querySelectorAll('a')].forEach(a=>{const own=secs.filter(s=>s.dataset.g===a.dataset.sec);if(!own.length)return;
        ScrollTrigger.create({trigger:own[0],endTrigger:own[own.length-1],start:'top 45%',end:'bottom 45%',onUpdate:q=>a.style.setProperty('--p',q.progress.toFixed(3)),onRefresh:q=>a.style.setProperty('--p',q.progress.toFixed(3))})})})}
  const isWide=()=>!phone.matches; // laptops read whole sections at once; phones keep one name on the line
  function measure(){ // the first name rests on the focus line; long names are set a little smaller
    root.classList.toggle('page',isWide());
    if(isWide()){names.style.paddingTop='';rowH=rows.length?rows[0].el.offsetHeight:40;line=innerHeight*.42;
      const room=rows.map(r=>r.el.clientWidth-(r.i.p||r.i.v?66:0)),w=rows.map(r=>r.t.scrollWidth);
      rows.forEach((r,k)=>{const b=r.el.getBoundingClientRect();r.y=b.top+b.height/2+scrollY;r.el.style.opacity='';r.t.style.setProperty('--s',Math.min(1,room[k]/w[k]).toFixed(3))});return}
    names.style.paddingTop='0px';if(!rows.length)return;rowH=rows[0].el.offsetHeight;
    line=phone.matches?stage.offsetHeight+rowH*.72:stage.offsetHeight*.47;
    const base=root.getBoundingClientRect().top,b0=rows[0].el.getBoundingClientRect();
    names.style.paddingTop=Math.max(0,line-(b0.top-base+rowH/2))+'px';
    const cs=getComputedStyle(names),w=names.clientWidth-(rows.some(r=>r.i.p||r.i.v)?(phone.matches?62:84):0)-parseFloat(cs.paddingRight)-parseFloat(cs.paddingLeft);
    const wide=rows.map(r=>r.t.scrollWidth),ys=rows.map(r=>{const b=r.el.getBoundingClientRect();return b.top+b.height/2+scrollY});
    rows.forEach((r,k)=>{r.y=ys[k];r.t.style.setProperty('--s',Math.min(1,w/wide[k]).toFixed(3))})}
  function nearest(){const y=scrollY+line;let a=0,b=rows.length-1;while(b-a>1){const c=a+b>>1;rows[c].y<=y?a=c:b=c}return y-rows[a].y<=rows[b].y-y?a:b}
  /* laptop: the section you are reading decides the photo, until the mouse or keyboard points at a dish */
  const lead=g=>{const k=rows.findIndex(r=>r.g===g&&r.i.photo&&!r.i.turn);return k<0?rows.findIndex(r=>r.g===g):k};
  let lastY=scrollY;
  function read2(){const dir=scrollY>=lastY?1:-1;lastY=scrollY;stage.style.setProperty('--from',dir*54+'px');const secs=[...names.querySelectorAll('.sec')];if(!secs.length)return;let s=secs[0];for(const x of secs)if(x.getBoundingClientRect().top<innerHeight*.45)s=x;
    const a=s.querySelectorAll('.n'),lo=+a[0].dataset.k,hi=+a[a.length-1].dataset.k;if(cur>=lo&&cur<=hi)return;
    let k=lo;while(k<hi&&!rows[k].i.photo)k++;focus(rows[k].i.photo?k:lo)}
  function pick(){if(!rows.length)return;if(isWide()){if(hold>=0)focus(hold);else if(force>=0)focus(force);else read2();return}focus(hold>=0?hold:force>=0?force:nearest())}
  function to(k,smooth,sec){const r=rows[k];if(!r)return;force=-1;focus(k);
    if(isWide()){const box=(sec&&r.el.closest('.sec'))||r.el,b=box.getBoundingClientRect(),head=innerHeight<700?84:112;let y=scrollY;
      if(sec)y=scrollY+b.top-head;else if(b.top<head+10||b.bottom>innerHeight-120)y=scrollY+b.top-innerHeight*.4;
      y=Math.max(0,Math.round(y));if(Math.abs(y-scrollY)<2)return;const far=Math.abs(y-scrollY)>innerHeight*1.5;smooth=smooth&&!still.matches&&!far;
      hold=k;clearTimeout(to.t);to.t=setTimeout(()=>{hold=-1;force=k},smooth?800:120);scrollTo({top:y,behavior:smooth?'smooth':'instant'});return}
    const y=Math.round(r.y-line);tried=y;if(Math.abs(y-scrollY)<2)return;
    smooth=smooth&&!still.matches&&Math.abs(y-scrollY)<innerHeight;hold=k;clearTimeout(to.t);to.t=setTimeout(()=>{hold=-1},smooth?800:80);scrollTo({top:y,behavior:smooth?'smooth':'instant'})}
  /* when scrolling has stopped and no finger is down, ease the nearest name onto the line */
  function settle(){if(isWide()||touch||hold>=0||!rows.length||dlg.open)return;const at=scrollY+line,k=nearest(),d=rows[k].y-at;
    if(at<rows[0].y-rowH*.7||at>rows[rows.length-1].y+rowH*.7)return;const y=Math.round(rows[k].y-line);if(Math.abs(d)<2||y===tried&&Math.abs(d)<rowH*.1)return;
    tried=y;scrollTo({top:y,behavior:still.matches?'instant':'smooth'})}
  const calm=()=>{clearTimeout(settle.t);settle.t=setTimeout(settle,phone.matches?130:200)};
  function focus(k){if(k===cur||!rows[k])return;const old=rows[cur],r=rows[k],op=(a,f)=>{if(isWide())return;for(let j=Math.max(0,a-7);j<Math.min(rows.length,a+8);j++)rows[j].el.style.opacity=f(Math.abs(j-a))};
    if(old){old.el.classList.remove('on');old.el.tabIndex=-1;old.el.removeAttribute('aria-current');op(cur,()=>'')}
    cur=k;r.el.classList.add('on');r.el.tabIndex=0;r.el.setAttribute('aria-current','true');op(k,n=>[1,.78,.66,.52,.38,.25,.15,.08][n]);
    if(!old||old.g!==r.g||!groups.querySelector('[aria-current]'))groups.querySelectorAll('a').forEach(a=>a.dataset.sec===r.g.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
    put(r.i,r.s);
    clearTimeout(focus.t);focus.t=setTimeout(()=>{if(seen&&!dlg.open&&!r.i.turn)write('replaceState',url({m:st.m,dish:r.i.id}))},450);
    for(const j of [k+1,k-1,k+2,k-2]){const f=rows[j]&&rows[j].i.photo;if(f&&!f.pre){f.pre=new Image();f.pre.src=f.f}}}

  /* the stage: photos melt into each other; words wait until the last picture or line has gone */
  function put(i,s){clearTimeout(put.t);clearTimeout(put.u);const job=put.id=i.id;
    put.t=setTimeout(async()=>{const a=shots[top],b=shots[1-top];let g=null;
      if(i.photo){g=new Image();g.src=i.photo.f;g.alt=i.turn?'':i.n;
        const slow=setTimeout(()=>{if(put.id===job){sayBox.classList.add('out');a.classList.remove('in')}},160); // a slow photo never leaves the last dish under a new name
        try{await g.decode()}catch(e){}clearTimeout(slow);if(put.id!==job)return}
      const melt=g&&a.firstElementChild&&a.firstElementChild.tagName==='IMG'&&a.classList.contains('in');
      sayBox.classList.add('out');if(!melt){a.classList.add('quick');a.classList.remove('in')}
      put.u=setTimeout(()=>{if(put.id!==job)return;
        b.className='shot quick';void b.offsetWidth;b.className='shot'+(g?'':' words')+(i.dim?' dim':'')+(g&&/\/(asahi|sapporo)\.jpg$/.test(i.photo.f)?' bars':'');
        if(g)b.replaceChildren(g);else b.innerHTML=`<p class="line">${esc(i.d||s.n)}</p>`;
        void b.offsetWidth;b.classList.add('in');a.classList.remove('in');top=1-top;caption(i,s,!g);sayBox.classList.remove('out')},shown===null?0:130);
    },shown===null?0:70);if(shown===null)shown=i}
  function caption(i,s,words){const S=i.s,m=[];
    if(i.turn){sayBox.innerHTML=`<p>${price(i.turn)} an adult, ${i.turn==='dinner'?'all day':'until '+E.time(E.lunchEnds)}</p><p><a class="turn" data-turn="${i.turn}" data-sec="${i.sec}" href="${url({m:i.turn,sec:i.sec})}">Change to ${i.turn}</a></p>`;return}
    if(i.veg&&!i.warn)m.push('Vegetarian');if(i.hot)m.push('Spicy');if(i.pc)m.push(i.pc===1?'1 piece':i.pc+' pieces');else if(/^\d+ pieces? each/.test(S.note)&&i.g==='ayce')m.push(S.note.replace(/ each\.?/,''));
    if(i.serves)m.push('Serves '+i.serves);if(i.w)m.push(i.w==='d'?'Only at dinner':'Only at lunch');if(s.with)m.push(s.with);
    const v=i.v?i.v.map(([a,b])=>esc(a)+' '+cash(b)).join(', '):!i.p&&!i.of&&i.g!=='ayce'?(i.serves?'Call for the price: '+TEL:'Ask us for the price'):'';
    sayBox.innerHTML=(isWide()?`<p class="nm">${esc(i.short||i.n)}</p>`:'')+(i.d&&!words?`<p>${esc(i.d)}</p>`:'')+(v?`<p>${v}</p>`:'')+(i.warn?`<p class="warn">${esc(i.warn)}</p>`:'')+(m.length?`<p class="marks">${m.map(x=>`<span>${x}</span>`).join('')}</p>`:'')}
  const tell=i=>live.textContent=i.n+'. '+(i.d||'')+(i.warn?' '+i.warn:'');
  function land(o){let k=o.dish?rows.findIndex(r=>r.i.id===o.dish):-1;
    if(k<0&&o.sec){k=rows.findIndex(r=>(r.s.id===o.sec||r.g.id===o.sec)&&!r.i.turn);if(k<0)k=rows.findIndex(r=>r.s.id===o.sec||r.g.id===o.sec)}
    if(k<0)k=Math.max(0,rows.findIndex(r=>!r.i.turn));
    if(isWide()&&!o.dish&&!o.sec){focus(k);scrollTo({top:0,behavior:'instant'});return}
    if(isWide()&&o.sec&&!o.dish){const s=rows[k].s,p=rows.findIndex(r=>r.s===s&&r.i.photo&&!r.i.turn);to(p<0?k:p,false,true);return}
    to(k,false)}

  /* ---- hands ---- */
  let mx=0,my=0;
  names.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||hold>=0||(Math.abs(e.clientX-mx)<3&&Math.abs(e.clientY-my)<3))return;mx=e.clientX;my=e.clientY;const n=e.target.closest('.n');if(n){stage.style.setProperty('--from','0px');force=+n.dataset.k;seen=true;pick()}});
  names.addEventListener('focusin',e=>{const n=e.target.closest('.n');if(n&&isWide()&&n.matches(':focus-visible')){force=+n.dataset.k;seen=true;pick()}});
  addEventListener('scroll',()=>{if(hold<0)force=-1;if(!pick.f)pick.f=requestAnimationFrame(()=>{pick.f=0;pick()});calm()},{passive:true});
  const hand=()=>{seen=true;hold=-1;tried=-1;clearTimeout(settle.t)};
  addEventListener('wheel',()=>{hand();calm()},{passive:true});addEventListener('touchstart',()=>{touch=true;hand()},{passive:true});
  for(const t of ['touchend','touchcancel'])addEventListener(t,()=>{touch=false;calm()},{passive:true});
  let W=innerWidth;addEventListener('resize',()=>{if(innerWidth===W&&phone.matches)return;W=innerWidth;const k=cur,near=k>=0&&Math.abs(rows[k].y-line-scrollY)<rowH;measure();if(near&&!isWide())to(k,false)});
  names.addEventListener('keydown',e=>{const s={ArrowDown:1,ArrowUp:-1,PageDown:6,PageUp:-6,Home:-999,End:999}[e.key];if(!s||!e.target.closest('.n'))return;e.preventDefault();seen=true;const k=Math.max(0,Math.min(rows.length-1,cur+s));to(k,true);rows[k].el.focus({preventScroll:true});tell(rows[k].i)});
  root.addEventListener('click',e=>{const a=e.target.closest('a,button');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const c=a.classList,x=a.dataset;
    if(c.contains('findb'))return open();if(c.contains('shut'))return shut();if(c.contains('vegb'))return setVeg(!st.veg);if(c.contains('vegoff'))return setVeg(false);if(c.contains('all')){look.all=true;return look()}
    const how=dlg.open?'replaceState':'pushState';
    if(x.dish){e.preventDefault();const i=DISH[x.dish];dlg.close();if(!has(i,x.to))st.veg=false;go({m:x.to,dish:i.id},how);const r=rows[cur];if(r)r.el.focus({preventScroll:true});tell(i);return}
    if(x.turn){e.preventDefault();go({m:x.turn,sec:x.sec});return}
    if(x.menu){e.preventDefault();const was=dlg.open;if(was)dlg.close();if(x.menu===st.m){if(was)write('replaceState',url({m:st.m}));return}
      const r=rows[cur],same=EAT.includes(st.m)&&EAT.includes(x.menu);
      go(same&&r&&cur>0?(r.i.turn||!has(r.i,x.menu)?{m:x.menu,sec:r.s.id}:{m:x.menu,dish:r.i.id}):{m:x.menu},how);return}
    if(c.contains('n')){e.preventDefault();seen=true;to(+x.k,true);tell(rows[+x.k].i);return}
    if(x.sec){e.preventDefault();go({sec:x.sec})}});
  addEventListener('popstate',()=>{const h=history.state||{};if(dlg.open){dlg.close();if(!h.find&&!!h.veg===!!st.veg&&read().dish===(rows[cur]&&rows[cur].i.id))return}
    const o=read();st.m=o.m;st.veg=!!h.veg;choose(st.m);draw();if(!o.sec&&cfg.hero)scrollTo({top:0,behavior:'instant'});else land(o)});

  /* ---- find ---- */
  const search=searcher(cfg.search);
  function open(){keep();write('pushState',location.href,{veg:!!st.veg,find:1});dlg.showModal();fq.value='';look.all=false;look();fq.focus()}
  function shut(){if(history.state&&history.state.find){if(!!st.veg!==!!open.veg)keep();history.back()}else dlg.close()}
  dlg.addEventListener('cancel',e=>{e.preventDefault();shut()});dlg.querySelector('form').addEventListener('submit',e=>{e.preventDefault();look();if(phone.matches)fq.blur()});
  fq.addEventListener('input',()=>{look.all=false;clearTimeout(look.t);look.t=setTimeout(look,90)});
  function setVeg(v){const r=rows[cur];st.veg=v;draw();const o={dish:r&&has(r.i)&&!r.i.turn?r.i.id:null,sec:r&&r.g.id};if(!rows.some(x=>x.g.id===o.sec))o.sec=null;land(o);
    if(dlg.open){dlg.close();write('replaceState',url({m:st.m,...o}));open()}else write('replaceState',url({m:st.m,...o}))}
  function look(){const q=fq.value.trim();vegb.setAttribute('aria-pressed',!!st.veg);
    if(!q&&!st.veg){found.innerHTML='';return}
    const r=search(q,st.veg);let h='';
    if(r.care)h+=`<div class="care" role="note"><p><b>This page cannot tell you which dishes are ${r.care.about}.</b></p><p>Our dishes may contain wheat, peanuts, soy, tree nuts, milk, shellfish, sesame, mustard and sulfites. Talk to the manager before you order: ${TEL}.</p>${r.care.vegan?'<p>Dishes marked vegetarian can still contain egg, milk, or fish or bone stock.</p>':r.care.raw?'<p>For cooked food, start with Grill or Plates, and ask your server.</p>':r.l.length?'<p>The dishes below mention it. Other dishes can contain it too.</p>':''}</div>`;
    else if(r.raw)h+=`<div class="care"><p><b>For cooked food, start with Grill or Plates.</b></p><p>Some sushi and rolls are cooked too, so ask your server.${r.l.length?' The dishes below use the word, but this is not a complete list.':''}</p></div>`;
    else if(r.loose)h+='<p class="hint">No exact match. These come closest.</p>';
    if((st.veg||r.green)&&!r.care)h+='<p class="hint">Marked vegetarian on our menu. Soups and sauces can be made with fish or bone stock, so please tell your server.</p>';
    const eat=EAT.includes(st.m)?st.m:chosen()||cfg.start;
    const l=r.l.slice();const rank=g=>g==='drinks'?(r.drink?-1:2):g==='carte'?1:0;l.sort((a,b)=>rank(a.g)-rank(b.g));
    const k=look.all?l.length:12;
    h+='<ul>'+l.slice(0,k).map(({i,g,s})=>{const m=g==='takeout'?'takeout':g!=='ayce'?g:i.w==='d'?'dinner':i.w==='l'?'lunch':eat,w=g==='carte'?'À la carte':g==='drinks'?s.n:g==='takeout'?s.n:i.w==='d'?'Dinner menu':i.w==='l'?'Lunch menu':'Lunch and dinner',p=i.p?cash(i.p):i.v?'from '+cash(Math.min(...i.v.map(v=>v[1]))):'';
      return`<li><a data-dish="${real(i.id).id}" data-to="${m}" href="${cfg.url(m)}#dish-${i.id}"><span>${esc(i.n)}</span><small>${w}${p?', '+p:''}${!i.veg||i.warn?'':', vegetarian'}</small>${i.warn?`<em>${esc(i.warn)}</em>`:''}</a></li>`}).join('')+'</ul>';
    if(k<l.length)h+=`<button type="button" class="all">Show all ${l.length}</button>`;
    if(!l.length&&!r.care&&!r.raw)h+=`<p class="hint">${r.green?'Nothing by that name is marked vegetarian.':'We could not find that '+(cfg.hero?'on the takeout menu.':'on any menu.')} Try one word, such as eel, tofu or wings, or call ${TEL}.</p>`;
    found.innerHTML=h}

  /* ---- start ---- */
  try{history.scrollRestoration='manual'}catch(e){}
  const o=read(),was=history.state||{};st.m=o.m;st.veg=!!was.veg;if(new URLSearchParams(location.search).get('menu')||chosen())choose(st.m);draw();
  const rest=()=>{if(o.sec||!cfg.hero)land(o);else pick()};rest();write('replaceState',location.href);
  if(d.fonts&&d.fonts.ready)d.fonts.ready.then(()=>{const y=scrollY,near=cur>=0&&Math.abs(rows[cur].y-line-y)<rowH;measure();if(!seen)rest();else if(near&&!isWide())to(cur,false)});
  addEventListener('load',()=>{const near=cur>=0&&Math.abs(rows[cur].y-line-scrollY)<rowH;measure();if(isWide())return;if(near&&(!cfg.hero||o.sec||seen))to(cur,false)})}
return{mount,SEC,DISH,cash}})();
