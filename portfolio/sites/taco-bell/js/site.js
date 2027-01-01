// Shared by both pages: gliding wheel, gliding highlight, travelling jumps.
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
if(window.gsap)gsap.registerPlugin(ScrollTrigger);

// A notched mouse wheel glides; trackpads send small or fractional steps and are left alone.
let goal=null,busy=false;
function step(){
  if(goal===null){busy=false;return}
  const d=goal-scrollY;
  if(Math.abs(d)<1){scrollTo({top:goal,behavior:'instant'});goal=null;busy=false;return}
  scrollTo({top:scrollY+(Math.abs(d)<6?Math.sign(d):d*.16),behavior:'instant'});requestAnimationFrame(step);
}
function travel(y){
  y=Math.max(0,Math.min(y,document.documentElement.scrollHeight-innerHeight));
  if(calm){goal=null;scrollTo({top:y,behavior:'instant'});return}
  goal=Math.round(y);if(!busy){busy=true;requestAnimationFrame(step)}
}
if(!calm)addEventListener('wheel',e=>{
  if(e.ctrlKey||e.defaultPrevented||document.querySelector('dialog[open]'))return;
  const notch=e.deltaMode===1||(Math.abs(e.deltaY)>=100&&Number.isInteger(e.deltaY)&&!e.deltaX);
  if(!notch){goal=null;return}
  e.preventDefault();travel((goal??scrollY)+(e.deltaMode===1?e.deltaY*34:e.deltaY));
},{passive:false});
for(const ev of['keydown','touchstart','mousedown'])addEventListener(ev,()=>{goal=null},{passive:true});

// Moves a group's highlight onto the chosen button, from wherever it is now.
function glideTo(box,el){const g=$('.glide',box);if(!g||!el)return;g.style.width=el.offsetWidth+'px';g.style.height=el.offsetHeight+'px';g.style.transform=`translate(${el.offsetLeft-g.offsetLeft}px,${el.offsetTop-g.offsetTop}px)`}
