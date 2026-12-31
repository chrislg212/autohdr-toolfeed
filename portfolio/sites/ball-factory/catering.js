/* The mixed platter, links into the price list, and two scroll moments. Without this file everything still reads. */
(function(){
  var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  document.documentElement.classList.add('js');

  /* A link to a price group opens it */
  function open(){var d=location.hash&&document.getElementById(location.hash.slice(1));if(d&&d.tagName==='DETAILS'){d.open=true;d.scrollIntoView()}}
  $$('a[href^="#p-"]').forEach(function(a){a.addEventListener('click',function(){var d=$(a.getAttribute('href'));d.open=true;setTimeout(function(){$('summary',d).focus({preventScroll:true})},0)})});
  addEventListener('hashchange',open);open();

  /* The platter. A dish that is in their photo always goes back to its own section, so no section ever shows another dish. */
  var KEY='bbf-platter', dish={}, slots=[], start, now=0, touched={};
  $$('.dishes li').forEach(function(li){
    var d=dish[li.dataset.id]={id:li.dataset.id,name:$('strong',li).textContent,much:$('small',li).textContent,price:+li.dataset.price,home:li.dataset.slot};
    if(d.home!==undefined) slots[+d.home]=d.id;
    var b=document.createElement('button');b.type='button';while(li.firstChild)b.appendChild(li.firstChild);li.appendChild(b);d.b=b;
    b.addEventListener('click',function(){press(d.id)});
  });
  start=slots.slice();
  try{var saved=JSON.parse(localStorage.getItem(KEY));if(saved&&saved.length===6&&saved.every(function(x,i){return dish[x]&&saved.indexOf(x)===i})){slots=saved;slots.forEach(function(x,i){if(x!==start[i])touched[i]=1})}}catch(e){}
  var wedges=$$('.wedge'), said=$('.said'), mail=$('[data-mail]'), reset=$('[data-reset]');
  wedges.forEach(function(w,i){w.addEventListener('click',function(){now=i;touched={};draw();said.textContent=dish[slots[i]].name+' is chosen. Press the dish you want there instead.'})});

  function press(id){
    var at=slots.indexOf(id);
    if(at>-1){now=at;draw();said.textContent=dish[id].name+' is on the platter. Press another dish to swap it.';return}
    var out=dish[slots[now]], h=dish[id].home, put=now;
    if(h!==undefined&&+h!==now){slots[now]=slots[+h];put=+h}
    slots[put]=id;touched[put]=1;
    said.textContent=dish[id].name+' in, '+out.name+' out.';
    for(var k=1;k<6;k++) if(!touched[(put+k)%6]){now=(put+k)%6;break}
    save();draw();
  }
  function save(){try{localStorage.setItem(KEY,JSON.stringify(slots))}catch(e){}}
  function sum(){return slots.reduce(function(t,x){return t+dish[x].price},0)}
  function changed(){return slots.some(function(x,i){return x!==start[i]})}
  function list(){return 'Mixed platter, six sections:\n'+slots.map(function(x){return '- '+dish[x].name+', '+dish[x].much+', $'+dish[x].price}).join('\n')+'\nTotal $'+sum()+', before tax, serving supplies and delivery'}
  function draw(){
    wedges.forEach(function(w,i){
      var d=dish[slots[i]], words=d.home===undefined||+d.home!==i, t=$('text',w);
      w.classList.toggle('words',words);w.classList.toggle('now',i===now);t.textContent='';
      if(words) d.name.split(' ').forEach(function(s,k,a){var n=document.createElementNS('http://www.w3.org/2000/svg','tspan');n.setAttribute('x',t.getAttribute('x'));n.setAttribute('dy',k?31:10-(a.length-1)*15);n.textContent=s;t.appendChild(n)});
    });
    Object.keys(dish).forEach(function(id){var at=slots.indexOf(id);dish[id].b.setAttribute('aria-pressed',at>-1);dish[id].b.classList.toggle('now',at===now)});
    $('[data-total]').textContent='$'+sum();
    $('[data-what]').textContent=changed()?'for your platter':'for the platter in the photo';
    $('.tray').setAttribute('aria-label','A round platter with '+slots.map(function(x){return dish[x].name}).join(', ')+', and pickles in the middle');
    reset.hidden=!changed();
    mail.href='mailto:orders@brooklynballfactory.com?subject='+encodeURIComponent('Catering question: mixed platter')+'&body='+encodeURIComponent('Hello,\n\nI would like to ask about this platter.\n\n'+list()+'\n\nDate and time:\nNumber of people:\nPickup, or delivery address:\nPhone:\n');
  }
  reset.addEventListener('click',function(){slots=start.slice();touched={};now=0;save();draw();said.textContent='The platter in the photo again.';dish[slots[0]].b.focus({preventScroll:true})});
  $('[data-copy]').addEventListener('click',function(){
    var t=list(), ok=function(){said.textContent='Copied. Paste it into your email or the inquiry form. Nothing is ordered yet.'};
    function old(){var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();var y=document.execCommand('copy');a.remove();$('[data-copy]').focus({preventScroll:true});if(y)ok();else said.textContent='Copying is blocked here. Use Email this platter.'}
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok,old); else old();
  });
  $('.how').textContent='One big platter, six dishes. Press a section, then the dish you want there.';
  $('.acts').hidden=false;draw();
  window.CATER={press:press,sum:sum,slots:function(){return slots.slice()},list:list};

  /* Two moments, both driven by the scroll: the tray turns on the table; six sections come together into one platter. */
  if(!window.gsap||!window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',function(){
    gsap.fromTo('.spin img',{rotation:0},{rotation:150,ease:'none',scrollTrigger:{trigger:'.bombs',start:'top top',end:'bottom top',scrub:.4}});
    gsap.fromTo(wedges,{x:function(i,w){return w.dataset.x*78},y:function(i,w){return w.dataset.y*78}},{x:0,y:0,ease:'power2.out',scrollTrigger:{trigger:'.plate',start:'top 92%',end:'center 62%',scrub:.3}});
  });
  $$('details').forEach(function(d){d.addEventListener('toggle',function(){ScrollTrigger.refresh()})});
})();
