/* The menu: which sections sit under which word. */
(function(){const E=window.EAST,S=(id,n,o)=>({id,n,...o}),price=m=>E.money(E.prices.adult[m]),quiet={note:''};
const eat=[
  {id:'g-sashimi',n:'Sashimi',face:'sashimi-salmon',subs:[S('sashimi','Sashimi',{note:'',turn:{lunch:{n:'Sashimi is on the dinner menu',face:'sashimi-salmon'}}})]},
  {id:'g-sushi',n:'Sushi',subs:[S('sushi','Sushi',quiet),S('torched','Torched & pressed',{note:'',turn:{lunch:{n:'Torched sushi is on the dinner menu',face:'torched-torched-salmon-sushi'}}}),S('bar','Cakes & specials',quiet)]},
  {id:'g-rolls',n:'Rolls',face:'signature-black-dragon-roll',subs:[S('signature','Signature',{note:'',late:1,turn:{lunch:{n:'Dragon rolls are on the dinner menu',face:'signature-black-dragon-roll'}}}),S('maki','Maki',quiet),S('hand','Hand rolls',quiet)]},
  {id:'g-grill',n:'Grill',subs:[S('kitchen','Kitchen plates',quiet),S('yakitori','Yakitori',{note:'Skewers from the grill'})]},
  {id:'g-plates',n:'Plates',subs:[S('starters','Appetizers',quiet),S('soup','Soup & salad',quiet),S('wok','Wok',quiet),S('rice','Ramen, rice & noodles',{note:'',turn:{dinner:{n:'Ramen is on the lunch menu',face:'kitchen-seafood-ramen'}}}),S('season','Seasonal',{note:'Ask what is on today'})]},
  {id:'g-dessert',n:'Dessert',subs:[S('dessert','Dessert',quiet)]}];
const carte=[
  {id:'c-sushi',n:'Sushi',subs:[S('a-sashimi','Sashimi',{note:'4 pieces each'}),S('a-nigiri','Nigiri',{note:'2 pieces each'}),S('a-torched-sushi','Torched',{note:'2 pieces each'})]},
  {id:'c-rolls',n:'Rolls',subs:[S('a-signature-roll','Signature',{note:'8 pieces each'}),S('a-maki-roll','Maki',{note:'8 pieces each'}),S('a-hand-roll','Hand rolls',quiet)]},
  {id:'c-grill',n:'Grill',subs:[S('a-yakitori','Yakitori',{note:'8 pieces each'}),S('a-kitchen-signature','Kitchen plates',quiet)]},
  {id:'c-plates',n:'Plates',subs:[S('a-appetizers','Appetizers',quiet),S('a-soup-salad','Soup & salad',quiet),S('a-from-the-wok','Wok',{note:'With rice'}),S('a-rice-noodles','Rice & noodles',quiet),S('a-poke-bowls','Poke bowls',quiet)]},
  {id:'c-sets',n:'Sets',subs:[S('a-combo','Combos',{note:'With miso soup and seaweed salad'}),S('a-lunch-special','Lunch special',{note:'Monday to Friday until 4 pm, with miso soup and green salad'})]},
  {id:'c-dessert',n:'Dessert',subs:[S('a-dessert','Dessert',quiet)]}];
const drinks=[
  {id:'d-sake',n:'Sake',subs:[S('dr-sake','Sake',quiet)]},
  {id:'d-beer',n:'Beer',subs:[S('dr-draught-beer','Draught',quiet),S('dr-bottle-beer','Bottles',quiet)]},
  {id:'d-wine',n:'Wine',subs:[S('dr-white-wine','White',quiet),S('dr-red-wine-ros','Red & rosé',quiet),S('dr-sparkling-wine','Sparkling',quiet),S('dr-plum-wine','Plum',quiet)]},
  {id:'d-cocktails',n:'Cocktails',subs:[S('dr-japanese-inspired-cocktails','Japanese-inspired',quiet),S('dr-classic-cocktails','Classic',quiet),S('dr-seasonal-cocktails','Seasonal',quiet)]},
  {id:'d-soft',n:'No alcohol',subs:[S('dr-non-alcoholic','No alcohol',quiet)]}];
Dishes.mount(document.getElementById('dishes'),{menus:{lunch:{groups:eat},dinner:{groups:eat},carte:{groups:carte},drinks:{groups:drinks}},
  start:'dinner',search:['ayce','carte','drinks'],url:m=>'?menu='+m,
  switches:[{key:'lunch',n:'Lunch',price:price('lunch')},{key:'dinner',n:'Dinner',price:price('dinner')}],also:[{key:'carte',n:'À la carte'},{key:'drinks',n:'Drinks'}]});
})();
