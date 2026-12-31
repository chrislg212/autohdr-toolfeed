/* Takeout: the same dishes to go, in six words, with prices. */
(function(){const S=(id,n,o)=>({id,n,note:'',...o}),D=Dishes.DISH,SEC=Dishes.SEC;
/* Family packs are priced by phone, so they are written here and not in the menu data */
const pack=(n,k,d)=>({id:'ta-family-'+k,n,short:n,d,g:'takeout',photo:null});
const fam={id:'ta-family',n:'Family packs',note:'',g:'takeout',items:[
  pack('Family Delight',4,'38 pieces of sushi you choose, 4 seaweed salads, 6 spring rolls, 6 shrimp tempura, spicy beef and pineapple fried rice.'),
  pack('Family Fun',6,'38 pieces of sushi you choose, 6 seaweed salads, 6 spring rolls, 6 shrimp tempura, 6 dumplings, 6 crab wontons, calamari, General Tao chicken, spicy squid and pineapple fried rice.'),
  pack('Family Carnival',8,'64 pieces of sushi you choose, 8 seaweed salads, 6 spring rolls, 6 shrimp tempura, 6 dumplings, 6 crab wontons, calamari, spicy beef, General Tao chicken, mixed vegetables, seafood udon and Japanese fried rice.')]};
SEC[fam.id]=fam;fam.items.forEach((i,k)=>{i.s=fam;i.serves=[4,6,8][k];D[i.id]=i});
SEC['ta-party-tray'].items.forEach(i=>{const m=i.n.match(/^(\d+).*\((\d+)-(\d+)/);i.n=m[1]+' pieces';i.d=`For ${m[2]} to ${m[3]} people. `+i.d.replace(/(\d+) pieces nigiri/,'$1 nigiri').replace(/ & /,' and ').replace(/([1-9]\d*) (signature|regular maki) roll/g,(x,n,k)=>`${n} ${k==='signature'?'signature':'maki'} rolls`)});
SEC['ta-combo'].items.concat(SEC['ta-bento-box'].items).forEach(i=>{if(i.veg||i.n==='Veggie Lover')i.warn='The miso soup that comes with it is made with fish stock.'});
for(const id in D){const i=D[id];if(i.g!=='takeout')continue;
  if(/^miso soup$/i.test(i.n)){i.veg=0;i.warn='Made with dashi, which is fish stock. Not vegetarian.'}
  if(/^(wonton|dumpling) soup$/i.test(i.n))i.warn='Dashi is fish stock.';
  if(/^vegetable ramen$/i.test(i.n)){i.veg=0;i.warn='Our eat-in vegetarian ramen is made with bone broth. Ask about this one before you order.'}}
const groups=[
  {id:'t-meals',n:'Meals',subs:[S('ta-combo','Combos',{with:'With miso soup and seaweed salad'}),S('ta-bento-box','Bento',{with:'With miso soup and seaweed salad'}),S('ta-sashimi-combo','Sashimi',{note:'For 1 to 2 people',with:'With miso soup, seaweed salad and rice'}),S('ta-lunch-special','Lunch',{note:'Monday to Friday until 4 pm',with:'With miso soup and green salad'}),S('ta-bowl','Poke bowls')]},
  {id:'t-trays',n:'Trays',subs:[S('ta-party-tray','Party trays')]},
  {id:'t-family',n:'Family',subs:[S('ta-family','Family packs',{note:'For 4, 6 or 8 people'})]},
  {id:'t-sushi',n:'Sushi',subs:[S('ta-sashimi-nigiri','Sashimi & nigiri'),S('ta-torched-sushi','Torched',{note:'2 pieces each'}),S('ta-signature-roll','Signature',{note:'8 pieces each'}),S('ta-maki-roll','Maki',{note:'8 pieces each'}),S('ta-hand-roll','Hand rolls')]},
  {id:'t-kitchen',n:'Kitchen',subs:[S('ta-appetizers','Appetizers'),S('ta-soup-salad','Soup & salad'),S('ta-kitchen-signature','Grill'),S('ta-wok','Wok',{with:'With steamed rice'}),S('ta-dessert','Dessert')]},
  {id:'t-ramen',n:'Ramen & rice',subs:[S('ta-signature-ramen','Ramen'),S('ta-rice-noodle','Rice & noodles')]}];
const root=document.getElementById('dishes');
Dishes.mount(root,{menus:{takeout:{groups}},start:'takeout',hero:1,search:['takeout'],url:()=>'takeout.html',lead:`<a class="ord" href="${root.dataset.order}">Order online</a>`});
})();
