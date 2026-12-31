/* MOVEMENT. Everything that moves is in this file, and the page is complete without it.
   arrive: the wall is painted, one character after another, and the food is set down on it. Once per visit.
   glide:  the character you choose travels to its place in the section, and back.
   look:   the closer look at a dish opens from the photo or name that was pressed.
   swap:   the noodle picker: a topping comes down from above, a base comes up from below.
   drop:   a dish you add goes from its Add button into the red Your order button.
   The page always changes first, at once; this only shows how it got there. settle() ends any
   movement and leaves the page exactly as style.css draws it. */
(function(){
if(!window.gsap)return;
var calm=matchMedia('(prefers-reduced-motion: reduce)'),live=null;
var $$=function(s,e){return [].slice.call(e.querySelectorAll(s))};
var box=function(e){return e.getBoundingClientRect()};
var add=function(cls,parent,before){var e=document.createElement('span');e.className=cls;e.setAttribute('aria-hidden','true');parent.insertBefore(e,before||null);return e};

function settle(){
  if(!live)return;var l=live;live=null;l.tl.kill();
  if(l.moved.length)gsap.set(l.moved,{clearProps:'transform,opacity,transformOrigin'});
  l.made.forEach(function(e){e.remove()});l.marked.forEach(function(m){m[0].classList.remove(m[1])});
  if(l.after)l.after();
}
/* a movement keeps a note of all it touches, so that settle can put everything back */
function begin(){
  settle();
  var l=live={moved:[],made:[],marked:[]};
  l.tl=gsap.timeline({paused:true,onComplete:settle});
  l.mark=function(e,c){e.classList.add(c);l.marked.push([e,c])};
  l.from=function(e,a,b,at){l.moved=l.moved.concat(e);l.tl.fromTo(e,a,b,at)};
  return l;
}

/* the lettering font, or 400 ms, whichever is first */
function lettering(text){
  var link=document.querySelector('link[href*="fonts.googleapis"]');
  var css=new Promise(function(ok){if(!link||link.sheet)ok();else{link.addEventListener('load',ok);link.addEventListener('error',ok)}});
  return Promise.race([css.then(function(){return document.fonts.load('700 99px "LXGW WenKai TC"',text)}).catch(function(){}),new Promise(function(ok){setTimeout(ok,400)})]);
}

/* food is set down by hand: solid at once, quick, then gentle at the table. No bounce */
function land(l,img,y,time,at){
  l.from(img,{y:y,scale:1.09},{y:0,scale:1,duration:time,ease:'power3.out'},at);
  l.tl.fromTo(img,{opacity:0},{opacity:1,duration:.05,ease:'none'},at);
}
var START=[0,.13,.19,.24,.29,.33,.37];
function arrive(wall){
  if(calm.matches)return;
  var cells=$$('.cell',wall).filter(function(c){return box(c).top<innerHeight-90}).slice(0,START.length),l=begin();
  cells.forEach(function(c,i){
    var big=!i,at=START[i],zi=c.querySelector('.zi'),img=c.querySelector('img'),veil=add('veil',c,zi.nextSibling);
    l.mark(c,'coming');l.made.push(veil);
    /* a sheet the color of the board slides off, top left to bottom right, the way a brush goes */
    l.tl.fromTo(veil,{xPercent:-1,yPercent:-1},{xPercent:55,yPercent:55,duration:big?.46:.34,ease:'sine.out'},at);
    if(img){
      land(l,img,big?-64:-38,big?.4:.32,at+(big?.27:.19));
    }
    l.tl.call(function(){c.classList.remove('coming')},null,at+(big?.68:.51));
  });
  lettering(cells.map(function(c){return c.querySelector('.zi').textContent}).join('')).then(function(){if(live===l)l.tl.play()});
}

/* where one character of a word is on the screen */
var glyph=function(word,zh){var r=box(word),n=word.textContent.length,i=Math.max(0,word.textContent.indexOf(zh));return {left:r.left+(n>1?i*r.width/n:0),top:r.top,height:r.height}};
var path=function(a,b){return {x:a.left-b.left,y:a.top-b.top,scale:a.height/b.height,transformOrigin:'0 0'}};
var HOME={x:0,y:0,scale:1},GLIDE={duration:.46,ease:'power3.out'};
var to=function(v,o){return Object.assign({},v,GLIDE,o)};

/* start is where the character was, taken before the page changed */
function open(start,cell,room){
  var l=begin(),over=room.classList.contains('over'),word=room.querySelector(over?'.morph':'.crown .zi');
  l.mark(room,'opening');
  if(!over){
    l.from(word,path(start,box(word)),to(HOME),0);
    l.from(room.querySelector('.food'),{opacity:0},{opacity:1,duration:.22,ease:'power1.out'},.06);
  }else{
    /* the green tile under the pointer opens until it is the page */
    var r=box(room),plate=add('plate',room);l.made.push(plate);
    l.tl.fromTo(plate,{x:cell.left-r.left,y:cell.top-r.top,scaleX:cell.width/r.width,scaleY:cell.height/r.height,transformOrigin:'0 0'},{x:0,y:0,scaleX:1,scaleY:1,duration:.38,ease:'power3.out'},0);
    /* the rest waits until the character has gone by */
    l.from($$('.square p:first-child,.square p+p .en,.square .heap,.answer,.keys,.also',room),{opacity:0},{opacity:1,duration:.18,ease:'none'},.12);
    var text=word.textContent,at=text.indexOf(start.zh);
    word.textContent='';text.split('').forEach(function(c){var s=document.createElement('span');s.textContent=c;word.appendChild(s)});
    l.after=function(){word.textContent=text};
    var parts=$$('span',word),mine=parts[Math.max(0,at)];
    if(at>=0){
      l.tl.fromTo(mine,path(start,box(mine)),to(HOME),0);
      l.tl.fromTo(parts.filter(function(p){return p!==mine}),{opacity:0},{opacity:1,duration:.2,ease:'none'},.14);
    }else{
      var b=box(mine),old=add('zi ghost',room);old.textContent=start.zh;l.made.push(old);
      gsap.set(old,{left:b.left,top:b.top,fontSize:b.height});
      l.tl.fromTo(old,path(start,b),to(HOME),0).to(old,{opacity:0,duration:.1,ease:'none'},.13);
      l.tl.fromTo(parts,{opacity:0},{opacity:1,duration:.16,ease:'none',stagger:.05},.19);
    }
  }
  l.tl.play();
}
function close(start,cell){
  var zi=cell.querySelector('.zi'),end=box(zi),img=cell.querySelector('img');
  if(end.bottom<60||end.top>innerHeight-90)return;
  var l=begin();l.mark(cell,'coming');l.mark(cell,'above');
  l.from(zi,path(start,end),to(HOME),0);
  l.from($$('.cell',cell.parentNode).filter(function(c){return c!==cell}),{opacity:0},{opacity:1,duration:.22,ease:'power1.out'},.06);
  if(img){
    land(l,img,-38,.32,.2);
  }
  l.tl.play();
}

/* draw() writes the new choice into the page */
function swap(square,answer,draw){
  if(calm.matches){settle();return draw()}
  var was=$$('p',square).map(function(p){var z=p.querySelector('.zi');return {word:z.textContent,copy:z.cloneNode(true),box:box(z),row:box(p)}});
  var photo=answer.querySelector('.panel img');
  settle();draw();
  var l=begin(),home=box(square);l.mark(square,'swapping');
  $$('p',square).forEach(function(p,i){
    var z=p.querySelector('.zi'),old=was[i],r=box(p);
    if(z.textContent===old.word){
      var dy=old.row.bottom-r.bottom;if(Math.abs(dy)>1)l.from(p,{y:dy},{y:0,duration:.34,ease:'power3.out'},0);
      return;
    }
    var gone=add('gone',square);gone.appendChild(old.copy);l.made.push(gone);
    gsap.set(gone,{left:old.box.left-home.left,top:old.box.top-home.top});
    l.tl.to(gone,{opacity:0,yPercent:i?10:-10,duration:.1,ease:'none'},0);
    l.from(z,{yPercent:i?26:-26},{yPercent:0,duration:.36,ease:'power3.out'},.06);
    l.tl.fromTo(z,{opacity:0},{opacity:1,duration:.14,ease:'none'},.06);
  });
  var heap=square.querySelector('.heap');if(heap)land(l,heap,-38,.32,.12);
  var now=answer.querySelector('.panel img');
  if(now&&(!photo||photo.src!==now.src)){
    if(photo){var was2=add('last '+photo.parentNode.className,now.parentNode);
    was2.appendChild(photo);gsap.set(photo,{clearProps:'transform,opacity'});l.made.push(was2);
    l.tl.to(was2,{opacity:0,duration:.16,ease:'none'},.04)}
  }
  l.tl.play();
}

/* the dish, or its character, goes into the order. The count has already changed; this shows where the dish went.
   It lies outside the page's own movements, so adding quickly never cuts anything short */
var drops=[];
function drop(from,to,html){
  if(calm.matches)return;
  var a=box(from),b=box(to),e=document.createElement('span');if(!a.width||!b.width)return;
  while(drops.length>2)drops[0].progress(1);
  e.className='drop';e.setAttribute('aria-hidden','true');e.innerHTML=html;(to.closest('dialog')||document.body).appendChild(e);
  var w=104,h=78,x=a.right-Math.min(a.width,112)/2-w/2,y=a.top+a.height/2-h/2,x2=b.left+b.width/2-w/2,y2=b.top+b.height/2-h/2;
  gsap.set(e,{x:x,y:y});
  var tl=gsap.timeline({onComplete:end});drops.push(tl);
  function end(){e.remove();drops=drops.filter(function(d){return d!==tl})}
  tl.fromTo(e,{scale:.55},{scale:1,duration:.12,ease:'power2.out'},0)
    .to(e,{x:x2,duration:.42,ease:'power1.inOut'},.06).to(e,{y:y2,duration:.42,ease:'power2.in'},.06)
    .to(e,{scale:.3,duration:.3,ease:'power1.in'},.18).to(e,{opacity:0,duration:.07,ease:'none'},.41);
  var n=to.querySelector('small');if(n)tl.fromTo(n,{scale:1.16},{scale:1,duration:.22,ease:'power3.out',clearProps:'transform'},.44);
}
function clear(){drops.slice().forEach(function(d){d.progress(1)})}
addEventListener('resize',clear);addEventListener('hashchange',clear);calm.addEventListener('change',clear);

/* from = where the photo was. Its own tween: it belongs to the panel, not to the page behind it */
function look(panel,from){
  if(calm.matches)return;
  var r=box(panel),x=Math.max(0,Math.min(r.width,from.left+from.width/2-r.left)),y=Math.max(0,Math.min(r.height,from.top+from.height/2-r.top));
  gsap.fromTo(panel,{scale:.86,opacity:0,transformOrigin:x+'px '+y+'px'},{scale:1,opacity:1,duration:.24,ease:'power3.out',clearProps:'transform,opacity,transformOrigin'});
}

/* the picker's few photos are fetched when the pointer reaches its buttons, so a swap never waits */
document.addEventListener('pointerover',function get(e){
  if(!e.target.closest||!e.target.closest('.keys'))return;document.removeEventListener('pointerover',get);
  for(var k in window.GRID||{})window.GRID[k].forEach(function(d){if(d.photo)new Image().src='dish/'+d.photo.replace('.jpg','-s.webp')});
});
addEventListener('resize',settle);addEventListener('beforeprint',settle);addEventListener('error',settle);
calm.addEventListener('change',settle);
window.MOVE={arrive:arrive,open:open,close:close,swap:swap,settle:settle,drop:drop,look:look,glyph:glyph,calm:calm};
})();
