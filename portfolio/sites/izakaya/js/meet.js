/* Two halves of a line meet as you scroll to them. The line is complete and readable without this. */
(function(){if(!window.gsap||!window.ScrollTrigger)return;gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(min-width:821px) and (prefers-reduced-motion:no-preference)',()=>{
    document.querySelectorAll('[data-meet]').forEach(l=>{const [a,b]=l.children;if(!b)return;
      gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:l,start:'top 98%',end:'top 56%',scrub:.5}})
        .fromTo(a,{x:()=>-innerWidth*.3,opacity:0},{x:0,opacity:1},0).fromTo(b,{x:()=>innerWidth*.3,opacity:0},{x:0,opacity:1},0)})})})();
