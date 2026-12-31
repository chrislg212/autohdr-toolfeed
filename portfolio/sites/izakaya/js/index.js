(function(){
  const d=document,root=d.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(still||!window.gsap||!window.ScrollTrigger)return; // the page is complete and calm without movement
  root.classList.add('move');gsap.registerPlugin(ScrollTrigger);
  const $=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
  /* 1. Through the cup. One number, p, drives everything, so scrolling back is exact. */
  const fits=$$('.fit'),view={p:0};let W,H,s0,cy;
  const size=()=>{W=innerWidth;H=$('.go .pin').clientHeight;s0=Math.min(H*.46,W*.62)/1200;cy=H*(W>H?.44:.43);draw()};
  function draw(){const p=view.p,s=s0*Math.pow(10/s0,p),fx=560,fy=600-17*Math.min(1,p*3),y=cy+(H/2-cy)*Math.min(1,p*1.6);
    const t=`translate(${W/2} ${y}) scale(${s}) translate(${-fx} ${-fy})`;fits.forEach(g=>g.setAttribute('transform',t))}
  size();addEventListener('resize',size);
  gsap.timeline({scrollTrigger:{trigger:'.go',start:'top top',end:'bottom bottom',scrub:.7},defaults:{ease:'none'}})
    .to(view,{p:1,duration:.72,ease:'power1.in',onUpdate:draw},0).fromTo('.name',{opacity:1,y:0},{opacity:0,y:-30,duration:.16},.04)
    .fromTo('.around li',{x:0,y:0,scale:1},{x:(i,n)=>(n.offsetLeft/n.parentNode.clientWidth-.5)*innerWidth*1.7,y:(i,n)=>(n.offsetTop/n.parentNode.clientHeight-.5)*innerHeight*1.5,scale:1.9,duration:.4,ease:'power1.in'},.02).set('.around',{autoAlpha:0},.44)
    .fromTo('.room',{scale:1.18},{scale:1,duration:.8},0).set('.hole',{autoAlpha:0},.73).fromTo('.home',{opacity:0,y:40},{opacity:1,y:0,duration:.14},.7).to({},{duration:.1},.9);
  /* 2. The cup is painted, then someone turns the light on. Once a visit, about two seconds, and it never blocks a link. */
  let seen;try{seen=sessionStorage.getItem('cup');sessionStorage.setItem('cup','1')}catch(e){}
  const st=$$('.draw');gsap.set(st,{strokeDasharray:'1 1.4',strokeDashoffset:0});
  if(!seen&&scrollY<40&&!d.hidden){
    const tl=gsap.timeline();gsap.set(st,{strokeDashoffset:1.15});
    tl.set('.room',{opacity:0},0).fromTo('.name>*',{opacity:0,y:14},{opacity:1,y:0,duration:.8,stagger:.12,ease:'power2.out'},1.35)
      .to(st[0],{strokeDashoffset:0,duration:1.05,ease:'power1.inOut'},.1).to(st[1],{strokeDashoffset:0,duration:.3,ease:'power2.out'},1.1).to(st[2],{strokeDashoffset:0,duration:.32,ease:'power2.out'},1.32)
      .from('.dot',{scale:0,transformOrigin:'50% 50%',duration:.18,ease:'power3.out'},1.62).to('.room',{opacity:1,duration:1.1,ease:'power2.inOut'},1.55);
    // plates set down around the cup
    tl.from('.around li',{opacity:0,duration:.35,stagger:.13},1.0).from('.around li>*',{x:(i,n)=>(n.parentNode.offsetLeft/innerWidth<.5?-1:1)*240,rotation:(i,n)=>n.parentNode.offsetLeft/innerWidth<.5?-14:14,scale:1.2,duration:.95,ease:'power3.out',stagger:.065},1.0);
    addEventListener('scroll',()=>tl.timeScale(4),{once:true,passive:true});
  }
  /* 3. Plates keep landing. The price never moves. */
  /* 3. The whole table is set: every plate glides into place while the page arrives, nothing more to scroll. */
  const li=$$('.table li');
  const t=gsap.timeline({defaults:{ease:'power2.out'},scrollTrigger:{trigger:'.table',start:'top 92%',end:'top 4%',scrub:.5}});
  li.forEach((n,i)=>{const x=()=>(n.offsetLeft/n.parentNode.clientWidth-.5)*innerWidth*.55,y=()=>(n.offsetTop/n.parentNode.clientHeight-.5)*innerHeight*.4;
    t.fromTo(n,{xPercent:-50,yPercent:-50,x,y,rotation:i%2?9:-9,scale:1.14,opacity:0},{x:0,y:0,rotation:0,scale:1,opacity:1,duration:.7},(i%5)*.06)});
  /* after the cup, whatever passes behind the header fades like on the other pages */
  gsap.fromTo('.veil',{opacity:0},{opacity:1,ease:'none',scrollTrigger:{trigger:'.table',start:'top 60%',end:'top top',scrub:true}});
  d.fonts&&d.fonts.ready.then(()=>ScrollTrigger.refresh());
})();
