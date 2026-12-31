/* Build a plate: draws itself into every [data-plate]. Prices, photos and days come from base.js. */
(()=>{
const {mains,sides,LOOK,sideImg,money,calm,S}=SY;
const by=n=>sides.find(x=>x.n===n),SASSY=by('Sassy Rice');
const q=s=>s.replace(/'/g,'’');
/* short names for the small buttons */
const N={"Sylvia's Down Home Fried Chicken":'Fried Chicken',"Sylvia's Smothered Chicken":'Smothered Chicken','Oven Baked Half Chicken':'Baked Half Chicken','Pork Ribs & Chicken':'Ribs & Chicken','Carolina Style Catfish':'Carolina Catfish',"Grandma Julia's Cornmeal Fried Whiting":'Julia’s Fried Whiting','Grilled Atlantic Bar-B-Que Salmon':'Bar-B-Que Salmon','Traditional Collard Greens':'Collard Greens','Vegetarian Collard Greens':'Vegetarian Greens','Baked Macaroni & Cheese':'Mac & Cheese'};
const nm=x=>N[x.n]||q(x.n);
const say={'Traditional Collard Greens':'greens','Vegetarian Collard Greens':'greens','Baked Macaroni & Cheese':'mac & cheese'};
const img=(src,alt,pos)=>`<img src="${src}" alt="${alt||''}"${pos?` style="object-position:${pos}"`:''} draggable="false">`;
const word=t=>`<span class="pl-word">${t}</span>`;
const sassyOk=()=>SASSY.days.includes(SY.wd(SY.day))&&!SY.shut(SY.day);

function plate(root){
  const st={m:mains.find(x=>x.n==='Bar-B-Que Ribs'),two:false,s:[],slot:0,tab:'m',held:false,mine:false}; // held: the visitor pressed one side on the plate, so picks stay on it. mine: they have picked a side, so both sides stay through every main
  const look=()=>st.m.p2&&st.two?LOOK.two:LOOK[st.m.n];
  const pair=()=>look().pair.map(by);
  const base=()=>st.m.p2&&st.two?st.m.p2:st.m.p,plus=x=>x.prem?2:0;
  const total=()=>base()+plus(st.s[0])+plus(st.s[1]);
  const isPair=()=>pair().every(x=>st.s.includes(x));
  st.s=pair();

  root.classList.add('pl');
  root.innerHTML=`<div class="pl-in">
  <div class="pl-head"><h2>Build a plate</h2><p>Pick one main and two sides. Homemade cornbread comes with it.</p></div>
  <div class="pl-cloth">
    <div class="pl-slot pl-m"><button data-see="m"><span class="pl-crop"></span><span class="pl-cap"></span></button><div class="pl-chops" role="group" aria-label="How many chops"></div></div>
    <div class="pl-slot pl-s1"><button data-see="0"><span class="pl-crop"></span><span class="pl-cap"></span></button></div>
    <div class="pl-slot pl-s2"><button data-see="1"><span class="pl-crop"></span><span class="pl-cap"></span></button></div>
    <div class="pl-slot pl-c"><span class="pl-crop">${img('img/side-cornbread.jpg','Two pieces of homemade cornbread')}</span><span class="pl-cap"><span>Cornbread</span><i class="pl-inc">Included</i></span></div>
    <div class="pl-total"><span class="say">Total</span><output aria-live="polite"></output><p class="pl-sum"></p><p class="pl-tax">Before tax and tip</p></div>
  </div>
  <div class="pl-tray">
    <div class="pl-tabs" role="group" aria-label="What to pick"><button data-tab="m">One main</button><button data-tab="s">Two sides</button></div>
    <div class="pl-order"><p class="pl-sum pl-again"></p><p>Opens ChowNow. Choose your plate again there.</p><a class="b" href="${S.links.order}" target="_blank" rel="noopener">Order pickup</a></div>
    <div class="pl-picks" data-of="m">${mains.map((x,i)=>{const l=LOOK[x.n];return`<button data-main="${i}"><span class="pl-pic">${l.close?img(l.close):word(nm(x)).replace('<span','<span aria-hidden="true"')}</span><span class="pl-nm"><span${l.close?'':' class="say"'}>${nm(x)}</span> <b>${x.p2?`${money(x.p)} or ${money(x.p2)}`:money(x.p)}</b></span></button>`}).join('')}</div>
    <div class="pl-picks" data-of="s">${sides.map((x,i)=>`<button data-side="${i}"><span class="pl-pic">${sideImg(x)?img(sideImg(x)):word(nm(x)).replace('<span','<span aria-hidden="true"')}</span><span class="pl-nm"><span${sideImg(x)?'':' class="say"'}>${nm(x)}</span>${x.prem?' <b>+$2</b>':x===SASSY?' <small>Friday to Sunday</small>':''}</span></button>`).join('')}</div>
  </div></div>`;
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];
  const crop={m:$('.pl-m .pl-crop'),0:$('.pl-s1 .pl-crop'),1:$('.pl-s2 .pl-crop')},shown={};

  /* a dish is set down over the last one; pressing fast only ever leaves the newest */
  function setDown(k,html){
    if(shown[k]===html)return;const first=!shown[k];shown[k]=html;
    const c=crop[k],w=document.createElement('span');w.className='pl-dish';w.innerHTML=html;
    const old=[...c.children];old.slice(0,-1).forEach(e=>e.remove());c.append(w);
    const clear=()=>{while(c.firstChild&&c.firstChild!==w&&c.contains(w))c.firstChild.remove()};
    if(first||calm||!w.animate)return clear();
    w.animate([{transform:'translateX(100%)'},{transform:'none'}],{duration:280,easing:'cubic-bezier(.23,1,.32,1)'}).onfinish=clear;
  }
  function draw(){
    const l=look(),p=isPair(),T=st.tab;
    const seen=l.pair.filter(n=>!(l.own||[]).includes(n)).map(n=>nm(by(n))).join(' and ');
    setDown('m',l.full?(p?img(l.full,`${q(st.m.n)}${seen?` with ${seen}`:''}`,l.pos):img(l.close,q(st.m.n))):word(q(st.m.n)));
    st.s.forEach((x,i)=>{setDown(i,sideImg(x)?img(sideImg(x),nm(x)):word(nm(x)));$(`[data-see="${i}"] .pl-cap`).innerHTML=`<span>${nm(x)}</span><i${x.prem?'':' class="pl-inc"'}>${x.prem?'+$2':'Included'}</i>`});
    $('[data-see=m] .pl-cap').innerHTML=`<span><span class="pl-long">${q(st.m.n)}</span><span class="pl-short">${nm(st.m)}</span></span>${st.m.p2?'':`<i>${money(base())}</i>`}`;
    const ch=$('.pl-chops');ch.hidden=!st.m.p2;
    if(st.m.p2){if(!ch.children.length)ch.innerHTML=`<button data-two="">One chop, ${money(st.m.p)}</button><button data-two="1">Two chops, ${money(st.m.p2)}</button>`;[...ch.children].forEach(b=>b.setAttribute('aria-pressed',!!b.dataset.two===st.two))}
    $('output').textContent=money(total());
    const pr=st.s.filter(x=>x.prem);
    const sum=`${money(base())} ${l.say}`+(pr.length?pr.map(x=>`, $2 ${say[x.n]}`).join(''):', sides included');$$('.pl-sum').forEach(e=>e.textContent=sum);
    $$('[data-see]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.see==='m'?T==='m':T==='s'&&st.held&&+b.dataset.see===st.slot));
    $$('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===T));
    $$('[data-of]').forEach(e=>e.hidden=e.dataset.of!==T);
    $$('[data-main]').forEach((b,i)=>b.setAttribute('aria-pressed',mains[i]===st.m));
    $$('[data-side]').forEach((b,i)=>{b.setAttribute('aria-pressed',st.s.includes(sides[i]));if(sides[i]===SASSY)b.disabled=!sassyOk()});
    root.dataset.total=total();
  }
  function side(x){
    st.mine=true;
    const at=st.s.indexOf(x);if(at>=0)return;             // already on the plate: never twice
    st.s[st.slot]=x;if(!st.held)st.slot=1-st.slot;         // two picks in a row fill both sides
  }
  root.addEventListener('click',e=>{
    const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset,was=st.tab;
    if(d.main!==undefined){const x=mains[d.main];if(x!==st.m){st.m=x;st.two=false;if(!st.mine)st.s=pair();st.slot=0;st.held=false}}
    else if(d.side!==undefined)side(sides[d.side]);
    else if(d.two!==undefined){st.two=!!d.two;if(!st.mine)st.s=pair()}
    else if(d.tab){st.tab=d.tab;st.held=false;st.slot=0}
    else if(d.see==='m')st.tab='m';
    else if(d.see){st.tab='s';st.slot=+d.see;st.held=true}
    draw();
    /* on a phone the tabs stay in sight: a new row of choices starts right under them */
    if(st.tab!==was&&matchMedia('(max-width:760px)').matches){
      const up=$('.pl-picks:not([hidden])').getBoundingClientRect().top-$('.pl-tabs').getBoundingClientRect().bottom;
      if(up<0)scrollBy(0,up-2);
    }
  });
  document.addEventListener('sy:day',()=>{
    if(!sassyOk()&&st.s.includes(SASSY)){const i=st.s.indexOf(SASSY);st.s[i]=[...pair(),...sides].find(x=>x!==SASSY&&!st.s.includes(x))}
    draw();
  });
  draw();
  /* a link to the plate lands with the heading right under the bars, whatever space its section has above it */
  const box=root.closest('#plate'),land=()=>{const c=getComputedStyle(box);box.style.scrollMarginTop=14+(parseFloat(c.getPropertyValue('--nav'))||0)-(root.getBoundingClientRect().top-box.getBoundingClientRect().top)+'px'};
  if(box){land();addEventListener('resize',land)}
  root.plate={st,total,draw};
}
document.querySelectorAll('[data-plate]').forEach(plate);
/* fetch the big pictures once the page is up, so a press never waits */
const warm=()=>Object.values(LOOK).forEach(l=>{if(l.full)new Image().src=l.full});
document.readyState==='complete'?warm():addEventListener('load',()=>setTimeout(warm,300));
})();
