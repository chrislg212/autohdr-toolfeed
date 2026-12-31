/* The price for your table. Prices come from EAST in base.js. */
(function(){
  const E=window.EAST,d=document,$=i=>d.getElementById(i),KEY='east-table-2',MAX=40,ONLINE=4; // their booking page: more than 4 people, please call
  const PRICE=Object.assign({},E.prices,{u2:{lunch:0,dinner:0}}),keys=Object.keys(PRICE);
  let st={n:{adult:2,senior:0,k10:0,k6:0,k3:0,u2:0},m:'dinner',all:false};
  try{const s=JSON.parse(sessionStorage.getItem(KEY));if(s){keys.forEach(k=>{const v=s.n[k];if(Number.isInteger(v)&&v>=0&&v<=MAX)st.n[k]=v});if(s.m==='lunch')st.m='lunch';st.all=!!s.all}}catch(e){}
  const who=$('who'),add=$('add'),total=$('total'),note=$('note'),book=$('book'),online=book.href,meals=[...d.querySelectorAll('.meal button')];
  const G={};keys.forEach((k,i)=>{const g=who.querySelector('[data-k="'+k+'"]');g.style.setProperty('--i',i);G[k]=g;
    g.querySelector('.less').onclick=()=>step(k,-1);g.querySelector('.plus').onclick=()=>step(k,1)});
  const people=()=>keys.reduce((a,k)=>a+st.n[k],0),sum=()=>keys.reduce((a,k)=>a+st.n[k]*PRICE[k][st.m],0);
  function step(k,by){if(st.n[k]+by<0||(by>0&&people()>=MAX))return;st.n[k]+=by;draw(true)}
  add.onclick=()=>{st.all=!st.all;if(!st.all)keys.slice(1).forEach(k=>st.n[k]=0);draw(true)};
  meals.forEach(b=>b.onclick=()=>{st.m=b.dataset.m;draw(true)});
  // the number: every digit has the same width, so nothing shakes while it counts
  let shown=null,raf=0;
  function paint(c){shown=c;const s=Math.floor(c/100).toLocaleString('en-CA'),z=String(c%100).padStart(2,'0');
    const w=t=>[...t].map(x=>x===','?'<i class="c">,</i>':'<i>'+x+'</i>').join('');total.innerHTML='<i class="s">$</i>'+w(s)+'<sup>.'+w(z)+'</sup>'}
  function count(to){cancelAnimationFrame(raf);const from=shown,t0=performance.now();
    if(from===null||from===to||matchMedia('(prefers-reduced-motion:reduce)').matches)return paint(to);
    const f=t=>{const p=Math.min(1,(t-t0)/360),e=1-Math.pow(1-p,3);paint(Math.round(from+(to-from)*e));if(p<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
  function draw(save){
    const t=people(),c=sum(),call=t>ONLINE;
    keys.forEach(k=>{const g=G[k],v=st.n[k];g.querySelector('b').textContent=v;g.classList.toggle('zero',!v);g.querySelector('.less').setAttribute('aria-disabled',!v);g.querySelector('.plus').setAttribute('aria-disabled',t>=MAX)});
    G.adult.querySelector('span').textContent=st.n.adult===1?'adult':'adults';
    who.classList.toggle('all',st.all);add.setAttribute('aria-expanded',st.all);add.textContent=st.all?'Only adults':'Add kids or seniors';
    meals.forEach(b=>{const on=b.dataset.m===st.m;b.setAttribute('aria-pressed',on);b.firstElementChild.classList.toggle('smile',on)});
    [...$('plates').children].forEach((p,i)=>p.classList.toggle('on',i<t)); // one plate on the table for each person
    total.classList.toggle('k',c>=100000);count(c);
    note.textContent=call?'Before tax and tip. More than 4? Please call.':'Before drinks, tax and tip';
    book.href=call?'tel:+19052283688':online;book.textContent=call?'Call to book':'Reserve';
    if(save){$('said').textContent=E.money(c)+' for '+t+(t===1?' person, ':' people, ')+st.m+'. '+(call?'Please call to book.':'');try{sessionStorage.setItem(KEY,JSON.stringify(st))}catch(e){}}
  }
  draw();
  d.querySelectorAll('tr[data-p]').forEach(r=>{const p=E.prices[r.dataset.p];r.cells[1].textContent=E.money(p.lunch);r.cells[2].textContent=E.money(p.dinner)});
  // the sign comes on when you get there
  const w=$('where');if('IntersectionObserver'in window)new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){w.classList.add('lit');o.disconnect()}},{threshold:.3}).observe(w);else w.classList.add('lit');
  // lines open slowly in place
  d.querySelectorAll('.more details').forEach(x=>{const s=x.firstElementChild,b=x.lastElementChild;let a=null;
    s.addEventListener('click',e=>{if(!b.animate||matchMedia('(prefers-reduced-motion:reduce)').matches)return;e.preventDefault();
      const opening=!x.open||x.dataset.going==='shut',from=x.open?b.offsetHeight:0;if(a)a.cancel();x.open=true;
      const cs=getComputedStyle(b),h=b.offsetHeight;x.dataset.going=opening?'open':'shut';
      a=b.animate([{height:from+'px',opacity:from?1:0,paddingTop:from?cs.paddingTop:0,paddingBottom:from?cs.paddingBottom:0},opening?{height:h+'px',opacity:1,paddingTop:cs.paddingTop,paddingBottom:cs.paddingBottom}:{height:0,opacity:0,paddingTop:0,paddingBottom:0}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});
      a.onfinish=()=>{if(!opening)x.open=false;x.dataset.going='';a=null}})});
})();
