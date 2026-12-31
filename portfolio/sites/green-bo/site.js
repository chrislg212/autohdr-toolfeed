(function(){
var D=window.DISHES,by={},root=document.documentElement,$=function(s,e){return (e||document).querySelector(s)},$$=function(s,e){return [].slice.call((e||document).querySelectorAll(s))};
D.forEach(function(d){by[d.id]=d});
var home=$('#home'),wall=$('#wall'),room=$('#room'),rail=$('#rail'),find=$('#find'),list=$('#list'),bag=$('#bag'),ctl=BAG.ctl;
var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
var usd=function(n){return '$'+n.toFixed(2)};
var zi=function(t,c){return '<span class="zi '+(c||'')+' n'+t.length+'" lang="zh-Hant" aria-hidden="true">'+t+'</span>'};
/* the noodle picker's little picture. HEAP: the dishes that also lie, large, on the lettering, as on the first page */
var HEAP={'pork-chop-over-rice':'wall-rice','vegetable-mein-fun':'wall-noodles'};
var panel=function(name){return '<span class="panel"><img src="dish/'+name+'-s.webp" srcset="dish/'+name+'-s.webp 480w, dish/'+name+'.webp 960w" sizes="230px" alt=""></span>'};
var pic=function(d){return d.photo.replace('.jpg','')};
var G=function(k){return GROUPS.find(function(g){return g.key===k})};

/* a dish's name is a button that opens a closer look. Only Add, or + and -, change the order */
var nm=function(d,rest){return '<button type="button" class="nm" data-look="'+d.id+'" aria-haspopup="dialog">'+esc(d.name)+rest+'</button>'};

/* the name, and under it the line that asks: bag.js fills it. Its room is kept, so nothing moves when it speaks */
var tx=function(d,rest){var a=BAG.ask(d.id),p=BAG.pick(d.id);return a||p?'<span class="tx'+(a?' may':'')+(a&&!rest?' bare':'')+'"><span class="tn">'+nm(d,rest)+a+'</span>'+p+'</span>':nm(d,rest)};

/* the wall and the bar, from words.js */
var from=function(g){var p=[];BASES.forEach(function(b){if((g.key==='rice')===/rice$/.test(b[0]))D.forEach(function(d){if(d.section===b[3])p.push(d.price)})});return usd(Math.min.apply(0,p))};
/* a sign without food on the first page: its second character stands where the food would be */
var stair=function(t){return '<span class="zi n2" lang="zh-Hant" aria-hidden="true"><i>'+t.charAt(0)+'</i><i>'+t.charAt(1)+'</i></span>'};
var door=function(g,title){return (g.food||title?zi(g.zh):stair(g.zh))+(g.food?'<img src="food/'+g.food+'.webp" alt="" style="--w:'+(g.size||1)+'"'+(g===GROUPS[0]?' fetchpriority="high"':'')+'>':'')+(title||'<span class="en">'+g.en+(g.over?' <b>from '+from(g)+'</b>':g.with?' <b>'+g.with+'</b>':'')+'</span>')};
wall.innerHTML=GROUPS.map(function(g,i){return '<a class="cell '+(i?i<7?'near':'far':'first')+(g.food?'':' bare')+'" href="#'+g.key+'" data-key="'+g.key+'">'+door(g)+'</a>'}).join('');
rail.innerHTML=GROUPS.map(function(g){return '<a href="#'+g.key+'" data-key="'+g.key+'">'+zi(g.zh)+(g.short||g.en)+'</a>'}).join('');
$('#lunchzi').textContent=LUNCHSIGN.zh;

/* which topping and base each noodle or rice dish is */
var grid={};
BASES.forEach(function(b){D.forEach(function(d){
  if(d.section!==b[3])return;
  var n=d.name.replace(/Shanghai Lo Mein/i,'').replace(/\(No Pork\)/i,'');
  if(/singapore/i.test(n))n='x';
  var k=TOP_ORDER.find(function(k){return TOPS.find(function(t){return t[0]===k})[3].test(n)});
  (grid[k+'/'+b[0]]=grid[k+'/'+b[0]]||[]).push(d);
})});
window.GRID=grid;

function facts(d){var a=[];if(d.pieces)a.push(d.pieces+(d.pieces>1?' pieces':' piece'));if(d.popular)a.push(a.length?'popular':'Popular');if(d.spicy)a.push('<b class="hot">Spicy</b>');return a.length?'<small>'+a.join(', ')+'</small>':''}
/* the everyday name first, then the Chinese one, then the facts */
function second(d){
  var f=facts(d).replace(/^<small>|<\/small>$/g,''),z=NAMES[d.id],a=CALLED[d.id],cn=z?'<span class="cn" lang="zh-Hant">'+z+'</span>':'';
  if(a)return '<small class="aka"><b>'+a+'</b> '+cn+'</small>'+facts(d);
  return z||f?'<small>'+cn+f+'</small>':'';
}
/* behind a door there are two things only: a photographed dish, and a list of names */
var all=function(g){return g.ids||[].concat.apply([],(g.parts||[]).map(function(p){return p.ids}))};
var wideScreen=matchMedia('(min-width:900px)');
var pay=function(d,a){return '<span class="pay"><b class="pr">'+usd(d.price)+'</b>'+(a||'')+ctl(d.id)+'</span></div></li>'};
function shot(d,g){var home=g&&all(g).indexOf(d.id)<0&&GROUPS.slice().reverse().find(function(x){return all(x).indexOf(d.id)>=0}),where=home?'<small>From '+home.en+'</small>':g&&!home&&all(g).indexOf(d.id)<0?'<small>From Noodles</small>':'';return '<li class="shot" data-dish="'+d.id+'"><div class="card"><img src="dish/'+pic(d)+'.webp" srcset="dish/'+pic(d)+'-s.webp 480w, dish/'+pic(d)+'.webp 960w" sizes="(min-width:900px) 40vw, 92vw" width="960" height="720" alt="" loading="lazy">'+nm(d,where||second(d))+pay(d,BAG.ask(d.id))}
function names(ds,wide){return '<li class="names'+(wide?' span':'')+'" style="--n:'+ds.length+'"><ul>'+ds.map(function(d){return '<li data-dish="'+d.id+'"><div class="card">'+tx(d,second(d))+pay(d)}).join('')+'</ul></li>'}
function dishes(g,p){
  var ds=(g.parts?g.parts[p].ids:g.ids).map(function(i){return by[i]}),P=ds.filter(function(d){return d.photo}),N=ds.filter(function(d){return !d.photo});
  var none=!P.length,big=wideScreen.matches,k=Math.ceil(N.length/(big?5:6)),L=[],i,seq=[];
  if(none&&big)return '<ul class="dishes">'+names(N,true)+'</ul>'; /* no photo at all: one large list on the green board */
  for(i=0;i<k;i++)L.push(N.slice(Math.ceil(i*N.length/k),Math.ceil((i+1)*N.length/k)));
  var want=big?k:P.length>1?k+1:k;
  (g.also||[]).forEach(function(id){if(P.length<want&&P.indexOf(by[id])<0)P.push(by[id])});
  if(big){
    /* two columns: a photo beside each list, spare photos in pairs, a last odd list right across */
    var odd=(P.length+k)%2;
    if(k===1&&N.length<4&&P.length>2)while(P.length)seq.push(shot(P.shift(),g));
    for(i=0;P.length&&i<(odd?k-1:k);i++)seq.push(shot(P.shift(),g),names(L.shift()));
    while(P.length)seq.push(shot(P.shift(),g));
    while(L.length)seq.push(names(L.shift(),odd&&!L.length));
  }else{
    var n=P.length;
    for(i=0;i<Math.max(k,1);i++){
      var run=P.splice(0,k?Math.floor(n/k)+(i<n%k?1:0):n).map(function(d){return shot(d,g)});
      if(run.length%2)run[0]=run[0].replace('"shot"','"shot full"');
      seq=seq.concat(none&&L[i]?[names(L[i])].concat(run):run.concat(L[i]?[names(L[i])]:[]));
    }
  }
  return '<ul class="dishes'+(big&&seq.length===2?N.length<4?' two pair':' two':'')+'">'+seq.join('')+'</ul>';
}
function groupView(g,p){
  return '<div class="lead"><div class="cell crown">'+door(g,'<h1 class="en" tabindex="-1">'+g.en+'</h1>')+'</div>'+
    (g.parts?'<div class="parts" role="group" aria-label="Choose a kind">'+g.parts.map(function(x,i){return '<button type="button" data-part="'+i+'" aria-pressed="'+(i===p)+'">'+x.en+'</button>'}).join('')+'</div>':'')+
    (g.say?'<p class="allergy">'+g.say+'</p>':'')+BAG.allergy+'</div><div class="food" id="food">'+dishes(g,p)+'</div>';
}

/* something over something */
var pick={};
var what=function(k){var e=$('#whatis');if(e)e.textContent=B(k)[2].charAt(0).toUpperCase()+B(k)[2].slice(1)+': '+SAID[k]};
room.addEventListener('pointerover',function(e){var b=e.target.closest('[data-base]');if(b&&e.pointerType==='mouse')what(b.dataset.base);else if(pick.base&&$('#whatis'))what(pick.base)});
room.addEventListener('focusin',function(e){var b=e.target.closest('[data-base]');if(b)what(b.dataset.base)});
function overView(){
  var key=function(kind,k,zh,en){return '<button type="button" data-'+kind+'="'+k+'">'+zi(zh)+'<span>'+en+(kind==='base'?'<span class="sr">, '+SAID[k]+'</span>':'')+'</span></button>'};
  return '<h1 tabindex="-1" class="sr">Noodles and rice</h1><div class="square" id="square"></div><div class="answer" id="answer" aria-live="polite"></div>'+
   '<div class="keys tops" role="group" aria-label="On top"><h2>On top<span>Pick one here, and one below.</span></h2><div>'+TOPS.map(function(t){return key('top',t[0],t[1],t[2])}).join('')+'</div></div>'+
   '<div class="keys bases" role="group" aria-label="Underneath"><h2>Underneath<span id="whatis" aria-hidden="true"></span></h2><div>'+BASES.map(function(b){return key('base',b[0],b[1],b[2])}).join('')+'</div></div>'+
   '<p class="also">'+ALSO.map(function(id){var d=by[id];return '<span data-dish="'+id+'"><button type="button" data-look="'+id+'" aria-haspopup="dialog">'+esc(d.name)+'</button> <b>'+usd(d.price)+'</b>'+ctl(id)+'</span>'}).join('')+'</p>'+BAG.allergy;
}
var dim=function(x,off,say){x.classList.toggle('off',off);if(off)x.title=say.charAt(0).toUpperCase()+say.slice(1);else x.removeAttribute('title')};
var T=function(k){return TOPS.find(function(x){return x[0]===k})},B=function(k){return BASES.find(function(x){return x[0]===k})};
function drawOver(why){
  var t=TOPS.find(function(x){return x[0]===pick.top}),b=BASES.find(function(x){return x[0]===pick.base}),ds=grid[pick.top+'/'+pick.base]||[];
  var shot=ds.find(function(d){return d.photo});if(shot)ds=[shot].concat(ds.filter(function(d){return d!==shot}));
  $('#square').innerHTML='<p>'+zi(t[1])+'<span class="en">'+t[2]+'</span></p><p>'+zi(b[1],'morph')+'<span class="en">'+b[2]+'</span></p>'+(shot&&HEAP[pic(shot)]?'<img class="heap" src="food/'+HEAP[pic(shot)]+'.webp" alt="">':'');
  /* the box keeps one size whatever it shows, so the buttons under it never move. More dishes open over the buttons */
  var one=function(d){return '<li data-dish="'+d.id+'"><div class="card">'+(d.photo?panel(pic(d)):'')+nm(d,second(d))+'<b class="pr">'+usd(d.price)+'</b>'+ctl(d.id)+'</div></li>'},more=ds.length-1,moreSay=more+' more '+(more>1?'dishes':'dish')+' like this';
  $('#answer').innerHTML='<ul id="ans">'+one(ds[0])+'</ul><div class="foot">'+(why?'<p class="why">'+why+'</p>':'')+(more?'<button type="button" class="more" aria-expanded="false" data-say="'+moreSay+'">'+moreSay+'</button>':'')+'</div>'+(more?'<ul id="rest" hidden>'+ds.slice(1).map(one).join('')+'</ul>':'');
  what(pick.base);
  BAG.paint(room);
  $$('[data-top]',room).forEach(function(x){x.setAttribute('aria-pressed',x.dataset.top===pick.top);dim(x,!grid[x.dataset.top+'/'+pick.base],'changes what is underneath')});
  $$('[data-base]',room).forEach(function(x){x.setAttribute('aria-pressed',x.dataset.base===pick.base);dim(x,!grid[pick.top+'/'+x.dataset.base],'changes what is on top')});
}

/* addresses: #sweet, #seafood/fish, #noodles/beef-ricecake, #lunch, #list, #list-soups, #order, #done */
function read(){
  var h=decodeURIComponent(location.hash.slice(1)),a=h.split('/'),k=a[0];
  if(/^list/.test(k))return {view:'list',key:'list',at:k};
  if(k==='lunch')return {view:'lunch',key:k};
  if(k==='order'||k==='done')return {view:k,key:k};
  var g=G(k);if(!g)return {view:'home',key:'',at:k==='visit'?k:''};
  if(g.over){var t=(a[1]||'').split('-');return {view:'over',key:k,g:g,pick:grid[t.join('/')]?t:g.over}}
  return {view:'group',key:k,g:g,part:g.parts?Math.max(0,g.parts.findIndex(function(p){return p.key===a[1]})):0};
}
var note=function(h){history.replaceState(history.state,'','#'+h)};
function show(r){
  root.dataset.view=r.view;root.classList.remove('deep');
  home.hidden=r.view!=='home';room.hidden=!/group|over|lunch/.test(r.view);list.hidden=r.view!=='list';bag.hidden=!/order|done/.test(r.view);
  if(r.view==='list')$('#full').setAttribute('aria-current','page');else $('#full').removeAttribute('aria-current');
  $$('a',rail).forEach(function(a){if(a.dataset.key===r.key){a.setAttribute('aria-current','page');rail.scrollLeft=a.offsetLeft-rail.offsetLeft-(rail.clientWidth-a.offsetWidth)/2}else a.removeAttribute('aria-current')});
  room.className=r.view==='lunch'?'group lunch':r.view+(r.g&&!r.g.food?' board':'');
  if(r.view==='group'){room.innerHTML=groupView(r.g,r.part);BAG.paint(room)}
  else if(r.view==='over'){room.innerHTML=overView();pick={top:r.pick[0],base:r.pick[1]};drawOver()}
  else if(r.view==='lunch')room.innerHTML=BAG.lunch();
  else room.innerHTML='';
  BAG.show(r.view);
  if(r.view==='list'&&spots)follow();
  document.title='Sample design: '+(r.g?r.g.en+' at ':r.view==='lunch'?'Lunch special at ':r.view==='list'?'Full menu at ':/order|done/.test(r.view)?'Your order at ':'')+'Deluxe Green Bo, 66 Bayard Street';
  
}
/* lastY: where people were on the first page. Main page brings them back there, also after a refresh. aimed: read at the press, before the browser moves the page */
var lastY=0,aimed=null,left=null,mouse=false,now=null,keyed=-1e4;try{lastY=+sessionStorage.getItem('at')||0}catch(e){}
/* movement is in motion.js. If it is missing or breaks, the page has already changed and stays as it is */
function move(f){var M=window.MOVE;if(!M||M.calm.matches)return;try{f(M)}catch(e){try{M.settle()}catch(x){}}}
addEventListener('keydown',function(){keyed=performance.now()},true);addEventListener('pointerdown',function(){keyed=-1e4},true);
function go(){
  var r=read(),was=now,start=null,tile=null;now=r.key;
  if(was===r.key&&was!==null){if(r.at)land(r);else if(r.view==='home')scrollTo(0,0);else if(r.view!=='list'){move(function(M){M.settle()});show(r)}mouse=false;return}
  var cell=was===null?null:r.key?(was?null:wall.querySelector('[data-key="'+r.key+'"]')):wall.querySelector('[data-key="'+was+'"]');
  /* nothing started from the keyboard glides */
  if(cell&&!r.at&&!$('i',cell)&&performance.now()-keyed>600)move(function(M){
    var e=r.key?cell.querySelector('.zi'):room.querySelector('.morph,.crown .zi'),zh=cell.querySelector('.zi').textContent;
    if(e){start=M.glyph(e,zh);start.zh=zh;tile=cell.getBoundingClientRect()}
  });
  move(function(M){M.settle()});
  if(r.key&&was===''){lastY=aimed===null?scrollY:aimed;try{sessionStorage.setItem('at',lastY)}catch(e){}}aimed=null;
  /* leaving for the order remembers the place, and coming back returns to it */
  var paper=/^(order|done)$/,y=r.key||was===null?0:lastY,home2=paper.test(was||'')&&left&&left.key===r.key;
  if(paper.test(r.key)&&!paper.test(was||'')&&was!==null)left={key:was,y:scrollY,hash:oldHash};
  if(home2)y=left.y;
  show(r);if(r.at&&!home2)land(r);else scrollTo(0,y);
  var f=r.key?(mouse||was===null?null:$$('h1',r.view==='list'?list:bag.hidden?room:bag).filter(function(e){return e.getClientRects().length})[0]):was?wall.querySelector('[data-key="'+was+'"]'):null;if(f)f.focus({preventScroll:true});
  if(start)move(function(M){if(r.key)M.open(start,tile,room);else M.close(start,cell)});
  mouse=false;
}
function land(r){var e=document.getElementById(r.at);if(e&&e.tagName==='DETAILS')e.open=true;if(e&&e!==list)e.scrollIntoView();else scrollTo(0,0)}
var oldHash=location.hash;addEventListener('hashchange',function(){go();oldHash=location.hash});
BAG.back=function(){return left&&left.hash||'#'};
document.addEventListener('click',function(e){
  var x=function(s){return e.target.closest(s)},p=x('[data-part]'),t=x('[data-top]'),b=x('[data-base]'),m=x('.more');
  if(x('a[href^="#"]')){aimed=now===''?scrollY:null;if(e.detail>0)mouse=true}
  if(p){var g=G(now);$$('button',p.parentNode).forEach(function(y){y.setAttribute('aria-pressed',y===p)});move(function(M){M.settle()});$('#food').innerHTML=dishes(g,+p.dataset.part);BAG.paint(room);note(now+'/'+g.parts[p.dataset.part].key)}
  var R=$('#rest'),M1=R&&$('.more',room),fold2=function(shut){R.hidden=shut;M1.setAttribute('aria-expanded',!shut);M1.textContent=shut?M1.dataset.say:'Show fewer'};
  if(m){fold2(!R.hidden);if(!R.hidden&&!e.detail)$('.nm',R).focus()}else if(R&&!R.hidden&&!x('#rest,#dish'))fold2(true);
  if(t||b){
    var was=pick.top,wasb=pick.base,why='',rice=/rice$/.test(pick.base);
    if(t)pick.top=t.dataset.top;else pick.base=b.dataset.base;
    if(!grid[pick.top+'/'+pick.base]){
      if(t){pick.base=BASES.map(function(y){return y[0]}).filter(function(y){return grid[pick.top+'/'+y]}).sort(function(y,z){return (/rice$/.test(z)===rice)-(/rice$/.test(y)===rice)})[0];why='Not made with '+B(wasb)[2]+'. Showing '+B(pick.base)[2]+'.'}
      else{pick.top=TOPS.map(function(y){return y[0]}).filter(function(y){return grid[y+'/'+pick.base]})[0];why='Not made with '+T(was)[2].toLowerCase()+' on top. Showing '+T(pick.top)[2].toLowerCase()+'.'}
    }
    var drew=false,draw=function(){drew=true;drawOver(why)};if(e.detail)move(function(M){M.swap($('#square'),$('#answer'),draw)});else move(function(M){M.settle()});if(!drew)draw();note(now+'/'+pick.top+'-'+pick.base)}
  if(x('[data-find]')){if(now==='list')$('#lq').focus();else ask()}
  if(x('[data-look],[data-lunchlook]'))closer(x('[data-look],[data-lunchlook]'));
  if(x('[data-shut]')||e.target===dish)dish.close();
  if(x('#dish a[href^="#"]')){e.preventDefault();location.replace(x('#dish a[href^="#"]').hash);dish.close();if(find.open)find.close();return}
  if(x('[data-close]')||e.target===find)find.close();
  if(x('#find a[href^="#"]')){e.preventDefault();location.replace(x('#find a[href^="#"]').hash);find.close()}
});

/* a closer look at one dish: a big photo, or its name brushed large, and everything the menu says about it.
   It opens over whatever people were reading, and Close, Escape, Back or a click outside returns there */
var dish=$('#dish');
var LARGE=function(z){var k=z.length<4?z.length:Math.ceil(z.length/2),r=[z.slice(0,k),z.slice(k)].filter(Boolean);return '<span class="zi" lang="zh-Hant" style="--k:'+Math.max(k,1.25)+'">'+r.join('<br>')+'</span>'};
function closer(b){
  if(dish.open)return;
  var name=b.dataset.lunchlook,same=name&&LUNCHSIGN.same[name],d=by[name?53807000+same:b.dataset.look],z=d&&NAMES[d.id],p=d&&d.photo;
  var sign=name?LUNCHSIGN.zh:BAG.sign(d.id),img=(b.closest('.card')||b).querySelector('img'),box=(img||b).getBoundingClientRect();
  dish.className=p?'':'word';
  dish.innerHTML='<div class="big">'+(p?'<img src="dish/'+pic(d)+'.webp" width="960" height="720" alt="">':LARGE(z||sign))+'</div>'+
    '<div class="about"><h2 id="dish-h" tabindex="-1" autofocus>'+esc(name||d.name)+'</h2>'+
    (d&&CALLED[d.id]?'<p class="aka"><b>'+CALLED[d.id]+'</b></p>':'')+(p&&z?'<p><span class="cn" lang="zh-Hant">'+z+'</span></p>':'')+
    (name?'<p>One of the 3 dishes in the lunch special. Soup and rice included.</p>':facts(d).replace(/small>/g,'p>'))+
    BAG.about(d,name)+(p?'':'<p class="soft">There is no photo of this dish.</p>')+
    '<p class="allergy">The menu does not list ingredients. For allergies or a question, call <a href="tel:2126252359">(212) 625-2359</a> before you order.</p>'+
    '<button type="button" class="shut" data-shut>Close</button></div>';
  BAG.fresh(name);
  history.pushState({look:1},'');dish.showModal();
  if(performance.now()-keyed>600)move(function(M){M.look(dish,box)});
}
dish.addEventListener('close',function(){dish.innerHTML='';if(history.state&&history.state.look)history.back()});

/* typing: the words people use, not only the words on the menu */
var q=$('#q'),hits=$('#out'),said=$('#said');
function ask(){if(find.open)return;history.pushState({find:1},'');find.showModal();q.value='';every=false;look();q.focus()}
addEventListener('popstate',function(){
  var s=history.state||{};
  if(dish.open&&!s.look)dish.close();
  if(find.open&&!s.find&&!s.look)find.close();
});
find.addEventListener('close',function(){if(history.state&&history.state.find)history.back()});
function search(s){
  if(!s.trim())return null;
  var r=findDishes(s,D);
  if(!r.results.length&&/[\u3400-\u9fff]/.test(s))r.results=D.filter(function(d){return NAMES[d.id]&&s.trim().split('').every(function(c){return NAMES[d.id].indexOf(c)>=0})});
  if(r.results.length&&/^No dish matches/.test(r.note||''))r.note=null;
  return r;
}
window.SHOT=function(id){return shot(by[id])};
window.SEARCH=function(s){return search(s).results};
var every=false; /* the first 10 finds, or all of them once asked */
function look(){
  var r=search(q.value),n=r?r.results.length:0,l=r?every?r.results:r.results.slice(0,10):D.filter(function(d){return d.popular}).slice(0,8);
  said.textContent=!r?'Popular here':[r.suggestion?'Showing results for “'+r.suggestion+'”.':'',r.note||'',n>10&&!every?'The first 10 of '+n+'. Another word narrows it.':n?n+(n===1?' dish.':' dishes.'):''].filter(Boolean).join(' ');
  hits.innerHTML=l.map(function(d){var z=BAG.sign(d.id);
    return '<li data-dish="'+d.id+'"><div class="card"><span class="th">'+(d.photo?'<img src="dish/'+pic(d)+'-s.webp" alt="">':zi(z))+'</span>'+tx(d,second(d))+'<b class="pr">'+usd(d.price)+'</b>'+ctl(d.id)+'</div></li>'}).join('')+(n>10&&!every?'<li><button type="button" class="line" data-every>Show all '+n+'</button></li>':'');
  /* the lunch special is not a dish, so the search would never find it */
  if(/^\s*(lunch|午餐)/i.test(q.value))hits.insertAdjacentHTML('afterbegin','<li><a class="line" href="#lunch">Lunch special, any 3 dishes for $26.95</a></li>');
  BAG.paint(find);
}
q.addEventListener('input',function(){every=false;look()});
hits.addEventListener('click',function(e){if(!e.target.closest('[data-every]'))return;every=true;look();var b=$$('.nm',hits)[10];if(b&&!e.detail)b.focus({preventScroll:true})});
document.addEventListener('keydown',function(e){if(e.key==='/'&&!find.open&&!dish.open&&bag.hidden&&!/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)){e.preventDefault();if(now==='list')$('#lq').focus();else ask()}});

/* the full menu: every row can be added, one box narrows it, and the section names follow the page */
$$('li[data-dish]',list).forEach(function(li){var id=li.dataset.dish,n=$('.nm',li);li.innerHTML='<div class="card">'+tx(by[id],n.innerHTML.replace(/^[^<]*/,''))+$('.pr',li).outerHTML+ctl(id)+'</div>'});
BAG.paint(list);
var lq=$('#lq'),found=$('#found'),lsaid=$('#lsaid'),held=null,cols=$('.cols',list),jump=$('.jump',list);
function narrow(){
  var r=search(lq.value),n=r?r.results.length:0;
  cols.hidden=!!r;found.hidden=lsaid.hidden=!r;held=null;if(r)marks.forEach(function(a){a.removeAttribute('aria-current')});
  if(!r){found.innerHTML='';follow();return}
  lsaid.textContent=[r.suggestion?'Showing results for “'+r.suggestion+'”.':'',r.note||'',n?n+(n===1?' dish':' dishes'):''].filter(Boolean).join(' ');
  found.innerHTML=r.results.map(function(d){return '<li data-dish="'+d.id+'"><div class="card">'+tx(d,second(d))+'<b class="pr">'+usd(d.price)+'</b>'+ctl(d.id)+'</div></li>'}).join('');
  BAG.paint(found);if($('.all').getBoundingClientRect().top<0)scrollTo(0,list.offsetTop);
}
var whole=function(){if(lq.value){lq.value='';narrow()}};
lq.addEventListener('input',narrow);lq.addEventListener('keydown',function(e){if(e.key==='Escape')whole()});
jump.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;whole();if(a.hash===location.hash)land({at:a.hash.slice(1)});held=marks.indexOf(a);follow()});
/* the section that was pressed stays marked, even near the end of the page, until people scroll on */
['wheel','keydown','touchmove'].forEach(function(n){addEventListener(n,function(e){if(e.key!=='Enter')held=null},{passive:true})});
var marks=$$('a',jump),spots=$$('details',list);
function follow(){
  if(list.hidden||cols.hidden)return;var on=0;spots.forEach(function(s,i){if(s.getBoundingClientRect().top<140)on=i});
  if(innerHeight+scrollY>root.scrollHeight-4)on=spots.length-1;
  if(held!==null)on=held;
  marks.forEach(function(a,i){if(i===on)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',follow,{passive:true});

/* open or closed, always in New York time */
var close=[1320,1320,1320,1320,1320,1350,1350];
function tick(){
  var p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).forEach(function(x){p[x.type]=x.value});
  var d=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday),m=p.hour*60+ +p.minute,on=m>=660&&m<close[d];
  $$('[data-open]').forEach(function(e){e.textContent=on?'Open until '+(close[d]===1350?'10:30':'10:00')+' pm':m<660?'Closed, opens 11:00 am':'Closed until 11:00 am'});
  BAG.tick();
}
/* the full list: section names first on a phone, everything open on a computer */
function fold(){$$('details',list).forEach(function(d){d.open=wideScreen.matches})}
fold();wideScreen.addEventListener('change',function(){fold();var r=read();if(r.view==='group'){move(function(M){M.settle()});show(r)}});
try{tick();setInterval(tick,20000)}catch(e){}
go();
/* the first look at the wall in this visit, and only when nobody asked for a section */
var first=true;try{first=!sessionStorage.getItem('seen');sessionStorage.setItem('seen','1')}catch(e){}
if(first&&!location.hash)move(function(M){M.arrive(wall)});
})();
