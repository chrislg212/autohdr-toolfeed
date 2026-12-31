/* ORDERING, the part people see. The rules, the money and the times are in order.js; nothing is worked out here.
   about:  what the closer look at a dish says about price and choices, with its own Add button.
   ctl:    the Add button beside every dish, which becomes  - 1 +  once the dish is in the order.
   ask:    the line under a dish's name. It is where a size or a meat is chosen, and where rice is offered, once in an order.
           The room for it is always there, so nothing on the page moves when it speaks, and nothing ever lies on top of the food.
   lunch:  choosing 3 dishes for the lunch special.
   order:  one page. The dishes and the money on the left; how, when, who and how to pay on the right.
   done:   the last screen. */
(function(){
var O=window.Order,by={},$=function(s,e){return (e||document).querySelector(s)},$$=function(s,e){return [].slice.call((e||document).querySelectorAll(s))};
DISHES.forEach(function(d){by[d.id]=d});
var esc=function(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};
var B=window.BAG={},bag=$('#bag'),find=$('#find'),dish=$('#dish'),bar=$('.bar'),room=$('#room');
var PHONE='<a href="tel:2126252359">(212) 625-2359</a>',MAP='https://www.google.com/maps/dir/?api=1&amp;destination=66%20Bayard%20St%2C%20New%20York%2C%20NY%2010013';
/* the window on top of the page, if there is one */
var top=function(){return dish.open?dish:find.open?find:null};
B.allergy='<p class="allergy">Allergies? Please call '+PHONE+' before you order.</p>';
/* the same message twice in a row must still be spoken */
var tell=function(s){var t=$('#tell');t.textContent='';setTimeout(function(){t.textContent=s},60)};
var line=function(id){return O.lines().filter(function(l){return l.id===id})[0]};

/* the sign a dish stands behind, for dishes without a photo */
B.sign=function(id){
  var d=by[id],z='飯';
  GROUPS.forEach(function(g){if((g.ids||[].concat.apply([],(g.parts||[]).map(function(p){return p.ids}))).indexOf(id)>=0)z=g.zh});
  BASES.forEach(function(b){if(d&&d.section===b[3])z=/rice$/.test(b[0])?'飯':'麵'});
  return z;
};
var zi=function(t){return '<span class="zi n'+t.length+'" lang="zh-Hant" aria-hidden="true">'+t+'</span>'};
var thumb=function(id){var d=by[id];return '<span class="th">'+(d&&d.photo?'<img src="dish/'+d.photo.replace('.jpg','')+'-s.webp" alt="">':zi(d?B.sign(id):LUNCHSIGN.zh))+'</span>'};

/* ---------- the button beside a dish ---------- */
var stepper=function(name){return '<span class="step"><button type="button" class="less" aria-label="One less '+esc(name)+'">&minus;</button><b class="n"></b><button type="button" class="more1" aria-label="One more '+esc(name)+'">+</button></span>'};
B.ctl=function(id){var n=by[id].name;return '<span class="ctl" data-ctl="'+id+'"><button type="button" class="add" aria-label="Add '+esc(n)+'">Add</button>'+stepper(n)+'</span>'};
/* shows n, and keeps the keyboard where it was when Add turns into - 1 + and back */
function set(c,n){
  var had=c.classList.contains('in'),f=c.contains(document.activeElement);
  if(c.dataset.n!==String(n)){c.dataset.n=n;c.classList.toggle('in',n>0);$('.n',c).textContent=n||''}
  if(f&&had!==n>0)$(n?'.more1':'.add',c).focus({preventScroll:true});
}
B.paint=function(root){$$('[data-ctl]',root).forEach(function(c){var n=O.qtyOf(c.dataset.ctl);set(c,n);$('.more1',c).setAttribute('aria-disabled',n>=O.RULES.maxQty)});asks(root)};
/* a hurried hand presses twice. What the first press put under the pointer is never pressed by the second */
var fresh=0,at={},once=function(e){fresh=performance.now();at={x:e.clientX,y:e.clientY}};
addEventListener('click',function(e){if(e.detail&&performance.now()-fresh<450&&Math.abs(e.clientX-at.x)<14&&Math.abs(e.clientY-at.y)<14){e.preventDefault();e.stopPropagation()}},true);
document.addEventListener('click',function(e){
  var c=e.target.closest('[data-ctl]'),b=e.target.closest('button');if(!c||!b)return;
  var id=c.dataset.ctl;
  if(b.className==='less'){O.takeOne(id);var n=O.qtyOf(id);tell(n?n+' '+by[id].name:by[id].name+' taken out');return}
  if(b.className==='add')once(e);
  var r=O.add(id,{options:usual(id)});
  if(!r.ok)return tell(r.message);
  added(r.lineId);fly(e,c,id);
});
function fly(e,from,id){
  if(!e.detail||dish.open||!window.MOVE||!MOVE.drop||MOVE.calm.matches)return; /* in the closer look the button itself shows it */
  try{MOVE.drop(from,$('[data-bag]',find.open?find:bar),thumb(id))}catch(x){}
}

/* ---------- the clock, every 20 seconds ---------- */
B.tick=function(){
  var s=O.status(),b=$('#band'),z=O.times().zoneNote,late=s.open&&!O.times().asap.available,h=late?'<b>The kitchen is about to close.</b> You can still order ahead for another day.':s.open?'':'<b>'+esc(s.message.replace('Closed now.','We are closed now.'))+(z?', New York time':'')+'.</b> You can choose now and order ahead.';
  if(b.dataset.h!==h){b.innerHTML=h;b.dataset.h=h}b.hidden=!h;document.documentElement.classList.toggle('closed',!!h);
  say('#zone',z);count();draw();
};

/* ---------- the red button ---------- */
function count(){
  var n=O.count(),t=O.totals();
  $$('[data-bag]').forEach(function(a){a.innerHTML='<span>Your order</span>'+(n?'<small>'+n+(n===1?' item, ':' items, ')+t.foodText+'</small>':O.status().open?'':'<small>Closed, order ahead</small>');if(dish.contains(a))a.classList.toggle('wait',!O.qtyOf($('.ctl',dish).dataset.ctl))});
}

/* ---------- the line under a dish's name ---------- */
/* the ordering site's own names for a choice, in plain words */
var ASK={'Size':'Which size?','Meat':'Which meat?'},NAME={'Choose Rice':'White rice'};
var SHORT={'White Rice (Sm)':'Small','White Rice (Lg)':'Large','Dark Meat':'Dark','White Meat':'White'};
var LONG={'Dark Meat':'dark meat','White Meat':'white meat','White Rice (Sm)':'with small white rice','White Rice (Lg)':'with large white rice'};
var plain=function(c){return LONG[c]||c.charAt(0).toLowerCase()+c.slice(1)},plus=function(t){return '+'+t.replace(/^\+/,'')};
var chosen=function(l,g){var v=l.options&&l.options[g];return Array.isArray(v)?v[0]:v};
var of=function(id){return O.lines().filter(function(l){return l.kind==='dish'&&l.dishId===id})};
var must=function(id){return O.dish(id).groups.filter(function(g){return g.required})[0]};
/* a size or a meat is chosen before Add or after it. want = what the next one will be; it starts with the one at the menu price */
var want={},usual=function(id){var o={},g=must(id);if(g)o[g.name]=want[id]||g.choices[0].name;return o};
/* Rice. The restaurant sells it as a dish of its own, so here it is one: a bowl beside the food, with its own row in the order.
   It is offered once in an order, on the first dish that comes without it. After that only the order page says so */
var RICE='Choose Rice',BOWL='53807257',SIZES=must(BOWL).choices,bowl=O.dish(BOWL).cents;
var cost=function(c){return O.money(bowl+c.cents)};
var bare=function(id){return O.dish(id).groups.some(function(g){return g.name===RICE})};
var hasRice=function(){return O.lines().some(function(l){return l.kind==='lunch'||l.dishId===BOWL||/^(Over|Fried) Rice$/.test(by[l.dishId].section)||chosen(l,RICE)})};
var offered=false;try{offered=!!sessionStorage.getItem('rice')}catch(x){}
addEventListener('hashchange',function(){if(offer){offer=null;asks(document)}});
var offer=null; /* {id: the dish it stands on, size: once it was taken} */
var remember=function(v){offered=v;try{v?sessionStorage.setItem('rice','1'):sessionStorage.removeItem('rice')}catch(x){}};
function addRice(size){var r=O.add(BOWL,{options:{Size:size}});if(r.ok){remember(true);tell(size+' rice added. '+O.totals().foodText)}return r}

/* w = the words when there is room, s = the short ones for a narrow column.
   The empty line: a photo has it beside its Add button, everything else under the name. big = in the closer look */
B.ask=function(id){return bare(id)?'<span class="rice-ask" data-ask="'+id+'"></span>':''};
B.pick=function(id,big){
  var g=must(id);if(!g)return '';
  return '<span class="rice-ask choice" data-pick="'+id+'" role="group" aria-label="'+esc(ASK[g.name])+'">'+(big?'<b>'+esc(ASK[g.name])+'</b>':'')+
    g.choices.map(function(c){return '<button type="button" data-v="'+esc(c.name)+'"><i></i>'+esc(big?c.name:SHORT[c.name]||c.name)+(c.cents?' '+plus(c.text):'')+'</button>'}).join('')+'</span>';
};
function say1(id,big){
  var on=offer&&offer.id===id;
  if(on&&offer.size)return '<b class="w">'+offer.size+' rice added</b><button type="button" class="undo" data-unrice>Undo<span class="s"> rice</span></button>';
  if(!O.qtyOf(id)||hasRice())return '';
  if(big)return '<b>Add rice?</b>'+SIZES.map(function(c){return '<button type="button" data-rice="'+c.name+'">'+c.name+', '+cost(c)+'</button>'}).join('');
  return on?'<button type="button" data-rice="Small" aria-label="Add small rice, '+cost(SIZES[0])+'"><span class="w">Add small rice, </span><span class="s">Rice, </span>'+cost(SIZES[0])+'</button>':'';
}
function asks(root){
  $$('[data-ask]',root).forEach(function(e){
    var h=say1(e.dataset.ask,dish.contains(e));if((e.dataset.h||'')===h)return;
    var f=e.contains(document.activeElement);e.innerHTML=h;e.dataset.h=h;e.parentNode.classList.toggle('asking',!!h);
    if(f){var x=$('button',e)||$('[data-ctl] .more1',e.closest('.card,#dish'));if(x)x.focus({preventScroll:true})}
  });
  /* one portion: the chosen one is green. More than one: each choice says how many there are */
  $$('[data-pick]',root).forEach(function(e){
    var id=e.dataset.pick,g=must(id),n={},all=0;of(id).forEach(function(l){n[chosen(l,g.name)]=(n[chosen(l,g.name)]||0)+l.qty;all+=l.qty});
    /* the price beside it follows the choice. With both kinds in the order it is the menu's own price again */
    var kinds=Object.keys(n),c1=g.choices.filter(function(c){return c.name===(kinds.length===1?kinds[0]:kinds.length?g.choices[0].name:usual(id)[g.name])})[0],pr=$('.pr',e.closest('.card,#dish'));
    if(pr)pr.textContent=O.money(O.dish(id).cents+(c1?c1.cents:0));
    $$('button',e).forEach(function(b){var v=b.dataset.v,k=n[v]||0;b.setAttribute('aria-pressed',all?k>0:v===usual(id)[g.name]);$('i',b).textContent=all>1&&k?k+' ':''});
  });
}
document.addEventListener('click',function(e){
  var b=e.target.closest('.rice-ask button'),x;if(!b)return;once(e);
  if(b.dataset.rice){var a=b.closest('[data-ask]');if(a)offer={id:a.dataset.ask,size:b.dataset.rice};if(!addRice(b.dataset.rice).ok&&a)offer.size='';B.paint(document);
    if(a){if(!bag.contains(b))fly(e,a,BOWL)}else if(!e.detail){x=$$('#lines .more1').pop();if(x)x.focus()}}
  else if('unrice' in b.dataset){x=of(BOWL).filter(function(l){return chosen(l,'Size')===offer.size}).pop();offer.size='';if(x)O.setQty(x.id,x.qty-1);tell('Rice taken out');B.paint(document)}
  else if(x=b.closest('[data-pick]')){
    var id=x.dataset.pick,g=must(id).name,l=of(id).filter(function(l){return chosen(l,g)!==b.dataset.v}).pop();want[id]=b.dataset.v;
    if(l){var v=Object.assign({},l.options);v[g]=b.dataset.v;choose(l,v)}
    asks(document);tell(by[id].name+', '+plain(b.dataset.v)+(O.count()?'. '+O.totals().foodText:''));
  }
});
/* a new choice for one portion. When the row holds more than one, that one gets its own row */
function choose(l,v){
  var same=function(o){return JSON.stringify(O.dish(l.dishId).groups.map(function(g){return (o||{})[g.name]||''}))},r;
  if(same(l.options)===same(v))return l.id;
  if(l.qty>1){O.setQty(l.id,l.qty-1);r=O.add(l.dishId,{options:v,note:l.note});return r.lineId||l.id}
  var twin=O.lines().filter(function(x){return x.id!==l.id&&x.dishId===l.dishId&&x.note===l.note&&same(x.options)===same(v)&&!x.atLimit})[0];
  if(twin){O.setQty(twin.id,twin.qty+1);O.remove(l.id);return twin.id}
  r=O.setOptions(l.id,v);return r.lineId||l.id;
}
/* another day always has its date: "tomorrow, Thursday, December 24" */
var DATE=function(d){return new Intl.DateTimeFormat('en-US',{weekday:'long',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))};
var when=function(d,s){return (d.label==='Today'?'today':d.label==='Tomorrow'?'tomorrow, '+DATE(d.date):DATE(d.date))+', '+s.label};
function added(lineId){
  var l=line(lineId),now;if(!l)return;
  now=!offered&&bare(l.dishId)&&!hasRice();if(now){offer={id:l.dishId};remember(true)}
  asks(document);
  tell(l.name+' added. '+O.count()+' in your order, '+O.totals().foodText+'.'+(now?' It comes without rice. The button before this one adds a small rice.':''));
}

/* ---------- the closer look ---------- */
B.about=function(d,lunch){
  var go='<a class="order wait" href="#order" data-bag></a>';
  if(lunch)return '<p class="cost"><b class="pr">'+LF.text+'</b> <span>for any 3</span></p><div class="buy" data-lunch="'+esc(lunch)+'"><span class="ctl"><button type="button" class="add"></button>'+stepper(lunch)+'</span></div>';
  return (bare(d.id)?'<p>Comes without rice.</p>':'')+B.pick(d.id,true)+
    '<p class="cost"><b class="pr">$'+d.price.toFixed(2)+'</b></p><div class="buy">'+B.ctl(d.id)+go+'</div>'+B.ask(d.id);
};
B.fresh=function(lunch){if(lunch)tray();else{B.paint(dish);count()}};

/* ---------- lunch: any 3 ---------- */
var picks=[];try{picks=(JSON.parse(sessionStorage.getItem('lunch'))||[]).filter(function(n){return LUNCHSIGN.groups.some(function(g){return g.d.indexOf(n)>=0})})}catch(x){}
var editing=null,LF=O.lunch(),lunchIn=null; /* lunchIn: the lunch that was just added, until the next dish is chosen */
B.lunch=function(){
  return '<div class="lead">'+zi(LUNCHSIGN.zh)+'<div><h1 tabindex="-1">Lunch special, '+LF.text+'</h1><p>Any 3 dishes, soup and rice included. Every day from 11:00 am to 3:30 pm.'+(O.lunch().servedNow||!O.status().open?'':' <b>Order now for a later lunch.</b>')+'</p><div class="tray" id="tray"></div></div></div><div class="food lunches">'+B.allergy+
    LUNCHSIGN.groups.map(function(g){return '<section>'+(g.food?'<img src="dish/'+g.food+'.webp" width="960" height="720" alt="" loading="lazy">':'')+'<h2>'+g.en+'</h2><ul>'+g.d.map(function(n){return '<li><div class="card" data-lunch="'+esc(n)+'"><button type="button" class="nm" data-lunchlook="'+esc(n)+'" aria-haspopup="dialog">'+esc(n)+'</button><span class="ctl"><button type="button" class="add"></button>'+stepper(n)+'</span></div></li>'}).join('')+'</ul></section>'}).join('')+'</div>';
};
function tray(){
  if(!editing)try{sessionStorage.setItem('lunch',JSON.stringify(picks))}catch(x){} /* half a lunch survives a refresh */
  var t=$('#tray'),n=picks.length,left=3-n,slots='',i;if(n||lunchIn&&!line(lunchIn))lunchIn=null;if(!t)return;
  for(i=0;i<Math.max(3,n);i++)slots+='<li'+(picks[i]?'':' class="empty"')+'><span>'+(picks[i]?esc(picks[i])+(i>2?' <small>Extra, '+plus(LF.extraText)+'</small>':''):'Dish '+(i+1))+'</span>'+(picks[i]?'<button type="button" data-out="'+i+'" aria-label="Take out '+esc(picks[i])+'">Remove</button>':'')+'</li>';
  var was=$('ol',t)?$('ol',t).children.length:0;
  t.innerHTML='<ol>'+slots+'</ol>'+(lunchIn?'<p class="whole"><b>Lunch special added.</b> <button type="button" data-unlunch>Undo</button></p>':left>0?'':'<p class="whole"><b>'+(n>3?'Lunch with '+(n-3)+' extra '+(n>4?'dishes':'dish')+'.':'That is your 3.')+'</b> '+(n>3?'One more':'One extra dish')+' would be '+LF.extraText.replace(/^\+/,'')+' more.</p>')+'<button type="button" class="btn" data-lunchadd'+(left>0?' aria-disabled="true"':'')+'>'+(left>0?'Choose '+left+(n?' more':' dishes'):(editing?'Save lunch, ':'Add lunch, ')+O.money(LF.cents+Math.max(0,n-3)*LF.extraCents))+'</button>';
  if(n>was)$('ol',t).scrollTop=9999;
  $$('[data-lunch]').forEach(function(c){ /* the list, and the closer look when it is open */
    var name=c.dataset.lunch,w=$('.ctl',c),a=$('.add',w),say=left>0?'Choose':'Extra dish';
    set(w,picks.filter(function(x){return x===name}).length);
    room.classList.toggle('full3',left<=0);
    if(a.textContent!==say){a.textContent=say;a.setAttribute('aria-label',left>0?'Choose '+name:'Add '+name+' as an extra dish, '+LF.extraText.replace(/^\+/,'')+' more')}
  });
}
document.addEventListener('click',function(e){
  var x=function(s){return e.target.closest(s)},c=x('[data-lunch]'),b=x('button'),o=x('[data-out]');if(!b)return;
  if(c){
    if(b.className==='less')picks.splice(picks.lastIndexOf(c.dataset.lunch),1);
    else{if(b.className==='add')once(e);picks.push(c.dataset.lunch)}
    tray();var m=3-picks.length;tell(m>0?m+' more to choose':picks.length===3?'All 3 chosen':picks.length+' dishes');
  }
  if(o){picks.splice(+o.dataset.out,1);tray();if(!e.detail)$('#tray button').focus()}
  if('unlunch' in b.dataset){var was=line(lunchIn);if(was){picks=was.picks.concat(was.extras);O.setQty(was.id,was.qty-1);tell('Lunch special taken out. Your dishes are still chosen.')}lunchIn=null;tray();if(!e.detail)$('#tray [data-lunchadd]').focus();return}
  if('lunchadd' in b.dataset){
    if(picks.length<3){tell('Choose '+(3-picks.length)+' more');return}
    var v={picks:picks.slice(0,3),extras:picks.slice(3)};
    if(editing&&line(editing)){O.setLunch(editing,v);picks=[];editing=null;location.hash='order';return}
    once(e);var r=O.addLunch(v);if(!r.ok)return tell(r.message);
    fly(e,b,null);picks=[];lunchIn=r.lineId;tray();tell('Lunch special added. '+O.count()+' in your order, '+O.totals().foodText);if(!e.detail)$('#tray [data-unlunch]').focus();
  }
});

/* ---------- the order page ---------- */
var FIELDS=['street','apt','zip','instructions','name','phone'];
/* The time people chose or saw is kept here, apart from the order. order.js drops a time that has passed and goes back to "as soon as possible";
   whenever the two differ, the choice was lost, and the page asks until a new one is made, however often it is opened. LOST = there is no choice any more */
var MINE='dgb-my-time',LOST='lost',mineNow=null;
var mine=function(v){if(v!==undefined){mineNow=v;try{v===null?localStorage.removeItem(MINE):localStorage.setItem(MINE,v)}catch(x){}return v}try{return localStorage.getItem(MINE)}catch(x){return mineNow}};
/* first the note, then the order: changing the order draws the page at once */
var pickTime=function(v){lapsed='';ours=false;var was=mine();mine(v);if(!O.setTime(v).ok){mine(was);draw()}};
if(!O.count())mine(null);
var built=false,seen={},tried=false,ours=false,lapsed='',seenIn='',live=false,last=null,busy=false;
var field=function(id,label,attrs){return '<p class="field f-'+id+'"><label for="f-'+id+'">'+label+'</label><input id="f-'+id+'" name="'+id+'" '+attrs+' aria-describedby="e-'+id+'"><span class="err" id="e-'+id+'" hidden></span></p>'};
function build(){
  built=true;
  bag.innerHTML=
  '<div class="nothing" hidden><h1 tabindex="-1">Your order is empty</h1><p>Add a dish and it will be waiting here.</p><p class="back1" id="back1" hidden><span></span><button type="button" data-back>Undo</button></p><p class="acts"><a class="btn" href="#">See the food</a><a class="line" href="#list">Full menu</a></p><h2>Popular here</h2><ul class="dishes" id="pop">'+(window.SHOT?['53807259','53807267','53807272'].map(SHOT).join(''):'')+'</ul></div>'+
  '<div class="pad" hidden><div class="ticket"><div class="top"><h1 tabindex="-1">Your order</h1><a class="line" id="more" href="#">Add more food</a></div><p class="plain" id="s-news" hidden></p><p class="err" id="s-cart" hidden></p><ul id="lines"></ul><p class="rice-ask norice" id="norice" hidden><b>No rice in this order. Add some?</b>'+SIZES.map(function(c){return '<button type="button" data-rice="'+c.name+'">'+c.name+', '+cost(c)+'</button>'}).join('')+'</p><dl id="sums"></dl><p class="fine">Allergies? Please call the restaurant before you order: '+PHONE+'.</p></div>'+
  '<form class="ask" novalidate>'+
  '<fieldset><legend>How would you like it?</legend><div class="ways">'+O.methods().map(function(m){return '<label class="way"><input type="radio" name="method" value="'+m.id+'" aria-describedby="s-method">'+zi(WAYS[m.id])+'<span><b>'+esc(m.name)+'</b><small data-way="'+m.id+'"></small></span></label>'}).join('')+'</div><p class="err" id="s-method" role="status" hidden></p></fieldset>'+
  '<div class="rest" hidden>'+
  '<fieldset><legend>When?</legend><p class="plain" id="shutnow" hidden></p><div class="times"><label class="pick" id="asap"><input type="radio" name="when" value="asap"><span><b>As soon as possible</b><small></small></span></label><div class="pick later"><label><input type="radio" name="when" value="later"><b>Choose a time</b></label><span class="sel" id="slots"><label class="sr" for="day">Day</label><select id="day"></select><label class="sr" for="slot">Time</label><select id="slot"></select></span></div></div><p class="plain" id="whennote" role="status" hidden></p><p class="err" id="s-time" role="status" hidden></p></fieldset>'+
  '<fieldset id="q-where"><legend>Where to?</legend><div class="row2 wide1">'+field('street','Street address','autocomplete="address-line1" maxlength="80"')+field('apt','Apartment, if any','autocomplete="address-line2" maxlength="20"')+'</div><div class="row2 wide2">'+field('zip','ZIP code','inputmode="numeric" autocomplete="postal-code" maxlength="10"')+field('instructions','Note for the driver, if any','maxlength="140" autocomplete="off"')+'</div><p class="plain" id="area"></p></fieldset>'+
  '<fieldset><legend>Who is it for?</legend><div class="row2">'+field('name','Name','autocomplete="name" maxlength="60"')+field('phone','Phone','type="tel" autocomplete="tel" maxlength="24"')+'</div></fieldset>'+
  '<fieldset><legend>How will you pay?</legend><div id="pays"></div><p class="err" id="s-payment" role="status" hidden></p></fieldset>'+
  '<div class="last"><h2>One last look</h2><p id="look"></p><p class="demo" id="demo"><b>This is a sample design.</b> The button sends nothing to the restaurant and charges nothing. To really order, call '+PHONE+'.</p><p class="err" id="s-all" role="alert" hidden></p><button type="submit" class="btn big" id="place"></button></div>'+
  '</div></form></div><div class="done" hidden></div>';
}
/* what each way costs and when it can be. It never says "15 minutes" while the kitchen is closed or the address is in doubt */
function ways(){
  var s=O.state(),st=O.status();
  O.methods().forEach(function(m){
    var mine=s.method===m.id,soon=st.open&&(!mine||O.times().asap.available)&&!(m.id==='delivery'&&unsure());
    $('[data-way="'+m.id+'"]').textContent=(soon?'About '+m.minutes+' minutes. ':st.open?'':st.message.replace('Closed now. ','')+'. ')+(m.feeCents?O.money(m.feeCents)+' fee, '+O.money(m.minimumCents)+' minimum.':'No fee, no minimum.')+(O.RULES.methods[m.id].payOnline?'':' Cash only.');
  });
}
/* an address the restaurant may find too far */
function unsure(){var s=O.state(),a=s.address||{};return s.method==='delivery'&&(a.zip||'').trim().length>4&&O.checkAddress(a).area==='ask'}
/* one row for each line, kept in place while its numbers change */
function row(l){
  var li=document.createElement('li');li.dataset.line=l.id;li.dataset.of=l.kind+l.dishId;
  li.innerHTML=thumb(l.dishId)+'<div class="it"><b class="t">'+esc(l.kind==='lunch'?'Lunch special':l.name)+'</b><div class="picks"></div><div class="said" hidden></div>'+
   '<div class="do">'+stepper(l.name)+'<button type="button" data-note></button>'+(l.kind==='dish'&&must(l.dishId)?'<button type="button" data-split hidden>Make one different</button>':'')+(l.kind==='lunch'?'<button type="button" data-relunch>Change dishes</button>':'')+'<button type="button" data-remove aria-label="Remove '+esc(l.name)+'">Remove</button></div></div><b class="pr"></b>';
  return li;
}
function fill(li,l){
  $('.n',li).textContent=l.qty;var sp=$('[data-split]',li);if(sp){sp.hidden=l.qty<2;sp.setAttribute('aria-label','Make one '+l.name+' different')}$('.pr',li).textContent=l.lineText;
  var p=$('.picks',li),h=l.kind==='lunch'?'<small>'+l.picks.concat(l.extras.map(function(x){return x+' (extra)'})).map(esc).join(', ')+'. Soup and rice included.</small>':
    O.dish(l.dishId).groups.filter(function(g){return g.required||chosen(l,g.name)}).map(function(g){var v=chosen(l,g.name)||'',id='o-'+l.id+'-'+g.name.replace(/\W/g,'');return '<span><label for="'+id+'">'+esc(NAME[g.name]||g.name)+'</label> <select id="'+id+'" data-g="'+esc(g.name)+'">'+(g.required?'':'<option value="">None</option>')+g.choices.map(function(c){return '<option value="'+esc(c.name)+'"'+(c.name===v?' selected':'')+'>'+esc(SHORT[c.name]||c.name)+(c.cents?', '+plus(c.text):'')+'</option>'}).join('')+'</select></span>'}).join('');
  if(p.dataset.h!==h){var f=p.contains(document.activeElement)&&document.activeElement.id;p.innerHTML=h;p.dataset.h=h;if(f&&document.getElementById(f))document.getElementById(f).focus()}
  p.hidden=!h;
  var s=$('.said',li);if(!$('input',s)){s.hidden=!l.note;s.textContent=l.note?'Note: '+l.note:''}
  var b=$('[data-note]',li);b.textContent=l.note?'Change note':'Add a note';b.setAttribute('aria-label',(l.note?'Change the note for ':'Add a note to ')+l.name);
}
/* a removed dish leaves its row behind, with Undo in it, until the next thing people do. Nothing jumps, and nothing runs out */
var ghost=null;
function noGhost(){ghost=null;var g=$('#lines .gone1');if(g)g.remove()}
function lines(){
  var g=$('#lines .gone1');if(g)g.remove();
  var ul=$('#lines'),have={};$$('li',ul).forEach(function(li){have[li.dataset.line]=li});
  O.lines().forEach(function(l,i){var li=have[l.id];if(!li||li.dataset.of!==l.kind+l.dishId)li=row(l);else /* line numbers start again with each order, so the dish must match too */delete have[l.id];fill(li,l);if(ul.children[i]!==li)ul.insertBefore(li,ul.children[i]||null)});
  Object.keys(have).forEach(function(k){have[k].remove()});
  if(ghost){g=document.createElement('li');g.className='gone1';g.innerHTML='<span>'+esc(ghost.say)+'</span><button type="button" data-back>Undo</button>';ul.insertBefore(g,ul.children[ghost.i]||null)}
}
var rice=function(){$('#norice').hidden=hasRice()||!O.lines().some(function(l){return l.kind==='dish'&&bare(l.dishId)})};
function sums(){
  var t=O.totals(),dl=O.state().method==='delivery';
  $('#sums').innerHTML='<dt>Food</dt><dd>'+t.foodText+'</dd>'+(dl?'<dt>Delivery</dt><dd>'+t.deliveryFeeText+'</dd>':'')+'<dt>'+esc(t.taxLabel)+'</dt><dd>'+t.taxText+'</dd><dt class="sum">Total</dt><dd class="sum">'+t.totalText+'</dd>';
}
var say=function(sel,s){var e=$(sel);s=s||'';e.hidden=!s;if(e.textContent!==s)e.textContent=s};
var oneWord=function(s){return (s||'').replace(/\bcart\b/g,'order')}; /* one word for it on this site */
var full=function(p){return oneWord(p.message+(p.fix?' '+p.fix:''))};
var slotsOf=function(t){return [].concat.apply([],t.days.map(function(d){return d.slots.map(function(x){return {at:x.at,label:x.label,day:d}})}))};
function whenPart(){
  var s=O.state(),t=O.times(),asap=t.asap.available,all=slotsOf(t),cur=all.filter(function(x){return x.at===s.time})[0];
  /* ctx: the page may pick a first time by itself only on arrival, or when the person changed how they get it.
     A time that people have seen and that is no longer possible is never swapped: the page stops and asks */
  var ctx=s.method+!!t.lunchNote,turned=ctx!==seenIn;
  if(ours&&asap&&turned){O.setTime('asap');ours=false;s=O.state()}
  var had=mine(),can=s.time==='asap'?asap:!!cur,back=all.filter(function(x){return x.at===had})[0],first=ours&&turned;
  if(first)had=s.time;
  /* the other way of getting it may still have the time they chose */
  if(back&&turned&&!first&&s.time!==had){O.setTime(had);s=O.state();cur=back;can=true;lapsed=''}
  if(!lapsed&&!first&&had&&(had!==s.time||!can)){
    lapsed=(had==='asap'?'As soon as possible is not possible any more.':'The time you had is not possible any more.')+' Please choose a time.';ours=false;
    /* nothing is chosen now; the first time only holds the place in the list */
    if(all[0]){cur=all[0];O.setTime(cur.at);s=O.state();t=O.times()}
  }else if(!lapsed&&all[0]&&(!can||first&&s.time!=='asap')){ours=true;cur=all[0];O.setTime(cur.at);s=O.state();t=O.times()}
  if(lapsed&&!cur&&all[0]){cur=all[0];O.setTime(cur.at);s=O.state()}
  if(!lapsed&&(all[0]||s.time==='asap'))mine(s.time);seenIn=ctx;
  var chose=s.time!=='asap';
  $('#asap').hidden=!asap;$('#asap small').textContent=unsure()?'The restaurant must first agree to deliver there.':t.asap.label;
  say('#shutnow',asap?'':(t.asap.message||'')+(all[0]&&!t.lunchNote?' The first time you can choose is '+when(all[0].day,all[0])+'.':''));
  $('[name=when][value=asap]').checked=!chose;$('[name=when][value=later]').checked=chose;$('[name=when][value=later]').hidden=!asap;
  $('#slots').hidden=!chose;
  if(chose&&cur){
    put($('#day'),t.days.map(function(d){return [d.date,/^To/.test(d.label)?d.label+', '+DATE(d.date).replace(/^\w+, /,''):d.label,d===cur.day||d.date===cur.day.date]}));
    put($('#slot'),(lapsed?[['','Choose a time',true]]:[]).concat(cur.day.slots.map(function(x){return [x.at,x.label,!lapsed&&x.at===s.time]})));
  }
  say('#whennote',[t.zoneNote,chose||!asap?oneWord(t.lunchNote):'',all.length?'':'There are no times to choose right now. Please call (212) 625-2359.'].filter(Boolean).join(' '));
}
function put(sel,opts){var h=opts.map(function(o){return '<option value="'+o[0]+'"'+(o[2]?' selected':'')+'>'+esc(o[1])+'</option>'}).join('');if(sel.dataset.h!==h){sel.innerHTML=h;sel.dataset.h=h}opts.forEach(function(o){if(o[2])sel.value=o[0]})}
/* one real way to pay is a statement, not a question. A second one becomes a choice when it is connected */
function payPart(){
  var s=O.state(),ps=O.payments(),ready=ps.filter(function(p){return p.connected}),later=ps.filter(function(p){return !p.connected})[0];
  var h=ready.map(function(p){var t='<span><b>'+esc(p.name)+'</b><small>'+esc(p.note)+'</small></span>';return ready.length>1?'<label class="pick"><input type="radio" name="pay" value="'+p.id+'"'+(p.id===s.payment?' checked':'')+'>'+t+'</label>':'<p class="pick one">'+t+'</p>'}).join('')+
    (later?'<p class="card-goes">Paying by card online can be added here once the restaurant chooses a payment company.</p>':'');
  var e=$('#pays');if(e.dataset.h!==h){e.innerHTML=h;e.dataset.h=h}
}
/* when the food is wanted, in full. No time is promised to an address that may be too far */
function whenText(){
  var s=O.state(),x,c;if(lapsed)return 'a time you still have to choose';
  if(s.time==='asap')return unsure()?'as soon as possible, if the restaurant can deliver there':low(s.timeLabel);
  x=slotsOf(O.times()).filter(function(y){return y.at===s.time})[0];c=x?when(x.day,x):low(s.timeLabel);
  return c+(O.times().zoneNote?' New York time':'')+(unsure()?', if the restaurant can deliver there':'');
}
var low=function(s){return !s?'':/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)/.test(s)?s:s.charAt(0).toLowerCase()+s.slice(1)};
var street=function(a){var p=(a.apt||'').trim();return (a.street||'').trim()+(p?', '+(/^(apt|apartment|unit|#|fl|suite)/i.test(p)?'':'apt ')+p:'')};
function look(){
  var s=O.state(),t=O.totals(),name=((s.details||{}).name||'').trim(),pk=s.method==='pickup',a=s.address||{},n=O.count();
  $('#look').innerHTML=(pk?'Pickup at 66 Bayard Street':'Delivery to '+esc(street(a)||'your address'))+(name?' for <b>'+esc(name)+'</b>':'')+', <b>'+esc(whenText())+'</b>. '+n+(n===1?'&nbsp;item':'&nbsp;items')+', <b>'+t.totalText+'</b>, '+(s.payment==='online'&&pk&&live?'paid online':pk?'paid at the restaurant':'paid to the driver in cash')+'.'+
    O.lines().filter(function(l){return l.note}).map(function(l){return '<span class="told"><b>Note for '+esc(l.kind==='lunch'?'Lunch special':l.name)+':</b> '+esc(l.note)+'</span>'}).join('');
  $('#demo').hidden=live;$('#place').textContent=t.shortCents?'Add '+t.shortText+' more for delivery':(live?'Place order, ':'Place sample order, ')+t.totalText;
}
/* money, place and time speak up at once; a name or an address waits until it was filled in or the last button was pressed */
function wrong(){
  var s=O.state(),ps=O.problems(),at={};if(lapsed)ps=ps.filter(function(p){return p.step!=='time'}).concat({step:'time',code:'lapsed',message:lapsed});
  var spot=function(p){return p.field&&FIELDS.indexOf(p.field)>=0?p.field:p.code==='under_minimum'||p.step==='method'?'method':p.step};
  ps.forEach(function(p){(at[spot(p)]=at[spot(p)]||[]).push(p)});
  var t=function(k){return (at[k]||[]).map(full).join(' ')};
  FIELDS.forEach(function(f){var i=$('#f-'+f),bad=(tried||seen[f])&&at[f]?full(at[f][0]):'';say('#e-'+f,bad);if(bad)i.setAttribute('aria-invalid','true');else i.removeAttribute('aria-invalid')});
  say('#s-cart',t('cart'));say('#s-method',s.method||tried?t('method'):'');say('#s-time',s.method?t('time'):'');say('#s-payment',s.method?t('payment'):'');
  /* a far New York address is a warning, not a stop: the restaurant decides */
  var a=s.address||{},c=s.method==='delivery'&&(a.zip||'').trim().length>4?O.checkAddress(a):null,ask=!!c&&c.area==='ask';
  say('#area',s.method!=='delivery'||at.zip&&seen.zip?'':ask?c.areaMessage:'The restaurant delivers nearby only and will confirm your address.');$('#area').classList.toggle('late',ask);
  if(!ps.length)say('#s-all','');
  /* in the order of the page, so the first one is the first one people see */
  var down=['cart','method','time'].concat(FIELDS,'payment');
  return ps.map(function(p){p.spot=spot(p);return p}).sort(function(x,y){return down.indexOf(x.spot)-down.indexOf(y.spot)});
}
function draw(){
  if(busy||bag.hidden||location.hash==='#done')return;
  var s=O.state(),none=!O.count();live=!!s.live;busy=true;
  $('.nothing',bag).hidden=!none;$('.pad',bag).hidden=none;$('.done',bag).hidden=true;
  if(!none){
    $('#more').href=B.back();
    $$('[name=method]',bag).forEach(function(r){r.checked=r.value===s.method});
    $('.rest',bag).hidden=!s.method;$('#q-where').hidden=s.method!=='delivery';
    lines();if(s.method){whenPart();payPart();look()}
    rice();sums();wrong();ways();
  }
  busy=false;
}
O.onChange(function(){B.paint(document);count();draw()});
B.show=function(view){
  if(view!=='lunch')lunchIn=null;
  if(view==='lunch')return tray();
  if(editing){editing=null;picks=[]}
  if(view!=='order'&&view!=='done')return;
  if(!built)build();tried=false;noGhost();$('#back1').hidden=true;
  if(view==='done')return done();
  /* a time that has passed is asked for beside the times, not announced once and forgotten */
  var n=O.notices().filter(function(x){if(x.code==='time_passed'&&!mine())mine(LOST);return x.code!=='time_passed'});say('#s-news',oneWord(n.map(function(x){return x.message}).join(' ')));if(O.notices().length)O.clearNotices();
  type();draw();
};
/* what was typed stays in memory while they look around, and is gone when the page closes */
function type(){var s=O.state();FIELDS.forEach(function(f){$('#f-'+f).value=(s.details||{})[f]||(s.address||{})[f]||''})}
function keep(){
  var v=function(f){return $('#f-'+f).value};busy=true;
  O.setDetails({name:v('name'),phone:v('phone')});O.setAddress({street:v('street'),apt:v('apt'),city:'New York',zip:v('zip'),instructions:v('instructions')});busy=false;draw();
}
/* while a button is held down nothing on the page may shift, or the click is lost. What has to change waits for the click to finish */
var held=false,after=[];
var calmly=function(f){if(held)after.push(f);else f()};
addEventListener('pointerdown',function(){held=true},true);
['pointerup','pointercancel','dragend'].forEach(function(n){addEventListener(n,function(){setTimeout(function(){held=false;after.splice(0).forEach(function(f){f()})},40)},true)});
/* another tab changed the order: what could be undone here is gone */
addEventListener('storage',function(){noGhost()});
var isField=function(t){return FIELDS.indexOf(t.name)>=0};
bag.addEventListener('input',function(e){if(isField(e.target))keep()});
/* Enter goes to the next box, and never sends an order before the last look */
bag.addEventListener('keydown',function(e){
  if(e.key==='Enter'&&e.target.type==='radio'){e.preventDefault();if(!e.target.checked)e.target.click();return}
  if(e.key!=='Enter'||!isField(e.target))return;e.preventDefault();
  var a=$$('.ask .field input',bag).filter(function(i){return i.getClientRects().length});(a[a.indexOf(e.target)+1]||$('#place')).focus();
});
bag.addEventListener('focusout',function(e){if(isField(e.target)&&e.target.value.trim()){var f=e.target.name;calmly(function(){seen[f]=1;wrong()})}});
bag.addEventListener('change',function(e){
  var t=e.target,li=t.closest('#lines li'),days;
  if(t.name==='method'){O.setMethod(t.value);tell((t.value==='pickup'?'Pickup. ':'Delivery. ')+'Total '+O.totals().totalText)}
  if(t.name==='when')pickTime(t.value==='asap'?'asap':slotsOf(O.times())[0].at);
  if(t.id==='day'){
    var clock=$('#slot').selectedOptions[0].textContent,d=O.times().days.filter(function(x){return x.date===t.value})[0];
    /* another day keeps the clock time. When that day does not have it, or none was chosen yet, the time is asked for */
    var same=!lapsed&&d.slots.filter(function(x){return x.label===clock})[0];
    if(same)pickTime(same.at);else{lapsed=lapsed||clock+' is not possible on that day. Please choose a time.';ours=false;mine(LOST);O.setTime(d.slots[0].at)}
  }
  if(t.id==='slot'&&t.value)pickTime(t.value);
  if(t.name==='pay')O.setPayment(t.value);
  if(li&&t.dataset.g){
    var l=line(li.dataset.line),v=Object.assign({},l.options),g=t.dataset.g;if(t.value)v[g]=t.value;else delete v[g];
    var said=l.name+', '+(NAME[g]||g)+' '+t.selectedOptions[0].textContent,r=O.setOptions(l.id,v),x=$('[data-line="'+(r.lineId||l.id)+'"] [data-g="'+g+'"]');if(x)x.focus();tell(said);
  }
});
bag.addEventListener('click',function(e){
  var b=e.target.closest('button'),li=e.target.closest('#lines li');if(!b)return;
  if('back' in b.dataset){
    var at=ghost?ghost.i:0,n0=O.count();ghost=null;if(O.canUndo())O.undo();
    if(O.count()<=n0){noGhost();$('#back1').hidden=true;return tell('That could not be brought back. Please add it again.')}
    var ln=$$('#lines li')[at];if(!e.detail&&ln)$('[data-remove]',ln).focus();tell('It is back in your order');return;
  }
  if(!li)return;
  noGhost();var l=line(li.dataset.line),i=$$('#lines li').indexOf(li);
  if('remove' in b.dataset||b.className==='less'&&l.qty===1){
    var last1=O.lines().length===1,gone=(l.kind==='lunch'?'Lunch special':l.name)+' removed';if(!last1)ghost={i:i,say:gone};
    $('#back1').hidden=!last1;$('#back1 span').textContent=gone+'.';O.remove(l.id);tell(gone);
    if(!e.detail)$(last1?'#back1 button':'.gone1 button',bag).focus();
  }else if(b.className==='less'){O.setQty(l.id,l.qty-1);tell(l.qty-1+' '+l.name)}
  else if(b.className==='more1'){var r=O.setQty(l.id,l.qty+1);if(r.message)oops(li,r.message);else tell(l.qty+1+' '+l.name)}
  else if('split' in b.dataset){
    /* the first other choice there is; the new row's own menu then has the rest */
    var g=must(l.dishId),v=Object.assign({},l.options),c=g.choices.filter(function(x){return x.name!==chosen(l,g.name)})[0];v[g.name]=c.name;
    var id=choose(l,v),sel=$('[data-line="'+id+'"] select');if(sel)sel.focus();tell('One '+l.name+' is now separate, '+(NAME[g.name]||g.name)+' '+(SHORT[c.name]||c.name));
  }
  else if('relunch' in b.dataset){picks=l.picks.concat(l.extras);editing=l.id;location.hash='lunch'}
  else if('note' in b.dataset)write(li,l);
});
/* what a row has to say stands in the row */
function oops(li,s){var e=$('.oops',li)||document.createElement('p');e.className='err oops';e.textContent=s;$('.it',li).appendChild(e);tell(s)}
function write(li,l){
  var s=$('.said',li);if($('input',s))return $('input',s).focus();
  s.hidden=false;s.innerHTML='<label for="nt">Note for the kitchen</label><span><input id="nt" maxlength="140" autocomplete="off" placeholder="No scallions"><button type="button" data-ok>Done</button></span><small>They will do their best. Some changes may cost extra.</small>';
  var n=$('input',s),open=true,end=function(save){
    if(!open)return;open=false;var v=n.value.trim(),mine=s.contains(document.activeElement);s.innerHTML='';
    var r=O.setNote(l.id,save?v:l.note||'');fill(li,line(l.id)||l);if(r.ok&&r.message)oops(li,r.message);
    var x=$('[data-line="'+(r&&r.lineId||l.id)+'"] [data-note]');if(mine&&x)x.focus();if(v!==(l.note||''))tell(!save?'Note not changed':v?'Note saved':'Note removed');
  };
  n.value=l.note||'';n.focus();
  /* every letter counts at once. Done only closes the box */
  n.oninput=function(){O.setNote(l.id,n.value)};
  n.onkeydown=function(k){if(k.key==='Enter'){k.preventDefault();end(true)}if(k.key==='Escape'){k.stopPropagation();end(false)}};
  s.onfocusout=function(k){if(!s.contains(k.relatedTarget))calmly(function(){end(true)})};$('[data-ok]',s).onclick=function(){end(true)};
}
bag.addEventListener('submit',function(e){
  e.preventDefault();var go=$('#place');if(go.disabled)return;if(O.totals().shortCents){location.hash=B.back();return} /* the button says: add more */
  tried=true;keep();
  var ps=wrong();if(ps.length)return stuck(ps);
  go.disabled=true;
  O.place().then(function(r){
    go.disabled=false;if(!r.ok)return r.problems&&r.problems.length?(draw(),stuck(wrong())):say('#s-all',r.message);
    var s=O.state(),u=r.summary;last={demo:!!r.demo,message:r.message,pickup:s.method==='pickup',when:whenText().replace(/^./,function(c){return c.toUpperCase()}),total:O.totals().totalText,lines:O.lines(),name:u.details&&u.details.name,to:street(s.address||{})};
    /* so that a refresh still shows it, without the name and address */
    try{sessionStorage.setItem('done',JSON.stringify(Object.assign({},last,{name:'',to:''})))}catch(x){}
    busy=true;O.startOver();busy=false;want={};remember(false);seen={};ours=false;lapsed='';mine(null);location.replace('#done');
  });
});
function stuck(ps){
  var p=ps[0],t={cart:p.lineId&&$('[data-line="'+p.lineId+'"] select')||$('#more'),method:p.code==='under_minimum'?$('#more'):$('[name=method]:checked')||$('[name=method]'),time:$('#slot'),payment:$('#pays input')}[p.spot]||$('#f-'+p.spot);
  say('#s-all',ps.length===1?'One thing above still needs you.':ps.length+' things above still need you.');
  if(t){t.focus({preventScroll:true});(t.closest('fieldset')||t).scrollIntoView({block:'center'})}
}

/* ---------- done ---------- */
function done(){
  $('.nothing',bag).hidden=true;$('.pad',bag).hidden=true;var e=$('.done',bag),l=last;e.hidden=false;
  if(!l)try{l=JSON.parse(sessionStorage.getItem('done'))}catch(x){}
  if(!l){location.replace('#order');return}
  e.innerHTML='<div class="fin"><h1 tabindex="-1">'+(l.demo?'This was a sample order':'Thank you'+(l.name?', '+esc(l.name):''))+'</h1>'+
    '<p class="demo">'+(l.demo?'<b>No order was sent and nothing was charged.</b> The restaurant does not know about it. To really order, call '+PHONE+'.':esc(l.message))+'</p>'+
    (l.demo?'<p>Once the restaurant connects its kitchen, this page will say:</p>':'')+
    '<p class="door">'+(l.pickup?'<span>Pick up at 66 Bayard Street<br>'+esc(l.when)+'</span>':'<span>Delivery'+(l.to?' to '+esc(l.to):'')+'<br>'+esc(l.when)+'</span>')+'</p>'+
    '<p class="acts"><a class="btn" href="#">Back to the food</a>'+(l.pickup?'<a class="line" href="'+MAP+'">Get directions</a>':'')+'</p></div>'+
    '<div class="copy"><h2>'+(l.demo?'What you chose':'Your order')+'</h2><ul>'+l.lines.map(function(x){return '<li><span><b>'+x.qty+'</b> '+esc(x.kind==='lunch'?'Lunch special':x.name)+more(x)+'</span><b>'+x.lineText+'</b></li>'}).join('')+'</ul><p><span>Total with '+(l.pickup?'tax':'delivery and tax')+'</span><b>'+l.total+'</b></p></div>';
}
function more(l){var a=l.kind==='lunch'?l.picks.concat(l.extras):(l.details||[]).map(plain);if(l.note)a=a.concat('note: '+l.note);return a.length?'<small>'+esc(a.join(', '))+'</small>':''}
B.back=function(){return '#'};
count();
})();
