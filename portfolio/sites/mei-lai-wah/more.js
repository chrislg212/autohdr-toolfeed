/* "More, broken open". Shows only what the data sells, with the data's names and prices.
   None of the three: the cocktail bun, whole, stands alone. Not even that: the block goes away. */
(()=>{
const box=document.querySelector('[data-more]');if(!box||!window.M)return;
const not=/pineapple|pastry|soup|frozen|菠蘿/i,hay=x=>x.n+' '+(x.zh||'');
const three=[
 {id:'egg-yolk-bun-3-pcs',photo:'egg-yolk-custard-bun-open',is:/egg ?yolk|lava|流沙/i,say:'Soft white bun, runny yellow middle.'},
 {id:'red-bean-bun-4-pcs',photo:'red-bean-bun-open',is:/red bean.*bun|bun.*red bean|[豆紅]沙?豆?包/i,say:'Dark, soft red bean.'},
 {id:'big-bun-w-chicken-pork-egg',photo:'big-bun-cut',is:/\bbig bun|大包/i,say:'Some people call it a meal by itself.'}];
const spare={id:'cocktail-bun-coconut',photo:'cocktail-bun-top',is:/cocktail bun|雞尾包/i,say:'Coconut in the middle, sesame on top.'};
const find=t=>({...t,x:M.byId[t.id]||M.items.find(x=>!not.test(hay(x))&&t.is.test(hay(x)))});
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const alt={};box.querySelectorAll('[data-crop] img').forEach(i=>alt[i.parentNode.dataset.crop]=i.alt);
let list=three.map(find).filter(t=>t.x&&M.photo(t.photo)),title=list.length>1?'More, broken open':'One more, broken open';
if(!list.length){list=[find(spare)].filter(t=>t.x&&M.photo(t.photo));title='A cocktail bun, with no cocktail in it.'}
if(!list.length){box.hidden=true;return}
const shot=(t,k='')=>{const p=M.photo(t.photo);return`<figure class="more-shot ${k}" data-crop="${t.photo}"><img src="${p.src}" width="${p.w}" height="${p.h}" alt="${esc(p.alt||alt[t.photo]||t.x.n)}"></figure>`};
const words=(t,k='')=>{const x=t.x,m=x.n.match(/\s*\((\d+) pcs?\.?\)/i),n=m?+m[1]:1;
 return`<div class="more-words ${k}"><h3>${x.zh?`<span lang="zh-Hant">${esc(x.zh)}</span> `:''}${esc(m?x.n.replace(m[0],''):x.n)}</h3><p class="more-say">${t.say}</p><p class="more-cost"><span class="price">${M.money(x.c)}</span> for ${n} ${n===1?'bun':'buns'}</p></div>`};
const[a,...rest]=list,all=M.D.menu.reduce((s,g)=>s+g.items.length,0);box.dataset.n=list.length;
box.innerHTML=`<h2 id="more-h" class="more-h">${title}</h2>${shot(a,'more-lead')}${words(a,'more-first')}${rest.map(t=>`<div class="more-side">${shot(t)}${words(t)}</div>`).join('')}<p class="more-all"><a class="b" href="menu.html">See all ${all} on the menu</a></p>`;
})();
