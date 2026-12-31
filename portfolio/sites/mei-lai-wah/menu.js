/* Menu page: draws every dish from data.js. Up to 10 dishes: all large. Up to 40: one page with section links.
   41 or more: one section at a time, "Everything", and a search in everyday words. */
(()=>{
const box=document.querySelector('[data-menu]');if(!box||!window.M)return;
const $=s=>box.querySelector(s),body=$('[data-menu-body]'),nav=$('.menu-nav'),form=$('.menu-find'),q=$('#menu-q'),clear=$('.menu-clear'),say=$('[data-menu-say]'),look=document.querySelector('.menu-look');
const G=M.D.menu.filter(g=>g.items.length),ROWS=G.flatMap(g=>g.items),rowById=Object.fromEntries(ROWS.map(x=>[x.id,x])),total=ROWS.length,few=total<=10,many=total>40,ALL='everything',PAGE=12,HEAD={rolls:['rice-rolls','Rice noodle rolls','腸粉']};   // a picture of the whole group, never of one dish
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const zh=(s,t='span')=>s?`<${t} lang="zh-Hant">${esc(s)}</${t}>`:'';
const zhMain=x=>(x.zh||'').split(' ')[0],zhRest=x=>(x.zh||'').split(' ').slice(1).join(' '),len=x=>[...zhMain(x)].length;
const small=s=>`<span lang="zh-Hant" class="menu-small">${s}</span>`,SZ={Small:'細',Medium:'中',Large:'大',Iced:'凍'};
const no=x=>x.no?`<b class="menu-no">${esc(x.no)}</b>`:'';
const gById=Object.fromEntries(G.map(g=>[g.id,g]));

/* short names for the one slim row of links; the section's heading has the bakery's full name */
const TAB={baked:['焗包','Baked'],steamed:['蒸包點心','Steamed'],fried:['煎炸','Fried'],specialty:['主廚推薦','Specialty'],congee:['粥','Congee'],rolls:['腸粉','Rolls'],noodles:['粉麵飯','Noodles'],beverages:['特色飲品','Beverages'],drinks:['冷熱飲品','Hot & iced']};
const PICK={'baked-roast-pork-bun':'Pick it if pineapple is too sweet for you.','steamed-roast-pork-bun':'Pick it if you want soft bread and no crust.','pineapple-bun-w-roast-pork':'Pick it if you like sweet with savory.'};   // the same words as the home page
/* no photo in the whole section: it becomes the lid of the maroon take-out box, its name in the sign's white discs */
const board=(items,id)=>!few&&!HEAD[id]&&items.length&&!items.some(x=>M.pic(x));
const discs=s=>s?`<span class="menu-discs" lang="zh-Hant">${[...s.replace(/[，、／/ ]/g,'')].map(c=>`<i>${esc(c)}</i>`).join('')}</span>`:'';

/* one dish. A drink with sizes shows every size with its price */
const buy=x=>x.sizes?`<div class="menu-sizes">${x.sizes.map(s=>`<div><span>${esc(s.size)}${SZ[s.size]?small(SZ[s.size]):''}</span><span class="price">${M.money(s.c)}</span></div>`).join('')}</div>`:
  `<div class="menu-buy">${x.c?`<span class="price">${M.money(x.c)}</span>`:'<span class="ask">Ask the counter for the price</span>'}${x.out?'<span class="menu-out">Sold out</span>':x.ship?`<a class="menu-ship" href="${esc(M.D.links.ship)}" target="_blank" rel="noopener">Ships nationwide</a>`:''}</div>`;
const pcs=x=>{const n=x.zh&&/\((\d+) pcs?\.?\)/.exec(x.n);return n?`<span lang="zh-Hant" class="menu-small menu-pcs">每份${n[1]}個</span>`:''};
const both=x=>`${x.zh?`<span lang="zh-Hant">${esc(zhMain(x))}${pcs(x)}</span>`:''}${zhRest(x)?`<span lang="zh-Hant" class="menu-rest">${esc(zhRest(x))}</span>`:''}<span class="menu-en">${no(x)}<span>${esc(x.n)}</span></span>`;
const name=x=>`<h3 class="menu-name${x.zh?'':' only'}"><a href="#${esc(x.id)}" data-look="${esc(x.id)}">${both(x)}</a></h3>`;
function dish(x,big,wide){const p=M.pic(x),art=!p&&big&&x.zh;
  return`<li class="menu-it${p||big?' menu-tile':''}${art?' menu-art':''}${wide?' menu-wide':''}${x.sizes?' menu-sized':''}" data-id="${esc(x.id)}"${art||p?` style="--n:${art?len(x):Math.max(4,len(x))}"`:''}>`+
  (p?`<a class="menu-shot" href="#${esc(x.id)}" data-look="${esc(x.id)}" data-photo="${esc(p.name)}" tabindex="-1" aria-hidden="true"><img src="${p.src}" width="${p.w}" height="${p.h}" alt="" loading="lazy" decoding="async"></a>`:'')+name(x)+buy(x)+'</li>'}
/* photographed dishes first inside their section; plain rows run beside an odd photo and fill its height */
function grid(items,head){const a=items.filter(x=>M.pic(x)),b=items.filter(x=>!M.pic(x)),h=head&&M.photo(head[0]),na=a.length+(h?1:0),odd=few?(na+b.length)%2&&na:na%2&&b.length<3,last=!few&&na%2===0&&b.length%2&&!(b[0]||{}).sizes?a.length+b.length-1:-1;   // an odd last row runs the full width, its price still on the right edge
  return`<ul class="menu-grid${na?'':' menu-plain'}" style="--n:${Math.max(4,...b.map(len))};--rows:${b.length%2?3:4}">`+
  (h?`<li class="menu-tile menu-group"><div class="menu-shot" data-photo="${esc(h.name)}"><img src="${h.src}" width="${h.w}" height="${h.h}" alt="${esc(h.alt||head[1])}"></div><p>${esc(head[1])} ${zh(head[2])}</p></li>`:'')+
  [...a,...b].map((x,i)=>dish(x,few,i===last||!i&&!h&&odd)).join('')+'</ul>'}
const order=g=>[...g.items.filter(x=>M.pic(x)),...g.items.filter(x=>!M.pic(x))];
const whole=new Set;
function section(g,cut){const o=order(g),short=cut&&!whole.has(g.id)&&o.length>PAGE+4;
  const bd=board(o,g.id);return`<section class="menu-sec${bd?' menu-board':''}" id="${esc(g.id)}"><h2 tabindex="-1">${bd?`${discs(g.zh)}<span>${esc(g.name)}</span>`:`${esc(g.name)} ${zh(g.zh)}`}</h2>${grid(short?o.slice(0,PAGE):o,HEAD[g.id])}${short?`<p class="menu-more"><button type="button" class="b" data-whole="${esc(g.id)}">Show the other ${o.length-PAGE} in ${esc(g.name)}</button></p>`:''}</section>`}

/* search */
/* simplified, then traditional, in pairs; other spellings people type come after */
const PAIR='烧燒萝蘿鸡雞黄黃虾蝦饺餃卖賣肠腸凤鳳锅鍋贴貼汤湯云雲面麵麪麵饭飯猪豬红紅绿綠蚝蠔叶葉丝絲鸭鴨鱼魚鸳鴛鸯鴦乌烏龙龍凉涼冻凍热熱双雙咸鹹酱醬挞撻杂雜烩燴干乾马馬来來莲蓮苏蘇兰蘭华華丽麗银銀芦蘆笋筍净淨鲜鮮罗羅汉漢厦廈门門柠檸条條驰馳葱蔥姜薑两兩楼樓荐薦类類饮飲点點齐齊厨廚麦麥馄餛饨飩虫蟲',SIMP={};
{const a=[...PAIR];for(let i=0;i<a.length;i+=2)SIMP[a[i]]=a[i+1]}
const trad=s=>s.replace(/./gu,c=>SIMP[c]||c).replace(/飽/g,'包').replace(/捲/g,'卷').replace(/餛飩/g,'雲吞').replace(/燒麥/g,'燒賣').replace(/波蘿|波羅|菠羅|鳳梨/g,'菠蘿');
const plain=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const stem=w=>w.length>4&&/ies$/.test(w)?w.slice(0,-3)+'y':w.length>4&&/(sh|ch|x|z)es$/.test(w)?w.slice(0,-2):w.length>3&&/[^s]s$/.test(w)?w.slice(0,-1):w;
const words=s=>plain(s).split(' ').filter(Boolean).map(stem);
/* [what the dish is called, what people type for it] */
const KNOW=[[/叉燒|roast pork/i,'char siu cha siu chasiu charsiu bbq barbecue barbeque pork'],[/菠蘿|pineapple/i,'bo lo bolo polo pineapple'],[/菠蘿油/,'bo lo yau yao yow butter'],[/雞尾|cocktail/i,'gai mei bao coconut cocktail'],
[/蝦餃|shrimp dumpling|har gow|ha gow/i,'har gow ha gau gao hargow hargao crystal shrimp prawn dumpling'],[/燒賣|s[hi]*u ?mai/i,'siu shu shiu sui mai my shumai siumai pork dumpling'],[/腸粉|rice roll/i,'cheung fun chang fen rice noodle roll crepe'],[/蝦|shrimp/i,'prawn shrimp'],
[/奶黃|custard/i,'nai wong custard cream egg'],[/流沙|egg yolk/i,'lau liu sha custard lava salted egg yolk molten runny'],[/豆沙|紅豆|red bean/i,'dau sa adzuki azuki red bean'],[/蓮蓉|lotus/i,'lin yung lotus'],[/蛋撻|egg (tart|custard)/i,'dan tat daan taat egg tart custard'],
[/糯米雞|lotus leaf/i,'lo mai gai sticky rice lotus leaf'],[/蘿蔔糕|turnip|radish/i,'lo bak go turnip radish daikon carrot cake'],[/芋/,'taro wu'],[/大包|big bun/i,'dai da bao big'],[/春卷|spring roll|egg roll/i,'spring egg roll'],[/鳳爪|chicken feet/i,'fung zao chicken feet foot phoenix claw'],
[/鍋貼|potsticker|fried dumpling/i,'potsticker pot sticker fried dumpling'],[/煎堆|sesame ball/i,'jin deui jian dui sesame ball'],[/馬拉糕|sponge/i,'ma lai go sponge cake steamed'],[/豬扒|pork chop/i,'zhu pa pork chop'],[/腸仔|sausage|hot dog/i,'sausage hot dog hotdog frank'],[/雲吞|餛飩|wonton/i,'wonton wantan won ton wantons'],
[/粥|congee|porridge/i,'jook juk congee porridge'],[/炒麵|lo mein|chow mein/i,'chow lo mein noodle'],[/炒飯|fried rice/i,'fried rice'],[/河粉|chow fun/i,'chow ho fun wide rice noodle'],[/米粉|mei fun/i,'mei fun rice noodle vermicelli'],[/[麵粉]|noodle/i,'noodle'],[/奶茶|milk tea/i,'nai cha hong kong style milk tea'],[/鴛鴦/,'yuen yeung yuanyang yin yeung coffee tea'],
[/咖啡|coffee/i,'coffee cafe'],[/茶|咖啡|奶|水|\b(tea|coffee|juice|soda|milk|water|cola|drink)\b/i,''],[/包|\bbun/i,'bun bao pao bau buns'],[/雞|chicken/i,'chicken gai'],[/牛|beef/i,'beef ngau'],[/豬|叉燒|pork/i,'pork'],[/素|vegetable|veggie/i,'veggie vegetable'],[/火腿|\bham\b/i,'ham'],[/蔥|scallion/i,'scallion green onion'],[/肉鬆|floss/i,'pork floss sung'],[/油條|炸兩|fritter/i,'yau tiu you tiao youtiao ja leung zhaliang fried dough stick cruller donut doughnut'],[/雞翅|wings/i,'wing'],[/芫荽|parsley/i,'cilantro coriander scallion green onion'],[/皮蛋|preserved egg/i,'century thousand year egg pidan pei dan'],[/柚/,'yuzu citron yuja'],[/油菜|vegetable/i,'greens'],[/廈門|amoy/i,'xiamen mei fun noodle vermicelli'],[/星洲|singapore/i,'mei fun noodle vermicelli curry'],[/糯米/,'lo mai gai sticky glutinous rice'],[/泰式|thai/i,'thai iced tea'],[/凍|冰|\bice/i,'iced cold'],[/煎堆|奶黃|流沙|紅豆包|豆沙|雞尾|菠蘿包$/,'sweet dessert'],[/餐包/,'plain dinner roll'],[/蛋/,'egg'],[/蒸|steamed/i,'steamed'],[/烤|焗|baked/i,'baked']];
const isDrink=x=>/drink|beverage/.test(x.g)||/\b(tea|coffee|juice|soda|water|cola|coke|sprite|drink|lemonade|ovaltine|horlicks)\b/i.test(x.n)||/奶茶|咖啡|檸檬茶|鴛鴦|汽水|豆漿/.test(x.zh||'');
const IDX=many?G.flatMap(g=>g.items.map(x=>{const own=x.n+' '+(x.zh||''),w=new Set([...words(x.n),...words(x.d||'')]);KNOW.forEach(([r,s])=>{if(s&&r.test(own))words(s).forEach(v=>w.add(v))});if(isDrink(x))['drink','beverage'].forEach(v=>w.add(v));if(x.sizes)x.sizes.forEach(z=>w.add(plain(z.size)));
  return{x,g,w:[...w],all:[...w,...words(g.name)],own:words(x.n),flat:plain(x.n).replace(/ /g,''),zh:trad((x.zh||'')+(g.zh||''))}})):[];
function near(a,b){if(a[0]!==b[0]&&a.length<6)return false;const max=a.length>7?2:a.length>3?1:0;if(!max||Math.abs(a.length-b.length)>max)return false;   // one slip, or two in a long word; swapped letters count once
  const d=[];for(let i=0;i<=a.length;i++){d[i]=[i];for(let j=1;j<=b.length;j++){d[i][j]=i?Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]!==b[j-1])):j;if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}}return d[a.length][b.length]<=max}
