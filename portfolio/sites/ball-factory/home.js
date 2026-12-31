/* Movement on the home page. Everything is already in place without this file. */
(function(){
  var look=document.querySelector('.look'), inside=look.querySelector('.inside'), picks=[].slice.call(document.querySelectorAll('.fillings button')), get=document.querySelector('[data-get]'), all=[get.href,get.textContent], held='', want='';
  /* Onigiri: a filling shows what is inside. Pointing previews, pressing keeps it; the plate comes back when nothing is chosen. */
  function see(id){
    if(id===want)return; want=id;
    if(!id){look.classList.remove('open-one');inside.hidden=true;return}
    var im=new Image(); im.src='img/home-in-'+id+'.webp'; inside.hidden=true;
    (im.decode?im.decode():Promise.resolve()).then(function(){
      if(want!==id)return;
      inside.src=im.src; inside.alt=picks.filter(function(b){return b.dataset.in===id})[0].childNodes[1].data.trim()+', the filling'; inside.hidden=false; look.classList.add('open-one');
      if(inside.animate&&matchMedia('(prefers-reduced-motion:no-preference)').matches)inside.animate([{opacity:0,transform:'scale(.95)'},{opacity:1,transform:'none'}],{duration:180,easing:'cubic-bezier(.23,1,.32,1)'});
    }).catch(function(){if(want===id){look.classList.remove('open-one')}});
  }
  picks.forEach(function(b){
    b.addEventListener('click',function(){
      if(matchMedia('(max-width:899px)').matches){ /* phone: the row opens its own picture and nothing else closes */
        var on=b.getAttribute('aria-pressed')!=='true', t=b.querySelector('.thumb'); b.setAttribute('aria-pressed',on); if(on&&t)t.src='img/home-in-'+b.dataset.in+'.webp'; return;
      }
      var on=b.getAttribute('aria-pressed')!=='true', a=b.nextElementSibling; picks.forEach(function(x){x.setAttribute('aria-pressed',on&&x===b)});
      held=on&&b.dataset.in||''; see(held); get.href=on?a.href:all[0]; get.textContent=on?a.textContent:all[1];
    });
    if(matchMedia('(hover:hover)').matches){b.addEventListener('mouseenter',function(){see(b.dataset.in||'')});b.addEventListener('mouseleave',function(){see(held)})}
  });

  /* Visit: the ring is the day, noon at the top; the bead sits at the time in New York. */
  function clock(){
    var s=BBF.at(), a=(s.min/1440*2*Math.PI)+Math.PI, n=document.querySelector('.clock .now');
    n.setAttribute('cx',(220+180*Math.sin(a)).toFixed(1)); n.setAttribute('cy',(220-180*Math.cos(a)).toFixed(1));
    document.querySelector('[data-state]').textContent=s.holiday?'Holiday':s.open?'Open':'Closed';
    document.querySelector('[data-then]').textContent=s.holiday?'please call first':s.open?'until 6 pm today':s.min<480?'opens at 8 am today':s.next?'holiday tomorrow, call first':'opens at 8 am tomorrow';
  }
  clock(); document.addEventListener('bbf:now',clock);

  var root=document.documentElement, first=root.classList.contains('pressing');
  function done(){root.classList.remove('pressing')}
  if(!window.gsap){done();return}
  gsap.registerPlugin(ScrollTrigger);

  /* 1. The iron in the header comes down, presses the dorayaki and goes back up. */
  function press(){
    var iron=document.querySelector('.iron'), ink=iron.querySelector('img'), hot=document.querySelector('.hot'), plain=document.querySelector('.plain');
    var a=ink.getBoundingClientRect(), at=getComputedStyle(hot).transform;
    gsap.set(plain,{opacity:1,animation:'none'}); gsap.set(hot,{transform:'none'}); var b=hot.getBoundingClientRect(); gsap.set(hot,{clearProps:'transform'});
    var up={x:a.left+a.width/2-(b.left+b.width/2), y:a.top+a.height/2-(b.top+b.height/2), scaleX:a.width/b.width, scaleY:a.width/b.width, rotation:0, skewX:0};
    var m=at.match(/-?[\d.]+/g).map(Number), sx=Math.hypot(m[0],m[1]), rot=Math.atan2(m[1],m[0]), det=m[0]*m[3]-m[1]*m[2];
    var down={x:0,y:0,scaleX:sx,scaleY:det/sx,rotation:rot*180/Math.PI,skewX:Math.atan2(m[0]*m[2]+m[1]*m[3],det)*180/Math.PI};
    gsap.set(hot,{zIndex:60});
    var tl=gsap.timeline({onComplete:function(){gsap.set(['.cake>img',ink],{clearProps:'all'});done();try{sessionStorage.pressed=1}catch(e){}}});
    tl.set(hot,up)
      .to(hot,{opacity:1,duration:.22,ease:'none'},.15).to(ink,{opacity:0,duration:.22,ease:'none'},.15)
      .to(hot,Object.assign({duration:.55,ease:'power3.in'},down),.3)
      .to('.cake>img:not(.hot)',{scale:.985,transformOrigin:'50% 90%',duration:.09,ease:'power2.out',yoyo:true,repeat:1},.85)
      .set(plain,{opacity:0},.92)
      .to(hot,Object.assign({duration:.6,ease:'power2.inOut'},up),1.08)
      .to(ink,{opacity:1,duration:.25,ease:'none'},1.5).to(hot,{opacity:0,duration:.25,ease:'none'},1.5);
  }
  if(first){
    var im=[].slice.call(document.querySelectorAll('.cake img'));
    var go=function(){if(go.did)return;go.did=1;if(scrollY<innerHeight*.4)press();else done()};
    Promise.all(im.map(function(i){return i.decode?i.decode().catch(function(){}):0})).then(go); setTimeout(go,1600);
  }

  gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',function(){
    /* 2. The green rises over the white wall as you scroll, the way a bowl fills. */
    gsap.to('.table',{yPercent:0,y:function(){return -innerHeight*.62},ease:'none',scrollTrigger:{trigger:'.open',start:'top top',end:'bottom 30%',scrub:true,invalidateOnRefresh:true}});
    /* 3. The party tray is turned towards you, as a tray on a table is. */
    gsap.fromTo('.tray',{rotation:-70},{rotation:12,ease:'none',scrollTrigger:{trigger:'.party',start:'top bottom',end:'bottom top',scrub:.4}});
  });
})();
