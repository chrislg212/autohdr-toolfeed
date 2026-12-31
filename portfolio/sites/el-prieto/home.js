(function(){
const calm=matchMedia('(prefers-reduced-motion:reduce)'),phone=matchMedia('(max-width:899px) and (min-height:481px)'),N=42,$=s=>document.querySelector(s);
/* The hand. Everything is in the frames' own 1540 x 810 space (a tool may reach 460 further up). Frames are cut to what they show; BOX says where each one sits, so words, lines and food stay together at any size.
   at = frame where that part lands; to = [frame, x, y] points on that part of the food, followed as the taco moves; l = where its word stands. */
const BOX={0:[228.9,416.1,1311.1,393.9],1:[236.7,432.2,1303.3,377.8],2:[242.2,425.0,1297.8,385.0],10:[255.6,403.9,1284.4,406.1],11:[244.4,396.7,1295.6,413.3],12:[212.8,-460.0,1009.4,1270.0],14:[243.9,466.7,885.6,343.3],15:[248.9,439.4,831.1,370.6],16:[246.1,410.6,820.0,399.4],17:[241.7,385.6,1298.3,424.4],18:[227.8,386.1,1312.2,423.9],19:[230.0,400.6,1310.0,409.4],20:[271.1,431.1,1268.9,378.9],21:[255.6,427.8,743.9,382.2],22:[253.9,423.3,746.7,386.7],24:[0.0,-459.4,1540.0,1269.4],25:[0.0,-459.4,1540.0,1269.4],28:[254.4,425.6,1285.6,384.4],29:[254.4,425.6,1285.6,384.4],30:[254.4,426.7,1285.6,383.3],31:[252.2,425.6,1100.6,384.4],32:[252.2,423.9,1125.6,386.1],35:[250.0,-459.4,832.8,1269.4],36:[256.1,-459.4,842.2,1269.4],37:[262.2,-459.4,778.9,1269.4],38:[266.1,-459.4,742.8,1269.4],39:[261.7,-459.4,733.9,1269.4],40:[236.7,402.8,800.6,407.2],41:[253.9,405.6,798.3,404.4]};
const file=i=>i>2&&i<5?2:i>4&&i<10?10:i==13?14:i==23?22:i==26||i==27?28:i==33||i==34?32:i; // the same picture is loaded once
const PARTS=[{at:0,to:[[0,280,590],[11,300,560],[12,297,638],[13,296,614],[14,296,614],[16,302,634],[17,308,600],[19,305,600],[20,313,610],[21,278,571],[23,278,571],[24,280,564],[26,283,567],[29,283,567],[32,283,567],[34,283,567],[35,266,600]],l:[85,440],side:'l'},
 {at:5,to:[[11,700,520],[12,649,639],[13,665,645],[14,665,645],[16,688,650],[17,690,628],[20,690,600],[21,765,600],[23,765,600],[24,669,562],[25,665,560],[26,690,612],[29,690,612],[32,672,600],[34,672,600],[35,660,636],[38,680,665],[41,708,661]],l:[1010,480]},
 {at:12,to:[[12,589,673],[13,605,682],[14,605,682],[15,613,674],[16,640,698],[17,613,658],[19,613,642],[20,597,634],[21,759,694],[23,759,694],[24,606,630],[25,600,636],[26,597,653],[29,597,653],[32,597,645],[34,597,645],[35,580,686],[38,590,690],[41,615,672]],l:[1010,570]},
 {at:21,to:[[21,700,497],[23,700,497],[24,742,567],[25,742,572],[26,752,632],[29,752,632],[32,735,620],[34,735,620],[35,728,640],[38,750,640],[41,756,650]],l:[1010,390]},
 {at:25,to:[[25,600,480],[26,645,498],[29,645,498],[32,630,522],[34,630,522],[35,680,582],[38,692,565],[41,690,535]],l:[1010,300]},
 {at:36,to:[[36,480,440],[38,560,460],[41,600,470]],l:[1010,210]}];
const point=(t,f)=>{let b=t.findIndex(k=>k[0]>=f);if(b<0)return t[t.length-1].slice(1);if(!b)return t[0].slice(1);const p=t[b-1],n=t[b],u=(f-p[0])/(n[0]-p[0]);return[p[1]+(n[1]-p[1])*u,p[2]+(n[2]-p[2])*u]};
const cv=$('#hand'),cx=cv.getContext('2d'),make=$('.make'),svg=$('#lines'),lis=[...document.querySelectorAll('#parts li')],im=[];let want=0,shown=-1,loaded=0;
const paths=PARTS.map(()=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('pathLength',1);svg.append(p);return p});
function place(){const u=1540/svg.clientWidth;svg.style.strokeWidth=2.6*u;PARTS.forEach((p,i)=>{const li=lis[i],[tx,ty]=point(p.to,want),[x,y]=p.l;
  if(phone.matches){li.style.left='';li.style.top='';li.style.setProperty('--ly',(318/810*100)+'%');paths[i].setAttribute('d',`M${360+li.offsetWidth*u/2} ${318+22*u}L${tx} ${ty}`);return}
  li.style.left=x/1540*100+'%';li.style.top=y/810*100+'%';
  paths[i].setAttribute('d',p.side=='l'?`M${x+li.offsetWidth/svg.clientWidth*770} ${y+30}L${tx} ${ty}`:`M${x-14} ${y}L${x-60} ${y}L${tx} ${ty}`)})}
function near(i){i=file(i);for(let k=0;k<N;k++){if(im[i-k]?.ok)return i-k;if(im[i+k]?.ok)return i+k}return -1}
function draw(){const i=near(want);if(i<0||i==shown)return;shown=i;const b=BOX[i],z=cv.width/1540;cx.clearRect(0,0,cv.width,cv.height);cx.drawImage(im[i],b[0]*z,(b[1]+460)*z,b[2]*z,b[3]*z)}
function get(i){i=file(i);if(im[i])return;const a=im[i]=new Image;a.onload=()=>a.decode().catch(()=>{}).then(()=>{a.ok=1;if(Math.abs(i-file(want))<6||shown<0)draw()});a.src='img/hand/'+String(i).padStart(2,'0')+'.webp'}
[0,41,8,16,23,30,36].forEach(get);
let rest=()=>{rest=()=>{};for(let i=0;i<N;i++)get(i)};if(document.readyState=='complete')rest();else addEventListener('load',()=>rest());
function words(f){let last=-1;PARTS.forEach((p,i)=>{const on=f>=p.at;if(on)last=i;lis[i].classList.toggle('on',on);paths[i].classList.toggle('on',on)});lis.forEach((l,i)=>{l.classList.toggle('last',i==last);paths[i].classList.toggle('last',i==last)})}
/* Taco Tuesday: the free one rolls in with the scroll */
const free=$('.free'),three=$('.three');
let run=0,was=-1;
function frame(){run=0;const V=innerHeight,r=make.getBoundingClientRect();
  if(r.top<V*1.5)rest();
  const p=calm.matches?1:Math.min(1,Math.max(0,-r.top/(r.height-V)));want=Math.round(Math.min(1,p/.84)*(N-1));draw();if(want!=was){was=want;place()}words(want);
  const t=three.getBoundingClientRect(),s=(V-t.top-t.height*.25)/(V*.5);three.style.setProperty('--in',calm.matches?1:Math.min(1,Math.max(0,s)).toFixed(3))}
const go=()=>{run=run||requestAnimationFrame(frame)};
addEventListener('scroll',go,{passive:true});addEventListener('resize',()=>{place();go()});(document.fonts?.ready||Promise.resolve()).then(place);place();frame();
/* The salsa bar film plays once, when it is in view */
const bar=$('#bar');if(!calm.matches&&'IntersectionObserver' in window)new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();bar.play().catch(()=>{})}},{threshold:.45}).observe(bar);
/* Next event from their own calendar, gone the day after */
const EV=[['2026-12-31',"New Year's Eve<br>Thursday, December 31, 11 AM to 1 AM"],['2027-02-14',"Valentine's Day<br>Sunday, February 14, 11 AM to 1 AM"],['2027-03-17',"St. Patrick's Day<br>Wednesday, March 17, 11 AM to 1 AM"]],today=new Date().toLocaleDateString('en-CA',{timeZone:'America/New_York'}),n=EV.find(e=>e[0]>=today);
if(n){const p=$('#next');p.hidden=false;p.innerHTML='<b>Next: '+n[1].replace('<br>','</b><br>')}
})();
