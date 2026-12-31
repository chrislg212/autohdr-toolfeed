/* Home page: prices from the menu, letters that fill the line (narrow or wide, as on the sign), hours with today marked */
(()=>{
const {S,all,money,DN,MN,now,plus,wd,shut,span,isToday}=SY;
document.querySelectorAll('[data-hm-price]').forEach(e=>e.textContent=money(all.find(x=>x.n===e.dataset.hmPrice).p));

const phone=matchMedia('(max-width:760px)');
function fit(){
  document.querySelectorAll('.hm-fit').forEach(h=>{
    const W=h.clientWidth,first=h.tagName==='H1',spans=[...h.children],bits=[...h.querySelectorAll('i')];
    [...spans,...bits].forEach(e=>e.removeAttribute('style'));
    const rows=phone.matches?bits:spans,size=(e,f)=>e.style.fontSize=f+'px';
    const wide=(e,v)=>{e.style.fontStretch=v+'%';return e.getBoundingClientRect().width};
    if(first&&!phone.matches){ // the headline keeps one size; its longer line fills the width
      const f0=100;rows.forEach(e=>size(e,f0));
      const f=Math.min(f0*W*.99/Math.max(...rows.map(e=>wide(e,100))),innerHeight*.125);
      rows.forEach(e=>size(e,f));return}
    const cap=phone.matches?W*.2:Math.min(W*.098,innerHeight*.2);
    rows.forEach(e=>{
      const T=W*.99;size(e,cap);
      if(wide(e,62)>T){size(e,cap*T/wide(e,62));return}
      if(wide(e,125)<T){size(e,cap*T/wide(e,125));return}
      let a=62,b=125;for(let i=0;i<10;i++){const c=(a+b)/2;wide(e,c)>T?b=c:a=c}wide(e,a)});
  });
}
fit();document.fonts.ready.then(fit);
let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(fit,60)});

/* Monday to Sunday; a closed date within the coming week is said on its own day */
const next={};for(let i=0;i<7;i++){const d=plus(now.d,i);next[wd(d)]=d}
document.getElementById('hm-hours').innerHTML=[1,2,3,4,5,6,0].map(w=>{const d=next[w],c=shut(d);
  return`<li${isToday(d)?' class="on"':''}><span>${DN[w]}${isToday(d)?', today':''}</span><span>${c?`Closed ${MN[d.getUTCMonth()].slice(0,3)} ${d.getUTCDate()}`:span(...S.hours[w])}</span></li>`}).join('');
})();