const SMALL=new Set(['a','the','with','w','and','of','in','some','any','i','want','for','please']);
function find(s,hz){
  const han=hz||trad((s.match(/\p{Script=Han}+/gu)||[]).join('')),t=words(s).filter((w,i,a)=>!SMALL.has(w)||a.length===1);
  const num=s.trim().match(/^(?:#|no\.?|number|第)?\s*(s?\d+)\s*(?:號|号)?$/i);if(num)return ROWS.filter(x=>String(x.no||'').toLowerCase()===num[1].toLowerCase());
  if(!han&&!t.length)return[];
  const fits=(o,f,all)=>(!han||o.zh.includes(han)||[...han].every(c=>o.zh.includes(c)))&&(t.every(w=>(all?o.all:o.w).some(v=>v===w||(w.length>1&&v.startsWith(w))||(f&&near(w,v))))||(t.length&&o.flat.includes(plain(s).replace(/ /g,''))&&plain(s).length>3));
  let r=IDX.filter(o=>fits(o,false));if(!r.length)r=IDX.filter(o=>fits(o,false,true));if(!r.length)r=IDX.filter(o=>fits(o,true,true));   // the dish itself, then its section, then a slip of the finger
  if(!r.length&&!hz){const cut=han.replace(/[凍熱冷冰]|港式/g,'');if(cut&&cut!==han)return find(s,cut)}   // iced milk tea is a size of milk tea
  const line=' '+t.join(' ')+' ',score=o=>(t.length>1&&(' '+o.own.join(' ')+' ').includes(line)?-3:0)+(han&&trad(o.x.zh||'').includes(han)?-4:0)-t.filter(w=>o.own.some(v=>v.startsWith(w))).length;
  return r.map((o,i)=>[score(o),i,o]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(a=>a[2].x)}

/* what is on the page */
let view=null;
const inView=v=>{const i=G.indexOf(gById[v]);return G[i].items.length<4&&G[i+1]?[G[i],G[i+1]]:[G[i]]};
const strip=()=>box.style.setProperty('--strip',nav.hidden?'0px':nav.offsetHeight+'px');
function links(cur){nav.querySelectorAll('a').forEach(a=>{const on=a.dataset.sec===cur;if(on===a.hasAttribute('aria-current'))return;on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current');if(on&&nav.scrollWidth>nav.clientWidth)nav.scrollLeft=a.offsetLeft-nav.clientWidth/3})}
function show(v,force){
  if(v===view&&!force)return;view=v;
  const s=q.value.trim();box.classList.toggle('menu-asking',many&&!!s);
  if(many&&s){const r=find(s);
    body.innerHTML=r.length?`<section class="menu-sec${board(r)?' menu-board':''}"><h2 tabindex="-1">${r.length===1?'1 dish':r.length+' dishes'} for “${esc(s)}”</h2>${grid(r)}</section>`:
    `<section class="menu-sec menu-none"><h2 tabindex="-1">Nothing here called “${esc(s)}”</h2><p>Try one plain word, such as pork, custard or shrimp, or a Chinese name.</p><p>Or ask the bakery: <a href="tel:${esc(M.D.tel)}">${esc(M.D.phone)}</a></p><p class="menu-more"><button type="button" class="b" data-empty>Show the menu again</button></p></section>`;
    say.textContent=r.length+' found';links(null)}
  else if(!many||v===ALL){body.innerHTML=G.map(g=>section(g)).join('');say.textContent='';links(many?ALL:G[0].id)}
  else{const gs=inView(v),n=G[G.indexOf(gs[gs.length-1])+1];say.textContent='';
    body.innerHTML=gs.map(g=>section(g,true)).join('')+`<p class="menu-more">${n?`<a class="b go" href="#${esc(n.id)}" data-sec="${esc(n.id)}"><span>Next: ${esc(n.name)}</span>${zh(n.zh)}</a>`:''}<a class="b" href="#${ALL}" data-sec="${ALL}">Everything on one page${small('全部餐牌')}</a><button type="button" class="menu-up" data-up>Back to the sections${small('返回分類')}</button></p>`;links(v)}}
const bar=document.querySelector('.bar'),phone=matchMedia('(max-width:760px)');
/* after a section link: the links go up under the header, with the heading right below */
const top=()=>scrollTo(0,nav.previousElementSibling.getBoundingClientRect().bottom+scrollY-bar.offsetHeight);
/* typing on a phone: the search box goes to the top, clear of the keyboard, and the results follow it */
const lift=()=>{if(phone.matches){const y=form.getBoundingClientRect().top+scrollY-bar.offsetHeight-8;if(Math.abs(scrollY-y)>2)scrollTo(0,y)}};

/* closer look: opening adds one step to Back */
let back=null;
function open(x){const p=M.pic(x);
  look.innerHTML=`<div class="menu-pic${p?'':' menu-lid'}"${p?` data-photo="${esc(p.name)}"`:''} style="--n:${Math.max(2,len(x))}">${p?`<img src="${p.src}" width="${p.w}" height="${p.h}" alt="${esc(p.alt||x.n)}">`:x.zh?zh(zhMain(x),'p'):`<p class="en">${esc(x.n)}</p>`}</div>
  <div class="menu-words"><button type="button" class="menu-close">Close${small('關閉')}</button><h2 id="menu-look-name">${p?`<span lang="zh-Hant">${esc(zhMain(x))}${pcs(x)}</span>`:pcs(x)}${zhRest(x)?`<span lang="zh-Hant" class="menu-rest">${esc(zhRest(x))}</span>`:''}<span class="menu-en">${no(x)}<span>${esc(x.n)}</span></span></h2>${PICK[x.id]?`<p class="menu-d">${esc(PICK[x.id])}</p>`:''}${x.d?`<p class="menu-d">${esc(x.d)}</p>`:''}${buy(x)}${(x.t||[]).map(t=>`<p class="menu-t">${/ship/i.test(t)&&M.D.links.ship?`<a href="${esc(M.D.links.ship)}" target="_blank" rel="noopener">${esc(t)} through Goldbelly</a>`:esc(t)}</p>`).join('')}</div>`;
  if(!look.open){back=document.activeElement;look.showModal()}look.querySelector('.menu-close').focus({preventScroll:true})}
function shut(){if(look.open)look.close();if(back&&back.isConnected)back.focus({preventScroll:true});back=null}
const leave=()=>history.state&&history.state.look?history.back():(history.replaceState(null,'',location.pathname+location.search+(many&&view!==G[0].id?'#'+view:'')),shut());

/* the address decides: #section, #everything or #dish */
function route(){const h=decodeURIComponent(location.hash.slice(1)),x=rowById[h]||(M.byId[h]&&rowById[M.byId[h].row]),s=history.state,w=s&&s.q||'';
  if(many&&w!==q.value&&(s||x||!h||h===ALL||gById[h])){q.value=w;clear.hidden=!w;view=null}   // the search belongs to its step in the history; the skip link's #main leaves it alone
  if(x){show(s&&s.v||view||(many?x.g:ALL));open(x);return}
  shut();
  if(h&&h!==ALL&&!gById[h])return view||show(many?G[0].id:ALL);
  show(many?h||G[0].id:ALL)}

if(many||G.length>1){nav.hidden=false;nav.innerHTML=G.map(g=>`<a href="#${esc(g.id)}" data-sec="${esc(g.id)}">${zh((TAB[g.id]||[g.zh])[0])}<span>${esc((TAB[g.id]||[0,g.name])[1])}</span></a>`).join('')+(many?`<a href="#${ALL}" data-sec="${ALL}">${zh('全部餐牌')}<span>Everything</span></a>`:'')}
box.classList.toggle('menu-few',few);box.classList.toggle('menu-many',many);box.querySelectorAll('[data-menu-few]').forEach(e=>e.hidden=!few);
if(many)form.hidden=false;
strip();route();addEventListener('resize',strip);if(document.fonts)document.fonts.ready.then(strip);
if(!many&&gById[location.hash.slice(1)])document.getElementById(location.hash.slice(1)).scrollIntoView();

const usual=e=>e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey;
document.addEventListener('click',e=>{
  if(usual(e))return;const t=e.target,l=t.closest('[data-look]');
  if(l&&box.contains(l)){e.preventDefault();const id=l.dataset.look;history.pushState({look:id,q:q.value,v:view},'','#'+id);
    if(l.matches('.menu-shot'))l.parentNode.querySelector('.menu-name a').focus({preventScroll:true});open(rowById[id]);return}
  const s=t.closest('[data-sec]');
  if(s&&many&&box.contains(s)){e.preventDefault();const v=s.dataset.sec;q.value='';clear.hidden=true;const end=!nav.contains(s);history.pushState(null,'','#'+v);show(v,true);top();if(end)body.querySelector('h2').focus({preventScroll:true});return}
  if(t.closest('[data-up]')){scrollTo(0,0);nav.querySelector('[aria-current]').focus({preventScroll:true});return}
  const w=t.closest('[data-whole]');
  if(w){const n=body.querySelectorAll('.menu-it').length;whole.add(w.dataset.whole);show(view,true);const f=body.querySelectorAll('.menu-it')[n];if(f)f.querySelector('a').focus({preventScroll:true});return}
  if(t.closest('[data-empty],.menu-clear')){q.value='';typed();q.focus();return}
  if(t.closest('.menu-close')||t===look)leave()});
look.addEventListener('cancel',e=>{e.preventDefault();leave()});
addEventListener('popstate',route);
function typed(){clear.hidden=!q.value;history.replaceState({...(history.state||{}),q:q.value},'');show(view,true);if(q.value)lift()}
q.addEventListener('input',typed);clear.hidden=!q.value;
form.addEventListener('submit',e=>{e.preventDefault();q.blur()});

/* one page with links: mark the section being read */
if(!many&&G.length>1){let w=0;const spy=()=>{w=0;const y=nav.getBoundingClientRect().bottom+80;let c=G[0].id;body.querySelectorAll('.menu-sec').forEach(s=>{if(s.getBoundingClientRect().top<y)c=s.id});if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)c=G[G.length-1].id;links(c)};addEventListener('scroll',()=>{if(!w)w=requestAnimationFrame(spy)},{passive:true})}

/* open or closed, in Chinese */
const line=$('[data-menu-open]'),ZT=m=>{const h=Math.floor(m/60),n=m%60;return(h<12?'上午':h<18?'下午':'晚上')+' '+(h%12||12)+(n?':'+String(n).padStart(2,'0'):' 時')};
const hour=()=>{const n=M.clock(),h=M.day(n.d);let s;
  if(h&&n.m>=h[0]&&n.m<h[1])s='營業中，今日至'+ZT(h[1]);
  else if(h&&n.m<h[0])s='現已休息，今日'+ZT(h[0])+' 開門';
  else{let i=1;while(i<14&&!M.day(M.plus(n.d,i)))i++;const d=M.plus(n.d,i);s='現已休息，'+(i===1?'明日':'星期'+'日一二三四五六'[d.getUTCDay()])+ZT(M.day(d)[0])+' 開門'}
  line.textContent=s};
hour();setInterval(hour,30000);
})();
