/* Shared by every page: New York time, days, prices, photos. Loaded after data.js. Everything is on window.SY.
   ?now=2026-12-27T13:00 on any page shows another moment. */
(()=>{
const S=window.SYLVIAS,I='img/',K=I;
const DN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
const calm=!window.gsap||matchMedia('(prefers-reduced-motion:reduce)').matches;
const money=p=>'$'+(p%1?p.toFixed(2):p);
const all=S.menu.flatMap(g=>g.items),grp=i=>S.menu.find(g=>g.id===i);
const test=new URLSearchParams(location.search).get('now');
function clock(){
  if(test){const[a,b]=test.split('T'),[h,m]=(b||'12:00').split(':').map(Number);return{d:new Date(a+'T12:00:00Z'),h:h+(m||0)/60}}
  const p={};new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).forEach(x=>p[x.type]=x.value);
  return{d:new Date(`${p.year}-${p.month}-${p.day}T12:00:00Z`),h:+p.hour+p.minute/60};
}
const iso=d=>d.toISOString().slice(0,10),plus=(d,n)=>new Date(+d+n*864e5),wd=d=>d.getUTCDay();
const t12=h=>{const H=Math.floor(h),m=Math.round((h-H)*60);return h===12?'noon':(H%12||12)+(m?':'+String(m).padStart(2,'0'):'')+(H<12?' AM':' PM')};
const span=(a,b)=>`${t12(a).replace((a<12)===(b<12)?/ [AP]M/:/$^/,'')} to ${t12(b)}`;
const up=s=>s[0].toUpperCase()+s.slice(1);
const nice=d=>`${MN[d.getUTCMonth()]} ${d.getUTCDate()}`,shut=d=>S.closed[iso(d)];
const nextOpen=d=>{let x=plus(d,1);while(shut(x))x=plus(x,1);return x};
const now=clock();
const isToday=d=>iso(d)===iso(now.d),isTom=d=>iso(d)===iso(plus(now.d,1));
const over=()=>now.h>=S.hours[wd(now.d)][1];
const startDay=()=>shut(now.d)||over()?nextOpen(now.d):now.d;
const dayName=d=>isToday(d)?'Today':isTom(d)?'Tomorrow':DN[wd(d)];
function status(){
  const h=S.hours[wd(now.d)];
  if(!shut(now.d)&&now.h>=h[0]&&now.h<h[1])return`Open until ${t12(h[1])}`;
  if(!shut(now.d)&&now.h<h[0])return`Opens at ${t12(h[0])}`;
  const o=nextOpen(now.d);return`Closed, opens ${isTom(o)&&!shut(now.d)?'tomorrow':DN[wd(o)]} at ${t12(S.hours[wd(o)][0])}`;
}
const spec=w=>S.specials.filter(x=>x.days.includes(w));
const short={'Grilled BBQ Short Ribs of Beef':'BBQ Short Ribs of Beef','Chitterlings with Hog Maws':'Chitterlings'};
const sh=x=>short[x.n]||x.n;
const has=(o,w)=>o.days.includes(w);


/* mains, sides and which photo shows what. full = the restaurant's photo, pair = the two sides seen in it, own = a side of the pair that is not in the photo */
const mains=['chicken','pork','seafood'].flatMap(g=>grp(g).items),sides=grp('sides').items.filter(x=>!x.extra);
const Y='Candied Yams',G='Traditional Collard Greens',M='Baked Macaroni & Cheese',B='String Beans';
const LOOK={
  "Sylvia's Down Home Fried Chicken":{full:K+'fried-chicken.jpg',pos:'50% 68%',close:I+'main-fried-chicken.jpg',pair:[Y,'Black Eyed Peas'],say:'fried chicken'},
  "Sylvia's Smothered Chicken":{pair:['Steamed Rice',B],own:['Steamed Rice',B],say:'smothered chicken'},
  'Oven Baked Half Chicken':{full:K+'baked-chicken.jpg',pos:'50% 40%',close:I+'main-baked-chicken.jpg',pair:[M,B],say:'half chicken'},
  'Bar-B-Que Ribs':{full:K+'ribs-wide.jpg',pos:'42% 50%',close:I+'main-ribs.jpg',pair:[G,M],say:'ribs'},
  'Pork Chops':{full:K+'pork-chop.jpg',pos:'50% 35%',close:I+'main-pork-chop.jpg',pair:[M,B],say:'one pork chop'},
  two:{full:K+'chop-wide.jpg',pos:'62% 50%',close:I+'main-pork-chop-2.jpg',pair:[Y,B],say:'two pork chops'},
  'Pork Ribs & Chicken':{full:K+'ribs-chicken-wide.jpg',pos:'50% 88%',close:I+'main-ribs-chicken.jpg',pair:[M,B],say:'ribs and chicken'},
  'Carolina Style Catfish':{full:K+'catfish.jpg',pos:'50% 72%',close:I+'main-catfish.jpg',pair:[G,'Grits'],say:'catfish'},
  "Grandma Julia's Cornmeal Fried Whiting":{full:K+'whiting-wide.jpg',pos:'50% 50%',close:I+'main-whiting.jpg',pair:['Grits',B],own:[B],say:'whiting'},
  'Grilled Atlantic Bar-B-Que Salmon':{full:K+'salmon.jpg',pos:'50% 50%',close:I+'main-salmon.jpg',pair:['Pickled Beets','Potato Salad'],own:['Potato Salad'],say:'salmon'}
};

const sideImg=x=>x.n===Y?I+'side-yams.jpg':x.img?I+'side-'+x.img+'.jpg':'';
/* the photo for any dish in a list, or '' when there is none. Never borrow another dish's photo. */
const photo=x=>LOOK[x.n]?LOOK[x.n].full||'':x.n===Y?I+'side-yams.jpg':x.img&&x.img!=='watermelon-salad'?K+x.img+'.jpg':'';
const dayWord=d=>{const w=wd(d);return shut(d)?'Closed':w===3?'Oxtails':w===4?'Stewed Turkey Wings':w===1||w===2?'$17 lunch':'BBQ Short Ribs'};
const todayLine=()=>{const d=startDay(),s=spec(wd(d))[0];return`${shut(now.d)?'Closed today. ':''}${dayName(d)}: ${s?`${sh(s)}, ${money(s.p)}`:`${money(S.lunch.p)} lunch, noon to 4 PM`}`};
/* the week and the plate talk through this: document event 'sy:day' with detail.date */
const setDay=d=>{SY.day=d;document.dispatchEvent(new CustomEvent('sy:day',{detail:{date:d}}))};
window.SY={S,DN,MN,calm,money,all,grp,now,iso,plus,wd,t12,span,up,nice,shut,nextOpen,isToday,isTom,over,startDay,dayName,status,spec,sh,has,mains,sides,LOOK,sideImg,photo,dayWord,todayLine,setDay,day:startDay()};
/* while someone builds a plate on a phone the header stays away, so nothing moves under the thumb */
const onPlate=()=>[...document.querySelectorAll('[data-plate]')].some(e=>{const r=e.getBoundingClientRect();return r.top<120&&r.bottom>innerHeight*.45});
/* phone header: away going down, back going up, always there for keyboard focus */
const phone=matchMedia('(max-width:760px)'),root=document.documentElement;let ly=scrollY;
addEventListener('scroll',()=>{const y=Math.max(0,scrollY),d=y-ly;if(Math.abs(d)<10)return;root.classList.toggle('bar-off',phone.matches&&y>160&&(d>0||onPlate()));ly=y},{passive:true});
/* a jump up the page brings the header back, so leave room for it */
document.addEventListener('click',e=>{const l=e.target.closest('a[href*="#"]'),t=l&&l.pathname===location.pathname&&l.hash.length>1&&document.getElementById(l.hash.slice(1));if(t)root.style.scrollPaddingTop=phone.matches&&t.getBoundingClientRect().top<0?'108px':''},true);
document.addEventListener('focusin',e=>{if(e.target.closest('.bar'))root.classList.remove('bar-off')});
const fill=()=>{document.querySelectorAll('[data-status]').forEach(e=>e.textContent=status());document.querySelectorAll('[data-today]').forEach(e=>e.textContent=todayLine())};
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',fill):fill();
})();
