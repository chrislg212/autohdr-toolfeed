(function(){
function r(a,b){var o=[];for(var i=a;i<=b;i++)o.push(String(53807000+i));return o}
function l(){return [].slice.call(arguments).map(function(i){return String(53807000+i)})}
/* THE WALL. 15 signs, of one or two characters, each with its own food. with = said under the English. size = how large the food sits, so all look equally heaped.
   ids = the dishes behind it. also = a photographed dish from another character, shown between lists of names; it says where it is from.
   Every part has a photo of its own. A part never borrows one from its neighbour. */
window.GROUPS=[
 {key:'buns',zh:'包',en:'Buns and dumplings',with:'with soup dumplings',short:'Buns',food:'steamed-tiny-buns',ids:l(259,258,261,260,272,263,262,290,265,264,291)},
 {key:'noodles',zh:'麵',en:'Noodles',food:'wall-noodles',size:1,over:['veg','meinfun']},
 {key:'rice',zh:'飯',en:'Rice',food:'wall-rice',size:1.04,over:['pork','overrice']},
 {key:'fried',zh:'炸',en:'Fried',food:'wall-fried',size:1.16,ids:l(327,267,370,351,304,266,324)},
 {key:'soup',zh:'湯',en:'Soup',food:'wall-soup',size:1.1,also:l(457),ids:l(290,302,301,295,299,298,292,303,291,297,296,293,294,300)},
 {key:'shrimp',zh:'蝦',en:'Shrimp',food:'wall-shrimp',size:.98,parts:[
   {key:'prawns',en:'Prawns, jumbo shrimp',ids:l(305,333,334,314,311,315,306,316)},{key:'baby-shrimp',en:'Baby shrimp',ids:l(312,307,310,308,313,329,330)}]},
 {key:'fish',zh:'魚',en:'Fish and seafood',short:'Fish',food:'wall-fish',size:1.06,parts:[
   {key:'fish',en:'Fish and eel',ids:l(304,324,320,321,323,325,319,322,326,335,336,317,318)},{key:'squid',en:'Squid and scallop',ids:l(327,328,331,332,309)}]},
 {key:'chicken',zh:'雞',en:'Chicken',food:'wall-chicken',size:1.02,ids:l(338,341,344,346,345,347,349,339,340,350,342,343,348)},
 {key:'duck',zh:'鴨',en:'Duck',food:'wall-duck',size:1,ids:l(351,337,284)},
 {key:'pork',zh:'豬',en:'Pork',food:'wall-pork',size:1.04,parts:[
   {key:'chops',en:'Chops, moo shu, shredded',ids:l(370,373,371,368,369,364,365,366,367,379,380)},{key:'stewed',en:'Meatballs, stewed, shoulder',ids:l(376,375,377,374,372,378)}]},
 {key:'beef',zh:'牛',en:'Beef',food:'wall-beef',size:1.12,ids:l(360,353,356,357,358,354,355,362,359,361,363,352)},
 {key:'greens',zh:'菜',en:'Vegetables, tofu',short:'Vegetables',say:'Vegetarian? The names do not tell everything. Ask about broth, egg and sauces.',food:'wall-veg',size:1.03,parts:[
   {key:'vegetables',en:'Green vegetables',ids:l(386,381,394,397,382,383,395,387,385,389)},{key:'tofu',en:'Tofu (bean curd), eggplant',ids:l(388,391,392,390,393,384,396)}]},
 {key:'cold',zh:'冷菜',en:'Cold dishes',short:'Cold',food:'wall-cold',size:1.06,parts:[
   {key:'plates',en:'Meat, jellyfish',ids:l(282,274,275,280,283,284,285)},{key:'mixed',en:'Vegetables, mixed plates',ids:l(276,279,277,278,281,271,286,287,288,289)}]},
 {key:'casserole',zh:'砂鍋',en:'Casseroles',food:null,ids:l(403,398,401,400,399,402,336)},
 {key:'sweet',zh:'甜品',en:'Sweet',food:'wall-sweet',size:.92,ids:l(268,269,273,270)}
];
/* What goes on top, and what is underneath. First match wins, so the order matters. */
window.TOPS=[['beef','牛肉','Beef',/beef/i],['chicken','雞肉','Chicken',/chicken/i],['pork','豬肉','Pork',/pork/i],['shrimp','蝦仁','Shrimp',/shrimp/i],['seafood','海鮮','Seafood',/seafood/i],['veg','什菜','Vegetables',/vegetable/i],['mushroom','蘑菇','Mushroom',/mushroom/i],['mixed','什錦','Meat and shrimp',/mixed meat/i],['snow','雪菜','Preserved cabbage',/preserved cabbage/i],['pickle','榨菜','Szechuan cabbage',/szechuan cabbage/i],['shanghai','上海','Shanghai',/shanghai/i],['other','其他','Something else',/./]];
window.TOP_ORDER=['mixed','snow','pickle','seafood','shrimp','chicken','beef','pork','mushroom','veg','shanghai','other'];
window.BASES=[['overrice','蓋飯','over rice','Over Rice'],['friedrice','炒飯','fried rice','Fried Rice'],['ricecake','年糕','rice cakes','Rice Cakes'],['lomein','粗炒麵','lo mein','Shanghai Lo Mein'],['panfried','兩面黃','pan fried noodles','Pan Fried Noodles'],['braised','煨麵','braised noodles','Braised Noodles'],['soup','湯麵','noodle soup','Mei Fun, Chow Fun, Rice Cake And Noodle In Soup'],['meinfun','米粉','mein fun','Mein Fun'],['chowfun','河粉','chow fun','Chow Fun']];
/* a few plain words for people who are new to these, shown beside "Underneath" */
window.SAID={overrice:'on plain white rice',friedrice:'rice fried in a hot pan',ricecake:'chewy slices made from rice, not sweet',lomein:'thick wheat noodles, stir fried',panfried:'noodles fried until crisp',braised:'soft noodles, simmered',soup:'noodles in hot broth',meinfun:'very thin rice noodles',chowfun:'wide, flat rice noodles'};
window.ALSO=l(257,271);
/* EVERYDAY NAMES. What people ask for, when the menu calls it something else. Shown beside the menu's own name. */
window.CALLED={'53807258':'Soup dumplings','53807259':'Soup dumplings'};
/* DISH NAMES. Standard names for dishes without a photo, printed by neighbours for the same English. Dishes we are not sure of have none. */
window.NAMES={};[
 [257,'白飯'], // Rice
 [258,'小籠包'], // Steamed Pork & Crab Meat & Pork Tiny Buns: the everyday word
 [259,'小籠包'], // Steamed Tiny Buns with Pork: the same
 [265,'蒸餃'], // Steamed Pork Dumplings
 [266,'上海春捲'], // Shanghai Spring Roll
 [270,'八寶飯'], // Eight Jewel Sticky Rice
 [271,'芝麻冷麵'], // Cold Noodles In Sesame Sauce
 [273,'豆沙包'], // Red Bean Paste Buns
 [274,'五香牛肉'], // Aromatic Beef
 [277,'辣白菜'], // Spicy Cabbage
 [278,'上海烤麩'], // Shanghai Kau Fu
 [281,'油燜筍'], // Bamboo Shoot in Brown Sauce
 [285,'八寶辣醬'], // Spicy Eight Jewel
 [286,'雙拼'], // Two Kinds of Cold Dishes
 [287,'三拼'], // Three Kinds of Cold Dishes
 [288,'四拼'], // Four Kinds of Cold Dishes
 [289,'五拼'], // Five Kinds of Cold Dishes
 [292,'榨菜肉絲湯'], // Shredded Pork with Szechuan Cabbage Soup
 [293,'單檔'], // Stuffed Bean Curd Skin and Puff with Minced Pork with Bean Noodle Soup
 [294,'雙檔'], // Stuffed Bean Curd Skin & Puff with Minced Pork with Bean Noodle Soup (Double)
 [295,'雞茸玉米湯'], // Chicken with Corn Soup
 [297,'素菜豆腐湯'], // Vegetable with Bean Curd Soup
 [299,'火腿冬瓜湯'], // Ham and Winter Melon Soup
 [301,'蛋花湯'], // Egg Drop Soup
 [302,'酸辣湯'], // Hot and Sour Soup
 [303,'紫菜蛋花湯'], // Seaweed with Egg Curd Soup
 [307,'清炒蝦仁'], // Sauteed Baby Shrimp
 [308,'青豆蝦仁'], // Baby Shrimp with Green Peas
 [311,'蝦龍糊'], // Prawn in Lobster Sauce
 [313,'蝦仁豆腐'], // Baby Shrimp with Bean Curd
 [320,'紅燒全魚'], // Whole Fish in Brown Sauce
 [321,'糖醋全魚'], // Whole Fish in Sweet and Sour Sauce
 [322,'糖醋魚片'], // Fish Fillet in Sweet and Sour Sauce
 [323,'乾燒全魚'], // Whole Fish in Chili Sauce
 [324,'脆皮全魚'], // Crispy Whole Fish
 [326,'炒魚片'], // Sauteed Fish Fillet
 [328,'雪菜炒鮮魷'], // Squid with Preserved Cabbage
 [333,'椒鹽大蝦'], // Jumbo Shrimp with Salt and Pepper
 [337,'北京烤鴨'], // Peking Duck
 [339,'宮保雞丁'], // Chicken with Peanuts
 [344,'左宗雞'], // General Tso's Chicken
 [345,'陳皮雞'], // Chicken with Orange Flavor
 [346,'芝麻雞'], // Sesame Chicken (White Meat)
 [347,'芥蘭雞'], // Chicken with Broccoli
 [348,'什菜雞'], // Chicken with Mixed Vegetable
 [349,'木須雞'], // Moo Shu Chicken (with 4 Pancakes)
 [353,'芥蘭牛'], // Beef with Broccoli
 [354,'蔥爆牛肉'], // Beef with Scallion
 [356,'青椒牛肉'], // Pepper Steak
 [357,'陳皮牛'], // Beef with Orange Flavor
 [358,'芝麻牛'], // Sesame Beef
 [359,'木須牛'], // Moo Shu Beef (with 4 Pancakes)
 [362,'紅燒牛腩'], // Stewed Beef in Brown Sauce
 [364,'魚香肉絲'], // Shredded Pork in Garlic Sauce
 [368,'木須肉'], // Moo Shu Pork (with 4 Pancakes)
 [369,'回鍋肉'], // Double Sauteed Pork
 [371,'糖醋排骨'], // Pork Chop with Sweet and Sour Sauce
 [372,'雪菜毛豆百葉肉絲'], // Pork with Bean Curd Skin, Preserved Cabbage and Soy Bean
 [374,'百葉烤肉'], // Stewed Pork with Bean Curd Skin
 [375,'東坡肉'], // Tong Po Pork (with 4 Buns)
 [377,'紅燒蹄膀'], // Pork Shoulder in Brown Sauce
 [378,'香干肉絲'], // Shredded Pork with Dry Bean Curd
 [379,'榨菜肉絲'], // Shredded Pork with Szechuan Cabbage
 [391,'麻婆豆腐'], // Ma Po Bean Curd (No Pork)
 [392,'家常豆腐'], // Bean Curd Home Style (No Pork)
 [397,'魚香芥蘭'], // Broccoli with Garlic Sauce
 [399,'什錦砂鍋'], // Subgum Casserole
 [400,'砂鍋豆腐'], // Bean Curd Casserole
 [401,'砂鍋獅子頭'], // Stewed Pork Ball Casserole
 [403,'海鮮砂鍋'], // Seafood Casserole
].forEach(function(x){window.NAMES[String(53807000+x[0])]=x[1]});
/* The lunch special: any 3 of these 31. food = a photo of that same dish.
   same = the main menu's dish of the same name, for its photo and Chinese name. The other lunch dishes have no match. */
window.LUNCHSIGN={zh:'午餐',same:{'Sauteed Dry String Bean':386,'Eggplant with Garlic Sauce':388,'Sauteed Mixed Vegetable':383,'Ma Po Bean Curd (No Pork)':391,'Bean Curd Home Style (No Pork)':392,
 'Sweet & Sour Chicken':338,"General Tso's Chicken":344,'Sesame Chicken':346,'Chicken with Broccoli':347,'Pork Chop with salted pepper':370,'Pork Chop with Sweet & Sour Sauce':371,'Stewed Pork Ball with vegetable':376,
 'Double Sauteed Pork':369,'Shredded Pork with Garlic Sauce':364,'Beef with Broccoli':353,'Beef with Scallion':354,'Pepper Steak':356,'Baby Shrimp with bean Curd':313,'Baby Shrimp with Green Pea':308},groups:[
 {en:'Vegetables and tofu',food:'eggplant-with-garlic-sauce',d:['Sauteed Dry String Bean','Eggplant with Garlic Sauce','Sauteed Mixed Vegetable','Ma Po Bean Curd (No Pork)','Bean Curd Home Style (No Pork)','Bean Curd In Brown Sauce','Bean Curd Skin w. Preserved Cabbage & Soy Bean','Buddha Delight']},
 {en:'Chicken',food:'sweet-and-sour-chicken',d:['Sweet & Sour Chicken',"General Tso's Chicken",'Sesame Chicken','Pepper Chicken','Chicken with Broccoli','Chicken with Scallion','Chicken with Bean Curd']},
 {en:'Pork',food:'pork-chop-with-salted-pepper',d:['Pork Chop with salted pepper','Pork Chop with Sweet & Sour Sauce','Stewed Pork Ball with vegetable','Double Sauteed Pork','Shredded Pork with Garlic Sauce','Shredded Pork with Baby Bamboo Shoot','Shredded Pork with bean curd skin','Pork w. Shanghai Cabbage & Bean Curd Skin']},
 {en:'Beef',food:null,d:['Beef with Broccoli','Beef with Scallion','Pepper Steak','Hot & Spicy Beef','Beef with Bean Curd','Beef with Dry Bean Curd']},
 {en:'Shrimp',food:null,d:['Baby Shrimp with bean Curd','Baby Shrimp with Green Pea']}
]};
/* The two ways to get it, on the order page. */
window.WAYS={pickup:'自取',delivery:'外送'};
})();
