/* Menu page: the plate that follows the mouse, where you are, what is served now, the phone's tray, and search.
   Everything is read from the page itself, so menu.html stays the only list. */
(function(){
var D=document,$=function(s,r){return (r||D).querySelector(s)},$$=function(s,r){return [].slice.call((r||D).querySelectorAll(s))};
var root=D.documentElement,bar=$('.bar'),names=$('.names'),parts=$$('#whole .part'),dishes=$$('#whole .dish'),found=$('#found'),whole=$('#whole');
var phone=matchMedia('(max-width:899px)');
function el(tag,cls,text){var n=D.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
function nameOf(li){return $('.name',li).textContent}
function priceOf(li){
  var p=$$('.price',li).map(function(x){return x.textContent.match(/\d+\.\d\d/g).map(Number)}).flat();
  return !p.length?'':($('.picks',li)||$('.two',li)?'from ':'')+'$'+Math.min.apply(0,p).toFixed(2);
}

/* ---- The plate ---- */
function stamp(li){
  var a=li.dataset.stamp.split('|'),p=el('p','stamp');p.style.setProperty('--f',a[0]);
  a.slice(1).forEach(function(w){p.append(el('span','',w),' ')});return p;
}
function press(disc,node){
  disc.replaceChildren(node);disc.classList.remove('new');void disc.offsetWidth;disc.classList.add('new');
}
function show(li){
  var part=li.closest('.part'),fig=$('.plate',part),disc=$('.disc',fig);
  if(part.on===li)return;
  if(part.on)part.on.classList.remove('on');
  part.on=li;li.classList.add('on');
  var cap=el('b','',nameOf(li));$('figcaption',fig).replaceChildren(cap,' ',el('span','price',priceOf(li)));
  if(!li.dataset.photo){press(disc,stamp(li));return}
  var im=new Image();im.alt=nameOf(li);im.src='img/'+li.dataset.photo;
  if(im.complete&&im.naturalWidth){press(disc,im);return}
  press(disc,stamp(li)); /* the name stands in while its photo loads, never the last dish's photo */
  im.onload=function(){if(part.on===li)press(disc,im)};
}
if(!phone.matches||matchMedia('(hover:hover)').matches){
  D.addEventListener('pointerover',function(ev){var li=ev.pointerType!=='touch'&&ev.target.closest&&ev.target.closest('.dish');if(li)show(li)});
}
D.addEventListener('focusin',function(ev){var li=ev.target.closest('.dish');if(li)show(li)});
/* fetch a section's photos shortly before it is reached */
if('IntersectionObserver' in window){
  var near=new IntersectionObserver(function(es){es.forEach(function(x){
    if(!x.isIntersecting)return;near.unobserve(x.target);
    if(!phone.matches)$$('[data-photo]',x.target).forEach(function(li){(li.pre=new Image()).src='img/'+li.dataset.photo});
  })},{rootMargin:'600px'});
  parts.forEach(function(p){near.observe(p)});
}

/* ---- The phone's tray of plates ---- */
function tray(){
  if(!phone.matches||$('.swipe'))return;
  parts.forEach(function(p){
    var w=$$('.dish[data-photo]',p);if(w.length<3)return;
    var ul=el('ul','swipe');ul.setAttribute('aria-label','Photos, '+$('h2',p).firstChild.textContent.trim());
    var f=$('.plate',p),own=el('li'),lead=f.cloneNode(true);own.className='lead';
    own.append.apply(own,[].slice.call(lead.childNodes));
    var twin=w.filter(function(li){return nameOf(li)===($('figcaption b',f)||{}).textContent})[0];
    if(twin){w.splice(w.indexOf(twin),1);w.unshift(twin)}else ul.append(own);
    w.forEach(function(li){
      var a=$('a.name',li),box=el(a?'a':'div','plated'),d=el('div','disc'),im=el('img');
      if(a){box.href=a.href;box.target='_blank';box.rel='noopener'}
      im.loading='lazy';im.alt='';im.src='img/'+li.dataset.photo;d.append(im);
      box.append(d,el('b','',nameOf(li)),' ',el('span','price',priceOf(li)));
      var one=el('li');one.append(box);ul.append(one);
    });
    p.classList.add('many');$('.head',p).after(ul);
  });
}
tray();phone.addEventListener('change',tray);

/* ---- Where you are ---- */
var links=$$('a',names),ring=el('li','ring'),here=null;ring.setAttribute('aria-hidden','true');names.prepend(ring);
function mark(id){
  if(id===here)return;here=id;ring.hidden=!id;
  links.forEach(function(a){
    var on=a.hash==='#'+id;
    if(!on){a.removeAttribute('aria-current');return}
    a.setAttribute('aria-current','true');place(a);
    var to=a.parentNode.offsetLeft-(names.clientWidth-a.offsetWidth)/2;
    names.scrollTo({left:Math.max(0,to),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  });
  bar.dataset.tone=!id?'foam':id==='matcha'?'matcha':/coffee|cold|noodles|sides/.test(id)?'foam':'wall';
}
function place(a){ring.style.width=a.offsetWidth+'px';ring.style.transform='translateX('+a.parentNode.offsetLeft+'px)'}
function look(){
  if(!found.hidden)return mark(null);
  var line=bar.offsetHeight+innerHeight*.28,id=parts[0].id;
  parts.forEach(function(p){if(p.getBoundingClientRect().top<line)id=p.id});
  if(innerHeight+scrollY>=D.documentElement.scrollHeight-4)id=parts[parts.length-1].id;
  mark(id);
}
var due=0;function soon(){if(!due)due=requestAnimationFrame(function(){due=0;look()})}
addEventListener('scroll',soon,{passive:true});
addEventListener('resize',function(){here=null;soon()});
if(D.fonts)D.fonts.ready.then(function(){here=null;look()});
look();

function served(date){
  var d=date||new Date(),s=BBF.at(d),day=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short'}).format(d),we=/Sat|Sun/.test(day),m=s.min,o={};
  if(!s.open)return o; /* the line at the top already says closed */
  if(m<660)o.lunch=o.noodles='Not yet today';
  if(m>=1050)o.lunch=o.noodles='Over for today';
  if(we&&m<540)o.breakfast='Not yet: from 9 am';
  if(m>=(we?930:660))o.breakfast='Over for today';
  return o;
}
function clock(date){
  var o=served(date);
  parts.forEach(function(p){
    var b=$('[data-when]',p),t=o[p.id]||'';b.hidden=!t;if(b.textContent!==t)b.textContent=t;
    var a=links.filter(function(x){return x.hash==='#'+p.id})[0],off=!!t;
    a.classList.toggle('off',off);a.title=off?t:'';
  });
  here=null;look();
}
window.BBFmenu={served:served,clock:clock,find:find};
clock();D.addEventListener('bbf:now',function(){clock()});

/* ---- Search ---- */
function plain(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/&/g,' and ').replace(/[^a-z0-9%$.]+/g,' ').replace(/\.(?!\d)/g,' ').replace(/ +/g,' ').trim()}
function one(w){ /* plural to singular */
  if(w.length<4||/ss$|us$|is$/.test(w))return w;
  if(/ies$/.test(w)&&w.length>4)return w.slice(0,-3)+'y';
  if(/(ch|sh|x|oe|s)es$/.test(w))return w.slice(0,-2);
  return /s$/.test(w)?w.slice(0,-1):w;
}
function stem(s){return plain(s).split(' ').map(one).join(' ')}
var rows=dishes.map(function(li){
  var c=li.cloneNode(true);$$('.away,.price',c).forEach(function(x){x.remove()});
  $$('li,p,.name',c).forEach(function(x){x.append(' ')});
  return {li:li,part:li.closest('.part').id,name:' '+stem(nameOf(li))+' ',hay:' '+stem(c.textContent+' '+(li.dataset.also||''))+(/iced/.test(li.textContent)?' iced':'')+' '};
});
function re(x){return function(r){return x.test(r.hay)}}
function sec(){var a=[].slice.call(arguments);return function(r){return a.indexOf(r.part)>=0}}
function ids(s){var a=s.split(' ');return function(r){return a.indexOf(r.li.id)>=0}}
function or(){var f=arguments;return function(r){for(var i=0;i<f.length;i++)if(f[i](r))return true;return false}}
/* words people use | what they mean here | something they should know. Write singulars. */
var WORDS=[
['rice ball|riceball|omusubi|musubi|onigiri',or(sec('onigiri'),ids('onigiri-bneto-lunch')),'Onigiri are rice balls with a filling.'],
['green tea',or(sec('matcha'),re(/green tea|matcha/)),'Matcha is powdered green tea; sencha and genmai are among the loose-leaf teas.',function(r){return !/yuzu-ginger/.test(r.li.id)}],
['tea',re(/ (tea|matcha|hoji) /)],
['matcha|macha|maccha|mocha matcha',re(/ matcha | green tea and| green tea /),null,function(r){return !/h-ji/.test(r.li.id)}],
['coffee|cafe',ids('tiramisu-latte salty-maple-black-sesame-latte latte mocha kyoto-mizudashi batch-brew cold-brew flat-white cappucchino cortado macchiato americano espresso')],
['drip coffee|filter coffee|black coffee|drip|pour over|regular coffee',ids('batch-brew kyoto-mizudashi cold-brew americano')],
['oat|oat milk|oatmilk',ids('matcha-latte matcha-tiramisu-latte strawberry-matcha-iced-latte h-ji-latte tiramisu-latte salty-maple-black-sesame-latte chai-latte-house-made double-hot-chocolate latte mocha flat-white cappucchino cortado macchiato milk-cold-or-warm'),'Oat milk is 50 cents more. Choose it on the ordering page.'],
['decaf|decaffeinated|decaf coffee',ids('latte cappucchino flat-white cortado macchiato americano espresso mocha'),'Decaf is 50 cents more. Choose it on the ordering page.'],
['iced americano|ice americano|americano iced',ids('americano')],
['hour|opening hour|open|closing time|opening time|address|phone|location',function(){return false},'Open every day, 8 am to 6 pm, at 95 Montrose Ave. 718-387-5296.'],
['iced coffee|ice coffee|cold coffee',ids('cold-brew latte tiramisu-latte mocha')],
['iced|ice|cold drink|iced drink',re(/ iced | cold brew /)],
['cold|chilled',or(re(/ iced | cold /),sec('cold'))],
['drink|beverage|something to drink',sec('matcha','coffee','cold')],
['hot drink|warm drink|hot|warm',sec('coffee','matcha'),null,function(r){return !/iced|tonic|cold-brew|kyoto/.test(r.li.id)}],
['cold brew',ids('cold-brew')],['curry|curry rice',re(/curry/)],
['rice',or(sec('onigiri'),re(/ rice | don /),ids('onigiri-bneto-lunch')),null,function(r){return r.li.id!=='rice-lager'}],
['ice cream|soft serve|green tea ice cream|matcha ice cream',function(){return false},'Ice cream is not on this menu.'],
['vegan|plant based|plantbased',re(/vegan broth|broth is vegan|100% vegan|vegan curry|plant based|vegan stock/),'These say vegan or plant-based on the menu. For ramen and curry, ask for the plant-based topping or vegan stock. For anything else, ask at the counter.',function(r){return r.li.id!=='japanese-katsu-curry'}],
['vegetarian|veggie|veg|meatless|meat free',re(/vegan broth|broth is vegan|100% vegan|vegan curry|plant based|vegan stock/),'The menu does not mark vegetarian dishes. These say vegan or plant-based; for ramen and curry, ask for the plant-based topping or vegan stock.',function(r){return r.li.id!=='japanese-katsu-curry'}],
['egg|tamago',re(/ egg | tamago /),'soft'],
['fish',re(/salmon|tuna| cod |poke/),'soft'],
['seafood|sea food',re(/salmon|tuna| cod |shrimp|seafood|poke/),'soft'],
['shrimp|prawn|ebi',re(/shrimp/),'soft'],
['milk',re(/ milk /),'soft'],
['bacon',re(/ bacon /)],['lox',ids('salmon-baguette')],
['noodle|pasta',sec('noodles')],
['soup|broth',or(ids('hearty-miso-soup'),sec('noodles'))],
['sandwich|sando|toastie',re(/sandwich|baguette/),null],
['egg salad|egg sandwich',ids('tamago-sandwich')],
['dessert|sweet|something sweet|pastry|bakery|treat|baked good',or(sec('sweets'),ids('french-toast french-toast-supreme'))],
['cake',re(/pancake|muffin/),'No cakes by that name. Dorayaki are two soft pancakes with a filling.'],
['pancake',re(/pancake/),'Dorayaki are two soft pancakes with a filling.'],
['red bean|anko|azuki',re(/red bean/)],
['donburi|rice bowl|bowl|don',ids('gyu-don katsu-don poke-salad-rice-bowl')],
['beef bowl|gyudon',ids('gyu-don')],['katsudon',ids('katsu-don')],
['bento|lunch box|lunchbox|obento',re(/ bento /)],
['lunch|dinner|meal|big meal|full meal|hearty lunch|big lunch|hearty meal',sec('lunch','noodles')],
['breakfast|brunch|morning',sec('breakfast')],
['fried chicken|chicken katsu|chicken cutlet',re(/karaage|fried chicken|or chicken/)],
['cutlet|schnitzel|tonkatsu',re(/katsu/)],
['meat',re(/beef|pork|chicken|bacon|chashu| ham |cutlet/)],
['pork belly',ids('braised-pork-belly')],
['mentaiko|roe|caviar',ids('spicy-cod-roe')],
['plum|ume',ids('umeboshi-pickled-plum')],
['seaweed|nori|kombu',re(/kelp|hijiki|kombu/)],
['mushroom',re(/shiitake/)],
['salad',re(/ salad /),null,function(r){return !/spicy-tuna|tamago/.test(r.li.id)}],
['side|snack|small plate|starter|appetizer',sec('sides')],
['beer|lager|ale',ids('rice-lager')],['wine|white wine',ids('muscadet')],['alcohol|booze',ids('rice-lager muscadet')],
['soda|coke|cola|coca cola|pop|sparkling water|seltzer|water|soft drink',ids('soft-drink')],
['juice|oj',ids('freshly-squeezed-orange-juice')],
['hot chocolate|cocoa|hot cocoa',ids('double-hot-chocolate')],
['hojicha|houjicha|hoji',re(/ hoji /)],['chai',ids('chai-latte-house-made')],
['chocolate|choco',re(/chocolate|cacao/)],
['spicy|heat',re(/spicy|chili|spicy mayo/)],
['pepper|chili',re(/pepper|chili/)],
['fruit',re(/ fruit |strawberry|mango|banana|apple|yuzu|orange/)],
['kids|kid|child|toddler',function(){return false},'The menu has no children’s section. Plain onigiri, udon and milk are on it.'],
['msg|additive|gmo',function(){return false},'The kitchen says it cooks without additives, GMOs or MSG.']
];
var CATER=/\b(sushi|sushi bomb|roll|maki|dango|mochi|hamburg|burg|teriyaki|platter|catering|party tray)\b/;
var CATER_HAS={gyoza:1,dumpling:1,tofu:1,sushi:1,roll:1,maki:1,dango:1,hamburg:1,burg:1,teriyaki:1,platter:1,catering:1};
/* foods people ask for that must never be "corrected" into something else */
var ABSENT=' pizza burger hamburger cheeseburger fries fry taco sushi sashimi boba bubble steak lobster crab tofu mochi gyoza dumpling duck lamb turkey oyster clam scallop squid octopus takoyaki okonomiyaki yakisoba soba pho bagel donut doughnut cookie brownie cheesecake ice cream gelato oatmeal smoothie kombucha sake whiskey cocktail vodka vanilla caramel lavender pumpkin hazelnut corn potato avocado kimchi natto sausage waffle scone wrap quesadilla pie halal kosher keto organic dango teriyaki roll hamburg burg wing rib toro eel unagi ikura uni caesar kale broccoli spinach cheese ';
var DAIRY=/dairy|(?<!oat |coconut )milk|cream|cheese|(?<!peanut )butter|mousse|latte|cappuc|flat white|cortado|macchiato|mocha/;
var ALLERGY=[
[/gluten|celiac|coeliac|wheat|flour/,/gluten|wheat|flour|tortilla|bread|toast|sandwich|croissant|baguette|muffin|turnover|noodle|udon|ramen|tempura|katsu|dorayaki/,'bread, pastry, noodles, tempura or katsu'],
[/peanut/,/peanut/,'peanut'],[/\bnut\b|tree nut|walnut|cashew|almond|pistachio|pecan|pine nut/,/ nut |walnut|peanut|pine nut|cashew|almond/,'nuts'],
[/dairy|lactose/,DAIRY,'dairy, milk, cream, cheese or butter, or a coffee made with milk'],
[/shellfish|crustacean|mollus/,/shrimp|seafood|shellfish/,'shrimp or seafood'],
[/\bsoy|\bsoya/,/ soy|edamame|tempeh|miso /,'soy, miso, edamame or tempeh'],[/sesame/,/sesame/,'sesame'],
[/egg/,/ egg | tamago | mayo/,'egg or mayonnaise'],[/\bfish/,/salmon|tuna| cod /,'fish'],[/milk/,DAIRY,'dairy, milk, cream, cheese or butter, or a coffee made with milk'],
[/allerg|intoleran|epipen/,null,'']];
var ASK='This site cannot confirm allergens. Please ask at the counter or call 718-387-5296.';
var STOP=/^(the|a|an|with|and|of|or|for|in|on|to|please|some|something|any|i|im|me|my|want|need|have|has|do|you|your|is|are|there|dish|food|item|thing|menu|style|flavor|flavour|flavored|kind|best|good|fresh|like|which|what|contain|containing|hearty|big|tasty|yummy|hungry|filling)$/;
var vocab={};rows.forEach(function(r){r.hay.split(' ').forEach(function(w){if(w.length>3)vocab[w]=1})});
WORDS.forEach(function(c){c.keys=c[0].split('|').map(stem);c.keys.forEach(function(k){k.split(' ').forEach(function(w){if(w.length>3)vocab[w]=1})})});
function far(a,b,max){ /* typing slips between two words, swapped neighbours count once */
  if(Math.abs(a.length-b.length)>max)return 9;var p2,p=[],c,i,j;for(j=0;j<=b.length;j++)p[j]=j;
  for(i=1;i<=a.length;i++){c=[i];for(j=1;j<=b.length;j++){c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])c[j]=Math.min(c[j],p2[j-2]+1)}p2=p;p=c}
  return p[b.length];
}
function mend(w){
  if(w.length<4||ABSENT.indexOf(' '+w+' ')>=0)return null;
  var max=w.length>6?2:1,best=null,bd=max+1;
  for(var v in vocab){if(v[0]!==w[0]&&v[1]!==w[1])continue;var d=far(w,v,max);if(d<bd){bd=d;best=v}}
  return best;
}
function sense(c){return function(r){return c[1](r)&&(!c[3]||c[3](r))}}
function concept(k){for(var i=0;i<WORDS.length;i++)if(WORDS[i].keys.indexOf(k)>=0)return WORDS[i];return null}
var JA={'抹茶':'matcha','おにぎり':'onigiri','弁当':'bento','うどん':'udon','ラーメン':'ramen','カレー':'curry','コーヒー':'coffee','どら焼き':'dorayaki','味噌汁':'miso soup'};
function find(q){
  for(var j in JA)q=q.replace(j,' '+JA[j]+' ');q=q.replace(/[お御]/g,'');
  var s=stem(q),out={list:[],say:'',more:'',cater:false},notes=[],tests=[],gone=[],mended=[],asked=q.trim();
  if(!s)return null;
  var free=/\b(free|allerg\w*|intoleran\w*|without|no|non|not|avoid)\b/.test(s),hit=ALLERGY.filter(function(a){return a[0].test(s)});
  var hard=/gluten|celiac|coeliac|wheat|flour|\bnut\b|peanut|walnut|cashew|almond|pistachio|pecan|dairy|lactose|shellfish|crustacean|mollus|\bsoy|sesame|allerg|intoleran|epipen/.test(s);
  if(/^(salty maple )?black sesame( latte)?$/.test(s)||/^banana walnut/.test(s))hard=false;
  if(hit.length&&(hard||free)){
    var real=hit.filter(function(a){return a[1]});if(real.length>1)real=real.filter(function(a){return a[2]!=='nuts'||!/peanut/.test(s)||/\bnut\b|walnut/.test(s.replace(/peanut/g,''))});
    out.warn=true;out.say=ASK;
    out.list=rows.filter(function(r){return real.some(function(a){return a[1].test(r.hay)})});
    var word=real.map(function(a){return a[2]}).join('; ');
    out.more=!word?'The menu names some ingredients, but not all of them.':out.list.length?(out.list.length>1?'These lines mention ':'This line mentions ')+word+'. Other dishes may contain some too, even if their line does not say so.':'No line on this menu mentions '+word+'. That does not mean a dish is free of it.';
    return out;
  }
  if(/\b(no|not|without|non|free|avoid)\b/.test(s)&&!/additive|gmo|msg|meat free/.test(s)){
    out.say='Search can only find what a dish has, not what it leaves out.';out.more='Try the thing you do want, or ask at the counter: 718-387-5296.';return out;
  }
  var w=s.split(' ');
  for(var i=0;i<w.length;){
    var c=null,n;for(n=Math.min(3,w.length-i);n>0&&!c;n--)c=concept(w.slice(i,i+n).join(' '));
    if(c){n++;tests.push(sense(c));
      if(c[2]==='soft')notes.push('Allergic? The menu does not list every ingredient. Ask at the counter or call 718-387-5296.');else if(c[2])notes.push(c[2]);i+=n;continue}
    var t=w[i++];if(STOP.test(t)||t.length<2)continue;
    (function(t,last){
      var x=new RegExp(' '+t.replace(/[.$%]/g,'\\$&')+(t.length>2?'':' '));
      if(rows.some(re(x))){tests.push(re(x));return}
      /* still typing: "dess" already means dessert */
      var k=last&&t.length>2&&WORDS.filter(function(c){return c.keys.some(function(k){return k.indexOf(t)===0})})[0];
      if(k&&ABSENT.indexOf(' '+t+' ')<0){tests.push(sense(k));return}
      var m=mend(t);
      if(m){mended.push(m);var c=concept(m);tests.push(c?sense(c):re(new RegExp(' '+m)));if(c&&c[2]&&c[2]!=='soft')notes.push(c[2]);return}
      gone.push(t);
    })(t,i===w.length);
  }
  var cw=s.split(' ').filter(function(x){return CATER_HAS[x]});
  if(tests.length)out.list=rows.filter(function(r){return tests.every(function(f){return f(r)})});
  var first=w.filter(function(t){return !STOP.test(t)});
  function score(r){return (r.name.indexOf(' '+s+' ')>=0?4:0)+(first.some(function(t){return r.name.indexOf(' '+t)>=0})?2:0)}
  out.list=out.list.map(function(r,i){return [r,score(r),i]}).sort(function(a,b){return b[1]-a[1]||a[2]-b[2]}).map(function(a){return a[0]});
  if(cw.length){out.cater=true;notes.unshift('We make '+(cw[0]==='catering'||cw[0]==='platter'?'party platters':cw[0]==='tofu'?'tofu nuggets':cw[0]==='dumpling'?'gyoza':cw[0]==='roll'||cw[0]==='maki'?'sushi rolls':cw[0]==='burg'||cw[0]==='hamburg'?'hamburg steak':cw[0])+' for catering orders.')}
  var n=out.list.length;
  gone=gone.map(function(t){return plain(q).split(' ').filter(function(x){return one(x)===t})[0]||t});
  if(gone.length){
    out.say='“'+gone.join(' ')+'” is not on this menu.';
    if(n)notes.unshift('Here is the rest of your search.');else if(!cw.length)notes.push('Try an ingredient, such as salmon or egg, or look through the whole menu.');
  }else if(n) out.say=(n===1?'One dish':n+' dishes')+' for “'+(mended.length?mended.join(' '):asked)+'”';
  else if(tests.length>1) {out.say='Nothing here is all of that: “'+asked+'”.';notes.push('Try one word at a time.')}
  else if(tests.length&&notes.length){out.say=notes.shift()}
  else {out.say='Type a dish or an ingredient, such as salmon.'}
  out.more=notes.filter(function(x,i){return notes.indexOf(x)===i}).slice(0,2).join(' ');
  return out;
}

var form=$('.find'),input=$('input',form),said=$('.said',found),more=$('.more',found),list=$('.dishes',found),wasAt=0,pushed=false;
form.hidden=false;
var labels={};links.forEach(function(a){labels[a.hash.slice(1)]=a.textContent});
var spare=$('#onigiri .plate').cloneNode(true); /* what the plate shows when a search finds nothing */
function dial(s){var a=s.split('718-387-5296');if(a.length<2)return [s];var l=el('a','','718-387-5296');l.href='tel:+17183875296';return [a[0],l,a[1]]}
function draw(r){
  said.replaceChildren.apply(said,dial(r.say));more.replaceChildren.apply(more,dial(r.more));
  if(r.cater){var a=el('a','','See catering');a.href='catering.html';more.append(' ',a)}
  list.style.setProperty('--n',Math.ceil(r.list.length/2)||1);
  list.replaceChildren.apply(list,r.list.map(function(x){
    var c=x.li.cloneNode(true),p=$(':scope > p',c);c.removeAttribute('id');c.classList.remove('on');
    if(!p){p=el('p');$('.top',c).after(p)}
    p.prepend(el('span','from',labels[x.part]+'. '));return c;
  }));
  found.on=null;var f=$('.dish[data-photo]',list)||$('.dish',list);found.classList.toggle('none',!f);$('.plate',found).hidden=!!r.warn;
  if(f){show(f);f.classList.remove('on')}
  else $('.plate',found).replaceChildren.apply($('.plate',found),[].slice.call(spare.cloneNode(true).childNodes));
}
function open(){
  if(!found.hidden)return;
  wasAt=scrollY;found.hidden=false;whole.hidden=true;$('.intro').hidden=true;root.classList.add('searching');
  history.scrollRestoration='manual';history.pushState({find:1},'');pushed=true;look();
}
function close(keep){
  if(found.hidden)return;
  found.hidden=true;whole.hidden=false;$('.intro').hidden=false;root.classList.remove('searching','finding');input.value='';
  if(!keep){var y=wasAt;scrollTo(0,y);requestAnimationFrame(function(){scrollTo(0,y)});setTimeout(function(){scrollTo(0,y);history.scrollRestoration='auto'},80)}look();
}
function leave(){if(pushed){pushed=false;history.back()}else close()}
addEventListener('popstate',function(){pushed=false;close(!!location.hash&&found.hidden)});
input.addEventListener('input',function(){
  var r=find(input.value);
  /* the phone's box stays open while a word is being corrected */
  if(!r){if(!phone.matches)leave();else if(!found.hidden)draw({list:[],say:'Type a dish or an ingredient, such as salmon.',more:''});return}
  open();draw(r);scrollTo(0,0);
});
form.addEventListener('submit',function(ev){ev.preventDefault();input.blur()});
var opener=$('.open',form);
opener.addEventListener('click',function(){root.classList.add('finding');opener.setAttribute('aria-expanded','true');input.focus({preventScroll:true})});
function shut(){root.classList.remove('finding');opener.setAttribute('aria-expanded','false');if(found.hidden){input.value='';if(phone.matches)opener.focus()}else{leave();if(!phone.matches)input.focus({preventScroll:true})}}
$('.shut',form).addEventListener('click',shut);$('.back',found).addEventListener('click',shut);
input.addEventListener('keydown',function(ev){if(ev.key==='Escape')shut()});
names.addEventListener('click',function(ev){var a=ev.target.closest('a');if(a&&!found.hidden){pushed=false;close(true)}});
})();
