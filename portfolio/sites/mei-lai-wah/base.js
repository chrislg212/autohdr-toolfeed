/* Shared by every page. window.M. Test any moment with ?now=2026-12-24T19:59 (New York time). */
(()=>{
const D=window.MLW,root=document.documentElement;
/* items = everything that can be added; a drink with sizes is one row on the menu (x.sizes) and one item per size here */
const items=D.menu.flatMap(g=>g.items.flatMap(x=>{x.g=g.id;return x.sizes?x.sizes.map(s=>(s.g=g.id,s.row=x.id,s)):[x]})),byId=Object.fromEntries(items.map(x=>[x.id,x]));
const money=c=>'$'+(c/100).toFixed(2);                       // prices are whole cents
const calm=()=>!window.gsap||matchMedia('(prefers-reduced-motion:reduce)').matches;
/* clock, always New York */
const test=new URLSearchParams(location.search).get('now');
function clock(){
  if(test){const[a,b]=test.split('T'),[h,m]=(b||'12:00').split(':').map(Number);return{d:new Date(a+'T12:00:00Z'),m:h*60+(m||0),ms:Date.parse(a+'T'+(b||'12:00')+':00Z')}}
  const p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value);
  return{d:new Date(`${p.year}-${p.month}-${p.day}T12:00:00Z`),m:+p.hour*60+ +p.minute,ms:Date.now()};
}
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],iso=d=>d.toISOString().slice(0,10),plus=(d,n)=>new Date(+d+n*864e5);
const t12=m=>{const h=Math.floor(m/60),n=m%60;return(h%12||12)+(n?':'+String(n).padStart(2,'0'):'')+(h<12?' am':' pm')};
const day=d=>D.closed&&D.closed[iso(d)]!==undefined?null:D.hours[d.getUTCDay()];   // [open,close] in minutes, or null
function open(){const n=clock(),h=day(n.d);
  if(h&&n.m>=h[0]&&n.m<h[1])return{open:true,text:'Open until '+t12(h[1])};
  if(h&&n.m<h[0])return{open:false,text:'Closed, opens today at '+t12(h[0])};
  let i=1;while(i<14&&!day(plus(n.d,i)))i++;const d=plus(n.d,i);return{open:false,text:`Closed, opens ${i===1?'tomorrow':DN[d.getUTCDay()]} at ${t12(day(d)[0])}`}}
/* photos: M.photo('name') -> {src,w,h,alt}; M.pic(item,'open'|'any') -> photo or null. Never another dish's picture */
const photo=n=>{const p=(window.PHOTOS||{})[n];return p?{name:n,src:`img/${n}.jpg`,w:p.w,h:p.h,alt:p.alt||''}:null};
const pic=x=>{const n=x&&x.photo;return n?photo(n):null};
window.M={D,items,byId,money,calm,clock,DN,iso,plus,t12,day,open,photo,pic};
const fill=()=>{document.querySelectorAll('[data-open]').forEach(e=>e.textContent=open().text);document.querySelectorAll('[data-price]').forEach(e=>{const x=byId[e.dataset.price];if(x)e.textContent=money(x.c)})};
const go=()=>{fill();setInterval(fill,30000)};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',go):go();
})();
