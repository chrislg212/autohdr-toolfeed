/* Dish search for Deluxe Green Bo. No libraries.
     window.findDishes(query, dishes) -> {results:[dish,...], note:string|null, suggestion:string|null}
   Empty text gives no results and no note, so the page can show its own starting list.
   Show `note` and `suggestion` with textContent, not innerHTML.
   To teach it a new everyday word, add a line to C below. */
(function (root) {
'use strict';

/* ---------- 1. Everyday words and what they mean on this menu ----------
   p     what people type, separated by |   (plurals are handled, so write singulars)
   r     [pattern on the dish name, how good the match is from 0 to 1], first hit wins.
         Names are lower case, singular, "&" as "and", without brackets or apostrophes.
   s     [pattern on the section name, how good]
   home  sections shown first when this is the only thing asked for
   note  said when these dishes are only similar, or go by another name on the menu
   w     how much it counts when only some of the words match (1 is normal) */
var TOFU = 'On this menu tofu is called bean curd.';
var BOK = 'On this menu bok choy is called Shanghai cabbage.';
var NUTS = 'This goes by the dish name only. Other dishes may contain nuts, so tell the restaurant about any allergy.';
var no = function (x, y) { return 'There is no ' + x + ' on this menu by name. ' + y; };

var C = [
/* buns, dumplings, wontons */
{p:'soup dumpling|soup bun|soupy dumpling|juicy bun|juicy dumpling|xlb|xiao long bao|xiaolongbao|xiaolong bao|xiao longbao|xiao long|xiao long tang bao|shao long bao|siu long bao|shanghai dumpling|tang bao|steamed soup dumpling|crab soup dumpling', r:[[/^steamed .*tiny bun/,1]], note:'On this menu soup dumplings are called steamed tiny buns.'},
{p:'pork soup dumpling|pork xiao long bao|pork xlb', r:[[/^steamed tiny bun/,1],[/^steamed .*tiny bun/,.9]], note:'On this menu soup dumplings are called steamed tiny buns.'},
{p:'sheng jian bao|shengjianbao|sheng jian|pan fried bun|pan fried pork bun|fried soup dumpling|pan fried soup dumpling|fried bun|fried pork bun', r:[[/^fried tiny bun/,1]]},
{p:'tiny bun|small bun|little bun|mini bun', r:[[/tiny bun/,1]]},
{p:'bun|bao|baozi|steamed bun|bao bun', r:[[/tiny bun|bean paste bun/,1]], w:1.2},
{p:'pork bun|pork bao', r:[[/tiny bun with pork|pork tiny bun/,1]]},
{p:'bbq pork bun|roast pork bun|char siu bao|cha siu bao|char siu bun', r:[[/tiny bun/,.7]], note:no('roast pork bun','The tiny buns are the closest.')},
{p:'potsticker|pot sticker|pot|guo tie|guotie|pan fried dumpling|fried dumpling', r:[[/^fried pork dumpling/,1],[/^fried .*dumpling/,.95]]},
{p:'gyoza|mandu|pierogi|jiaozi', r:[[/dumpling/,.9]], note:'These are the dumplings on this menu.'},
{p:'dumpling', r:[[/dumpling/,1],[/tiny bun/,.7],[/wonton/,.6]], w:1.2},
{p:'dim sum|dimsum', r:[[/dumpling|tiny bun|bean paste bun|spring roll|scallion pancake|and spicy wonton/,.8]], note:'There is no separate dim sum list. These are the buns, dumplings and small bites.'},
{p:'shumai|shu mai|siu mai|sui mai|shaomai|har gow|har gao|crystal dumpling|shrimp dumpling', r:[[/dumpling|tiny bun/,.7]], note:'That dumpling is not on this menu. These are the ones it has.'},
{p:'crab rangoon|rangoon|cheese wonton|fried wonton|crispy wonton', r:[[/wonton/,.6],[/crab/,.5]], note:'That is not on this menu. These are the closest.'},
{p:'wonton|wantan|won ton|huntun|hun tun', r:[[/wonton/,1]], w:1.2},
{p:'chili oil wonton|wonton in chili oil|red oil wonton|szechuan wonton|spicy wonton|chili wonton', r:[[/and spicy wonton/,1]]},
/* small things */
{p:'spring roll|springroll|shanghai roll', r:[[/spring roll/,1]]},
{p:'egg roll|eggroll|vegetable roll|summer roll|lumpia', r:[[/spring roll/,.8]], note:'There are no egg rolls on this menu. Spring rolls are the closest.'},
{p:'scallion pancake|green onion pancake|spring onion pancake|onion pancake|scallion pan cake|chinese pancake|cong you bing|congyoubing', r:[[/scallion pancake/,1]]},
{p:'pancake|pan cake|crepe', r:[[/scallion pancake/,1],[/moo shu/,.4]]},
{p:'scallion|green onion|spring onion', r:[[/scallion/,1]]},
{p:'appetizer|starter|appetiser|small plate|snack|side|side dish|small dish|small bite', r:[[/^rice$/,.5]], s:[/^Appetizers/,1]},
{p:'dessert|sweet dessert|sweet thing|sweet treat', r:[[/rice ball in soup|jewel sticky|bean paste bun/,1]]},
{p:'sweet', r:[[/rice ball in soup|jewel sticky|bean paste bun/,1],[/sweet and sour/,.6]], w:.5},
{p:'cake|pastry', r:[[/rice cake/,.6]], note:'There are no baked cakes here. Rice cakes are chewy, savory slices, stir fried like noodles.'},
{p:'rice ball|tang yuan|tangyuan|mochi|sticky rice ball|glutinous rice ball|sesame ball|sesame rice ball|sesame dumpling', r:[[/sesame rice ball/,1],[/rice ball/,.9]]},
{p:'eight treasure rice|eight treasure sticky rice|babao fan|ba bao fan|sticky rice|glutinous rice', r:[[/sticky rice/,1]]},
{p:'eight treasure|8 treasure|8 jewel|babao|ba bao', r:[[/eight jewel/,1]]},
{p:'red bean|red bean bun|sweet bun|bean paste|dou sha bao', r:[[/red bean/,1]]},
/* rice */
{p:'rice', r:[[/^rice$/,1],[/fried rice|over rice/,.9],[/sticky rice/,.8],[/rice cake/,.5],[/rice ball/,.3]], w:1.1},
{p:'white rice|plain rice|steamed rice|boiled rice|bowl of rice|side of rice|jasmine rice', r:[[/^rice$/,1]]},
{p:'brown rice', r:[[/^rice$/,.8]], note:'The menu lists one plain rice and does not mention brown rice. Please ask the restaurant.'},
{p:'fried rice|chao fan', r:[[/fried rice/,1]], w:1.3},
{p:'yangzhou fried rice|yang chow fried rice|young chow fried rice|yeung chow fried rice|house fried rice|special fried rice|house special fried rice|combination fried rice', r:[[/shanghai fried rice/,.9],[/fried rice/,.7]], note:'That one is not on this menu by name. These are the fried rice dishes.'},
{p:'over rice|on rice|rice bowl|rice plate|rice platter|with rice|gai fan', r:[[/over rice/,1]], w:1.2},
{p:'rice cake|nian gao|niangao|nin gow|stir fried rice cake|ovalette', r:[[/rice cake/,1]], w:1.3},
{p:'tteokbokki', r:[[/rice cake/,.7]], note:no('tteokbokki','These are Shanghai rice cakes, a similar chewy slice.')},
/* noodles */
{p:'noodle|mian|pasta|spaghetti', r:[[/bean noodle/,.4],[/noodle|lo mein|mein fun|chow fun/,1]], w:1.2},
{p:'noodle soup|soup noodle|tang mian|noodle in soup', r:[[/bean noodle soup/,.5],[/noodle soup/,1]], w:1.3},
{p:'lo mein|lomein|low mein|lao mein|lo main|lo mien|lo mian|thick noodle|cu chao mian', r:[[/lo mein/,1]], w:1.3},
{p:'chow mein|chowmein|chow mien|chow main|chao mian|crispy noodle|hong kong noodle|hong kong style noodle', r:[[/pan fried noodle/,.9],[/lo mein/,.6]], w:1.3, note:'There is no chow mein by name. Pan fried noodles and lo mein are the closest.'},
{p:'pan fried noodle|fried noodle|pan noodle|stir fried noodle|liang mian huang', r:[[/pan fried noodle/,1],[/lo mein/,.6]], w:1.3},
{p:'mein fun|mei fun|meifun|mai fun|maifun|mee fun|mi fen|mifen|mi fun|bee hoon|bihun|rice vermicelli|thin rice noodle|rice stick|meinfun|skinny noodle|angel hair', r:[[/mein fun/,1]], w:1.3},
{p:'chow fun|chowfun|chao fun|ho fun|hor fun|he fen|hefen|wide noodle|wide rice noodle|flat noodle|flat rice noodle|broad noodle|fat noodle', r:[[/chow fun/,1]], w:1.3},
{p:'rice noodle', r:[[/mein fun|chow fun/,1]], w:1.3, note:'Mein fun are thin rice noodles. Chow fun are wide ones.'},
{p:'vermicelli', r:[[/mein fun/,1],[/bean noodle/,.8]], w:1.3, note:'Mein fun are thin rice noodles. Bean noodles are the clear kind.'},
{p:'glass noodle|cellophane noodle|clear noodle|bean thread|mung bean noodle|fen si|fensi|bean noodle|bean vermicelli', r:[[/bean noodle/,1]], w:1.3},
{p:'singapore noodle|singapore rice noodle|singapore mei fun|singapore mai fun|singapore vermicelli', r:[[/singapore/,1]]},
{p:'sesame noodle|cold sesame noodle|cold noodle|peanut noodle', r:[[/cold noodle/,1]]},
{p:'dan dan noodle|dandan noodle|dan dan mian|dan dan|dandan|zha jiang mian|zhajiangmian|minced pork noodle', r:[[/spicy meat noodle/,.8],[/cold noodle/,.5]], note:'That one is not on this menu by name. These are the closest.'},
{p:'ramen|udon|pho|laksa|soba|lamian|la mian', r:[[/bean noodle/,0],[/noodle soup/,.7]], w:1.2, note:'That one is not on this menu. These are the noodle soups.'},
{p:'pad thai|pad see ew|drunken noodle', r:[[/chow fun/,.7],[/singapore/,.6]], w:1.2, note:'That one is not on this menu. These are stir fried rice noodles.'},
{p:'rice noodle soup|mein fun soup|mei fun soup|chow fun soup|ho fun soup|rice cake soup', r:[[/bean noodle/,0],[/noodle soup/,.9]], w:1.3, note:'The menu offers these soups with mei fun, chow fun, rice cake or noodles, so say which one you want.'},
/* soups and pots */
{p:'soup|broth|tang', r:[[/rice ball/,.3],[/soup|potage/,1]], s:[/^Soups$/,.8], home:/^Soups$/, w:1.2},
{p:'hot and sour|hot and sour soup|hot sour|hot sour soup|sour and spicy soup|suan la tang', r:[[/hot and sour/,1]]},
{p:'egg drop|egg drop soup|egg flower soup|egg soup', r:[[/egg drop/,1],[/egg curd soup/,.7]]},
{p:'wonton noodle soup|wonton noodle|wonton mein', r:[[/wonton soup/,1],[/wonton casserole/,.8]], w:1.3, note:'The menu does not list wontons with noodles. These are the wonton soups.'},
{p:'wonton soup', r:[[/wonton soup/,1],[/wonton casserole/,.8]], w:1.3},
{p:'corn soup|sweet corn soup|chicken corn soup|cream of corn', r:[[/corn soup/,1]]},
{p:'seaweed|nori|kelp', r:[[/seaweed/,1]]},
{p:'winter melon|wintermelon', r:[[/winter melon/,1]]},
{p:'casserole|clay pot|claypot|sand pot|stew pot', r:[[/casserole/,1]], w:1.2},
{p:'hot pot|hotpot|shabu', r:[[/casserole/,.7]], w:1.2, note:'There is no cook-at-the-table hot pot on this menu. Casseroles are the closest.'},
{p:'yan du xian|yanduxian', r:[[/banco/,1]]},
/* shrimp, fish, seafood */
{p:'shrimp|prawn|prawn shrimp|ebi', r:[[/mixed meat and shrimp/,.7],[/shrimp|prawn/,1]], home:/^Seafood/},
{p:'big shrimp|large shrimp|jumbo shrimp|jumbo prawn|king prawn|tiger prawn|large prawn|big prawn|tiger shrimp', r:[[/prawn|jumbo shrimp/,1]]},
{p:'small shrimp|baby shrimp|little shrimp|tiny shrimp|baby prawn|small prawn', r:[[/baby shrimp/,1]]},
{p:'fried shrimp|crispy shrimp|tempura|shrimp tempura', r:[[/salt and pepper/,0],[/mixed/,0],[/prawn|shrimp/,.8]], s:[/^Seafood/,0], only:/^Seafood/, note:no('fried shrimp','These are the shrimp dishes.')},
{p:'honey walnut shrimp|honey walnut prawn|walnut shrimp|walnut prawn', r:[[/prawn with walnut/,1]]},
{p:'seafood|sea food|frutti di mare', r:[[/seafood/,1],[/jelly fish/,.5],[/mixed meat/,.4],[/shrimp|prawn|fish|eel|squid|scallop|carp|crab/,.7]], home:/^Seafood/},
{p:'shellfish', r:[[/mixed meat/,.5],[/shrimp|prawn|crab|scallop/,.9]], home:/^Seafood/, note:'This goes by the dish name only. Tell the restaurant about any allergy.'},
{p:'fish', r:[[/jelly fish/,.3],[/fish|carp/,1],[/eel/,.7]], home:/^Seafood/},
{p:'fried fish|crispy fish|deep fried fish', r:[[/crispy whole fish/,1],[/fish in sweet and sour|whole fish|fish fillet/,.7]]},
{p:'steamed fish', r:[[/^whole fish/,.8]], note:'No fish on this menu is called steamed. These are the whole fish dishes, so ask the restaurant about steaming.'},
{p:'fish fillet|filet|fish filet|fillet of fish|sliced fish|flounder|sole|tilapia|white fish', r:[[/fish fillet/,1]]},
{p:'squirrel fish|sweet and sour fish', r:[[/fish in sweet and sour/,1],[/fish fillet in sweet and sour/,1]]},
{p:'yellow croaker|croaker|yellow fish', r:[[/yellow fish/,1]]},
{p:'carp', r:[[/carp/,1]]},
{p:'jellyfish|jelly fish', r:[[/jelly fish/,1]]},
{p:'squid|calamari|cuttlefish', r:[[/squid/,1]]},
{p:'crab|crabmeat|crab meat', r:[[/crab/,1]]},
{p:'lobster', r:[[/lobster/,.7]], note:'There is no lobster dish on this menu. This one is prawns in lobster sauce.'},
{p:'lobster sauce', r:[[/lobster sauce/,1]]},
{p:'unagi|eel', r:[[/eel/,1]]},
/* chicken and duck */
{p:'chicken', r:[[/chicken/,1]], home:/^Poultry/},
{p:'fried chicken|crispy chicken|popcorn chicken', r:[[/general tso|sesame chicken|sweet and sour chicken|orange/,.8],[/chicken/,.6]], only:/^Poultry/, note:'There is no fried chicken by that name on this menu. These are the chicken dishes.'},
{p:'chicken wing|wing|chicken finger|chicken nugget|nugget|chicken tender', r:[[/general tso|sesame chicken|sweet and sour chicken|orange/,.8],[/chicken/,.6]], only:/^Poultry/, note:'That is not on this menu. These are the chicken dishes.'},
{p:'general tso|general tsos|general tao|general tsao|general gao|general gau|general cho|general chow|general tzo|general tsou|general zuo|general so|general sos|general toe|general to|general joe|general tos|general chicken|gen tso|tso|tsao|general|left chicken|zuo zong tang', r:[[/general tso/,1]]},
{p:'orange|tangerine|orange peel|orange flavor|orange sauce', r:[[/orange/,1]]},
{p:'kung pao|kungpao|kung po|gong bao|kong pao|gung bao|kung pow', r:[[/chicken with peanut/,.8]], note:'Kung pao is not on this menu by name. Chicken with Peanuts is the closest.'},
{p:'cashew chicken', r:[[/chicken with cashew/,1]]},
{p:'drunken chicken|drunk chicken|zui ji', r:[[/wine chicken/,1]], note:'On this menu drunken chicken is called Wine Chicken.'},
{p:'moo goo gai pan|chicken and mushroom|chicken with mushroom|chicken mushroom', r:[[/chicken with mixed vegetable/,.8]], note:'That one is not on this menu by name. Chicken with Mixed Vegetable is the closest.'},
{p:'lemon chicken|teriyaki chicken|teriyaki|honey chicken|bourbon chicken', r:[[/orange flavor|sesame chicken|sweet and sour chicken/,.7]], only:/^Poultry/, note:'That one is not on this menu. These chicken dishes are the closest.'},
{p:'duck', r:[[/mock duck/,.3],[/duck/,1]]},
{p:'peking duck|beijing duck|bei jing duck|pekin duck', r:[[/peking duck/,1]]},
{p:'roast duck|roasted duck|bbq duck|duck confit', r:[[/peking duck|crispy duck/,.9]], note:'No duck on this menu is called roast duck. These are the closest.'},
{p:'salted duck|salt duck|nanjing duck|salt water duck|cold duck', r:[[/preserved duck/,1]]},
{p:'mock duck|fake duck|vegetable duck|vegetarian duck|vegan duck|mock meat|fake meat', r:[[/mock duck/,1]], diet:1},
/* beef and pork */
{p:'beef|cow', r:[[/beef|pepper steak/,1]], home:/^Beef/},
{p:'steak|pepper steak|beef steak|black pepper beef|pepper beef|beef and pepper|beef with pepper|green pepper beef', r:[[/pepper steak/,1]]},
{p:'mongolian beef|mongolian|scallion beef', r:[[/beef with scallion/,.9]], note:'Mongolian beef is not on this menu by name. Beef with Scallion is the closest.'},
{p:'crispy beef|szechuan beef|hunan beef', r:[[/spicy shredded beef/,.8],[/beef with orange/,.7]], note:'That one is not on this menu by name. These are the closest.'},
{p:'five spice beef|cold beef|sliced beef|beef shank|spiced beef', r:[[/aromatic beef/,1]]},
{p:'beef stew|stew beef|stewed beef|braised beef|beef brisket|brisket', r:[[/stewed beef/,1]]},
{p:'beef noodle soup|beef noodle|niu rou mian', r:[[/beef noodle soup/,1],[/beef (shanghai lo mein|mein fun|chow fun|pan fried noodle)|noodle with beef/,.8]]},
{p:'beef ball', r:[[/pork ball/,.6]], note:no('beef ball','The meatballs here are pork.')},
{p:'pork|pig', r:[[/mixed meat/,.3],[/pork|ham /,1]], home:/^Beef/},
{p:'fried pork|crispy pork', r:[[/^fried .*pork|pork chop with salt/,.9]]},
{p:'pork chop|porkchop|chop', r:[[/pork chop/,1]]},
{p:'spare rib|rib|sparerib|pork rib|short rib|bbq rib', r:[[/pork chop/,.7]], note:'There are no ribs on this menu. Pork chops are the closest.'},
{p:'pork belly|dongpo|dong po|dongpo pork|dong po pork|dongpo rou|tung po pork|tong po', r:[[/tong po/,1]], note:'Tong Po Pork is the pork belly dish.'},
{p:'braised pork|red braised pork|hong shao rou|red cooked pork|stewed pork|pork stew', r:[[/tong po|pork shoulder|stewed pork/,.95]]},
{p:'pork knuckle|pork hock|pork leg|pig leg|ti pang|pork shoulder', r:[[/pork shoulder/,1]]},
{p:'pork meatball|meatball|meat ball|lion head|lionhead|pork ball|shi zi tou', r:[[/pork ball/,1]]},
{p:'twice cooked pork|double cooked pork|hui guo rou|double sauteed pork|twice cooked', r:[[/double sauteed pork/,1]]},
{p:'moo shu|mooshu|mu shu|mushu|moo shoo|moo shi|muxu|mu xu|moshu', r:[[/moo shu/,1]]},
{p:'ham', r:[[/ham /,1]]},
{p:'bacon', r:[[/banco/,.8],[/ham /,.6]], note:'The menu says “Banco” on one dish, which may mean bacon. Please ask the restaurant.'},
{p:'roast pork|bbq pork|char siu|cha siu|barbecue pork', r:[[/pork/,.5]], only:/^Beef/, note:'There is no roast pork on this menu by name. These are the pork dishes.'},
{p:'shredded pork|pork strip|sliced pork|slice pork', r:[[/shredded pork/,1]]},
{p:'yu xiang pork|yu xiang rou si|yuxiang', r:[[/pork in garlic sauce/,1],[/garlic sauce/,.7]]},
{p:'tripe|beef tripe|stomach', r:[[/tripe/,1]]},
{p:'meat', r:[[/mock/,0],[/meat|pork|beef|chicken|duck|steak|ham /,.9]], home:/^Beef|^Poultry/},
{p:'mixed meat|house special|combination|combo|assorted meat|everything', r:[[/mixed meat|triple delight|subgum/,1]]},
{p:'organ meat|offal', r:[[/tripe|tendon/,.9]]},
/* bean curd and vegetables */
{p:'tofu|toufu|doufu|dofu|dou fu|beancurd|bean curd', r:[[/(minced|stewed|shredded) pork.*bean curd|bean curd.*minced pork|^pork.*bean curd/,.7],[/bean curd/,1]], home:/^Vegetable/, note:TOFU, quiet:/bean ?curd/},
{p:'mapo tofu|ma po tofu|mapo|ma po|mapo doufu|mabo tofu|mabo|mapu tofu', r:[[/ma po/,1]], note:'On this menu mapo tofu is called Ma Po Bean Curd.', quiet:/ma ?po bean|^ma ?p?o?$/},
{p:'fried tofu|crispy tofu|tofu puff|bean curd puff|puffed tofu|deep fried tofu', r:[[/^bean curd puff/,1],[/bean curd.*puff/,.8]], note:'On this menu fried tofu is called bean curd puff.', quiet:/bean curd/},
{p:'tofu skin|yuba|beancurd skin|bean curd skin|bai ye|tofu sheet|tofu knot', r:[[/bean curd skin/,1]], note:'On this menu tofu skin is called bean curd skin.', quiet:/bean ?curd/},
{p:'dry tofu|firm tofu|pressed tofu|smoked tofu|dou gan|dry bean curd', r:[[/dry bean curd/,1]], note:TOFU, quiet:/bean/},
{p:'home style tofu|family style tofu|braised tofu', r:[[/curd home style/,1]], note:TOFU},
{p:'soft tofu|silken tofu|steamed tofu', r:[[/^bean curd (home|casserole)|ma po|curd soup/,.8]], note:TOFU+' The names do not say how firm it is.'},
{p:'bok choy|bokchoy|bok choi|pak choi|pak choy|bak choy|baby bok choy|bock choy|boy choy|bo choy|shanghai bok choy|shanghai cabbage|shanghai green|qing cai', r:[[/shanghai cabbage/,1]], home:/^Vegetable/, note:BOK, quiet:/shanghai cabbage/},
{p:'chinese broccoli|gai lan|kai lan|choy sum|yu choy|water spinach|kong xin cai|ong choy|napa cabbage|napa|chinese green|leafy green', r:[[/^(plain sauteed shanghai cabbage|sauteed spinach|sauteed pea tip)/,.7]], note:'That vegetable is not on this menu. These are its leafy greens.'},
{p:'green|chinese vegetable|leafy vegetable', r:[[/^(plain sauteed shanghai cabbage|sauteed spinach|sauteed pea tip|broccoli|sauteed dry string)/,1],[/green pea/,.4]]},
{p:'preserved cabbage|snow cabbage|xue cai|pickled cabbage|pickled mustard green|mustard green|pickled vegetable|preserved vegetable|snow vegetable|suan cai', r:[[/preserved cabbage/,1],[/szechuan cabbage|sour cabbage|salt cabbage/,.7]]},
{p:'zha cai|szechuan cabbage|szechuan vegetable|szechuan pickle|mustard stem', r:[[/szechuan cabbage/,1]]},
{p:'kimchi', r:[[/spicy cabbage/,.8]], note:'There is no kimchi on this menu. Spicy Cabbage is the closest.'},
{p:'vegetable|veggie|veg|veggy|vege', r:[[/with vegetable$|with mixed vegetable$/,.7],[/pork wonton/,.4],[/^(baby shrimp|beef|pork|chicken|prawn).*vegetable/,.2],[/vegetable/,1]], s:[/^Vegetable/,.9], home:/^Vegetable/},
{p:'mixed vegetable|assorted vegetable|stir fried vegetable', r:[[/^sauteed mixed vegetable/,1],[/mixed vegetable/,.92],[/vegetable/,.6]]},
{p:'buddha delight|buddhas delight|buddhist delight|lo han jai|lohan', r:[[/sauteed mixed vegetable/,.9]], note:'Buddha’s delight is not in this list by name. Sauteed Mixed Vegetable is the closest.'},
{p:'green bean|string bean|long bean|french bean|dry fried string bean|dry fried green bean|haricot', r:[[/^sauteed dry string bean/,1],[/string bean/,.95]]},
{p:'pea shoot|pea leaf|pea leave|snow pea leaf|snow pea leave|snow pea shoot|snow pea tip|pea tip|pea sprout|dou miao|pea tendril|pea green', r:[[/pea tip/,1]]},
{p:'snow pea|sugar snap pea|snap pea|mange tout', r:[[/snow pea/,1]]},
{p:'pea', r:[[/pea tip/,.8],[/\bpea\b/,1]]},
{p:'bean sprout|sprout|mung bean sprout', r:[[/sprout/,1]]},
{p:'eggplant|egg plant|aubergine|brinjal', r:[[/eggplant/,1]]},
{p:'mushroom|shiitake|fungus|black mushroom', r:[[/mushroom/,1]], home:/^Vegetable/},
{p:'zucchini|courgette|loofah|luffa|pumpkin|gourd', r:[[/squash/,.7]], note:'The menu only says squash, not which kind. Please ask the restaurant.'},
{p:'bitter melon|bitter gourd|bittermelon', r:[[/bitter melon/,1]]},
{p:'bamboo|bamboo shoot|bambo shoot', r:[[/^bamboo|with bamboo shoot|bamboo/,1]]},
{p:'edamame|soybean|soy bean', r:[[/soy bean/,.9]], note:'Soy beans are only named in this pork dish.'},
{p:'gluten puff|wheat gluten|seitan|kao fu|kaofu|kau fu|gluten cake', r:[[/kau fu/,1]], note:'Kau Fu is made from wheat gluten.'},
{p:'cucumber|cucumber salad|smashed cucumber|garlic cucumber|pickle', r:[[/cucumber/,1]]},
{p:'salad|cold salad', r:[[/cucumber|spicy cabbage|jelly fish|bamboo shoot in/,.7]], only:/^Special Cold/, note:'There are no salads on this menu. These cold dishes are the closest.'},
{p:'cold dish|cold appetizer|cold plate|cold cut|cold', r:[[/cold/,1]], s:[/^Special Cold/,1]},
{p:'platter|sampler|assorted', r:[[/kind of cold dish/,1],[/mixed meat|triple delight/,.6]]},
/* sauces and flavors that are really one dish */
{p:'salt and pepper|salt pepper|pepper and salt|pepper salt|jiao yan', r:[[/salt (and )?pepper/,1]]},
{p:'sweet and sour|sweet sour|sweet n sour|sour and sweet', r:[[/sweet and sour/,1]]},
{p:'brown sauce|soy sauce|red cooked|hong shao', r:[[/brown sauce/,1]]},
{p:'curry', r:[[/curry/,1],[/singapore/,.6]]},
{p:'chili|chili sauce|chili pepper|hot pepper|hot chili', r:[[/chili/,1],[/jalapeno/,.8]]},
{p:'jalapeno|green chili|long horn pepper', r:[[/jalapeno/,1]]},
{p:'nut', r:[[/peanut|cashew|walnut/,1]], note:NUTS},
{p:'peanut', r:[[/peanut/,1]], note:NUTS},
{p:'cashew|cashew nut', r:[[/cashew/,1]], note:NUTS},
{p:'walnut', r:[[/walnut/,1]], note:NUTS},
{p:'egg', r:[[/\begg\b/,1]]},
{p:'bean', r:[[/string bean|red bean|soy bean/,1],[/bean sprout/,.7],[/bean curd/,.5]]}
];

/* Foods and other words that are not on this menu. Listed so they are never "corrected" into a dish. */
var OFF_FOOD = 'sausage lamb mutton goat turkey veal venison rabbit pizza burger hamburger cheeseburger sandwich fries sushi sashimi maki taco burrito quesadilla nacho hotdog kebab falafel hummus pita bread toast bagel cheese butter cream yogurt chocolate vanilla cookie brownie donut pie pudding custard tart waffle salmon tuna cod oyster clam mussel octopus snail frog kale lettuce carrot potato avocado asparagus celery cauliflower onion okra lentil chickpea congee jook porridge omelet pickles lychee mango pineapple coconut strawberry banana apple lemon lime fruit chips popcorn poke bibimbap bulgogi banh satay tikka masala naan samosa'.split(' ');
var OFF_DRINK = 'drink drinks beverage beer wine sake soda coke cola pepsi sprite coffee tea milk juice water boba lemonade cocktail milkshake smoothie'.split(' ');
var OFF_OTHER = 'hour open close closed address phone number location delivery deliver pickup takeout reservation reserve parking table catering coupon discount gift job review hello hi thank thanks help lunch breakfast dinner brunch'.split(' ');
var ASK = {halal:'halal', kosher:'kosher', keto:'keto', 'low carb':'low carb', 'low sodium':'low in salt', msg:'free of MSG', 'low fat':'low in fat', organic:'organic', pescatarian:'pescatarian', diabetic:'right for a diabetic', paleo:'paleo'};

/* Words that carry no food meaning */
var SKIP = set('with and in the a an of w or i im me my we want wanna get give some any please pls for to have do you your u is are there that this what whats which where can could would like need looking find show something anything food dish menu item order eat good tasty delicious yummy great nice style n on by from it thing chinese stir hungry really very made fresh kind type option authentic plate honey classic traditional homemade near time one flavor here today now tonight just only maybe let lets us more other really can');
/* Words that describe rather than name a dish: they count less when only some words match */
var LIGHT = set('steamed fried crispy sauteed boiled braised stewed shredded minced shanghai sauce plain mixed baby jumbo large special double dry preserved home whole half white cold sweet sour garlic brown stuffed pan');

/* Spellings brought to one form, for dish names and for queries */
var SAME = {salted:'salt', szechwan:'szechuan', sichuan:'szechuan', szechuen:'szechuan', schezwan:'szechuan', schezuan:'szechuan', stew:'stewed', dried:'dry', saute:'sauteed', fry:'fried', frying:'fried', braise:'braised', steam:'steamed', chilli:'chili', chile:'chili', chilly:'chili', chillie:'chili', chily:'chili', shred:'shredded', crunchy:'crispy', crisp:'crispy', roasted:'roast', barbecue:'bbq', barbeque:'bbq', veggie:'vegetable', veggy:'vegetable', flavour:'flavor', yellowfish:'yellow', chix:'chicken', shrooms:'mushroom', shroom:'mushroom', walnuts:'walnut', w:'with', beijing:'peking', pekin:'peking', leave:'leaf'};
/* Four-letter slips, too short to correct by rule */
var SLIPS = {beaf:'beef', beff:'beef', bef:'beef', porc:'pork', poork:'pork', soop:'soup', tofo:'tofu', tufu:'tofu', tufo:'tofu', spcy:'spicy', cury:'curry', dukc:'duck', chkn:'chicken', shrmp:'shrimp', nooble:'noodle', cheep:'cheap', dumpin:'dumpling', wanton:'wonton', chopsuey:'subgum'};

/* Filters */
var SPICY = set('spicy spice spiciest spicier hot fiery mala');
var POPULAR = set('popular favorite favourite best bestseller top recommended recommend recommendation famous signature');
var CHEAP = set('cheap cheapest cheaper inexpensive affordable budget lowest');
var VEGETARIAN = set('vegetarian meatless'), VEGAN = set('vegan plantbased');
var ALLERGEN = set('peanut nut egg sesame soy dairy lactose wheat gluten shellfish milk cashew walnut msg');

/* Chinese typed on a phone, old or simplified characters */
var ZH = {};
('小籠湯包 小笼汤包 小籠包 小笼包 湯包 汤包=soup dumpling;生煎包 生煎=sheng jian bao;鍋貼 锅贴 煎餃 煎饺=potsticker;水餃 水饺=boiled dumpling;素餃 素饺=vegetable dumpling;餃子 饺子 餃 饺=dumpling;餛飩 馄饨 雲吞 云吞 抄手=wonton;豆沙包 豆沙=red bean;包子 包=bun;春捲 春卷=spring roll;蔥油餅 葱油饼 蔥餅=scallion pancake;'+
'麻醬麵 麻酱面 麻醬 麻酱 涼麵 凉面 冷麵=sesame noodle;湯圓 汤圆=tang yuan;酒釀 酒酿=rice ball wine;八寶飯 八宝饭=eight treasure rice;八寶 八宝=eight jewel;甜品 甜點 甜点 甜=dessert;白飯 白饭 米飯 米饭=white rice;炒飯 炒饭=fried rice;蓋飯 盖饭 燴飯 烩饭=over rice;年糕=rice cake;飯 饭=rice;'+
'粗炒麵 粗炒面 撈麵 捞面=lo mein;兩面黃 两面黄 煎麵 煎面=pan fried noodle;炒麵 炒面=chow mein;煨麵 煨面 燴麵 烩面 燜麵=braised noodle;牛肉麵 牛肉面=beef noodle soup;湯麵 汤面=noodle soup;米粉=mein fun;河粉 牛河=chow fun;粉絲 粉丝=bean noodle;麵 面=noodle;酸辣湯 酸辣汤 酸辣=hot and sour soup;蛋花湯 蛋花汤 蛋花=egg drop soup;羹=potage;湯 汤=soup;砂鍋 砂锅 煲=casserole;火鍋 火锅=hot pot;'+
'冷盤 冷盘 冷菜 涼菜 凉菜=cold dish;烤麩 烤麸=kau fu;醉雞 醉鸡=drunken chicken;鹽水鴨 盐水鸭=preserved duck;北京烤鴨 北京烤鸭 北京鴨 北京鸭 烤鴨 烤鸭=peking duck;鴨 鸭=duck;左宗棠雞 左宗棠鸡 左宗棠=general tso;宮保 宫保=kung pao;陳皮 陈皮=orange;雞肉 鸡肉 雞 鸡=chicken;牛肚=tripe;牛筋=tendon;牛肉 牛=beef;東坡肉 东坡肉 東坡 东坡=tong po;獅子頭 狮子头=pork ball;回鍋肉 回锅肉=twice cooked pork;木須 木须=moo shu;'+
'豬排 猪排 排骨=pork chop;肉絲 肉丝=shredded pork;紅燒肉 红烧肉=braised pork;蹄膀=pork shoulder;火腿=ham;豬肉 猪肉 豬 猪=pork;紅燒 红烧=brown sauce;糖醋=sweet and sour;椒鹽 椒盐=salt and pepper;魚香 鱼香=garlic sauce;蝦仁 虾仁=baby shrimp;大蝦 大虾=prawn;蝦 虾=shrimp;鱔 鳝=eel;魷魚 鱿鱼=squid;海蜇=jelly fish;帶子 带子 鮮貝 鲜贝=scallop;蟹粉 蟹=crab;黃魚 黄鱼=yellow fish;鯽魚 鲫鱼=carp;魚片 鱼片=fish fillet;魚 鱼=fish;海鮮 海鲜=seafood;'+
'麻婆豆腐 麻婆=mapo tofu;油豆腐=bean curd puff;豆腐皮 百葉 百叶=bean curd skin;豆乾 豆干 香干=dry bean curd;豆腐=tofu;上海青 小白菜 青江菜 白菜 青菜=bok choy;雪菜=preserved cabbage;榨菜=szechuan cabbage;豆苗=pea tip;荷蘭豆 荷兰豆=snow pea;四季豆 四季豆=green bean;茄子=eggplant;西蘭花 西兰花=broccoli;菠菜=spinach;蘑菇 冬菇 香菇=mushroom;冬瓜=winter melon;苦瓜=bitter melon;筍 笋=bamboo shoot;黃瓜 黄瓜=cucumber;番茄=tomato;玉米=corn;紫菜=seaweed;什菜 什錦 什锦=mixed vegetable;'+
'蔬菜 素菜=vegetable;吃素 素食 素=vegetarian;咖喱=curry;不辣=not spicy;辣=spicy;芝麻=sesame;花生=peanut;核桃=walnut;腰果=cashew;四川=szechuan;上海=shanghai').split(';').forEach(function (l) {
  var a = l.split('='); a[0].split(' ').forEach(function (k) { ZH[k] = a[1]; });
});
var HAN = /[\u3400-\u9fff]/, ZHRE = new RegExp(Object.keys(ZH).sort(function (a, b) { return b.length - a.length; }).join('|'), 'g');

/* ---------- 2. Text helpers ---------- */
function set(s) { var o = Object.create(null); s.split(' ').forEach(function (x) { o[x] = 1; }); return o; }
function clean(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/['’‘`´ʼ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9\u3400-\u9fff]+/g, ' ').trim();
}
function stem(w) {
  if (w.length > 3 && w.slice(-1) === 's' && !/(ss|us|is)$/.test(w)) {
    if (/ies$/.test(w) && w.length > 4) w = w.slice(0, -3) + 'y';
    else if (/(sh|ch|x|ss|to)es$/.test(w)) w = w.slice(0, -2);
    else w = w.slice(0, -1);
  }
  return Object.prototype.hasOwnProperty.call(SAME, w) ? SAME[w] : w;
}
function words(s) { s = clean(s); return s ? s.split(' ').map(stem) : []; }
/* Typing distance: wrong, missing, extra or swapped letters. Gives up above max. */
function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 99;
  var p2, p = [], c, i, j, best;
  for (j = 0; j <= b.length; j++) p[j] = j;
  for (i = 1; i <= a.length; i++) {
    c = [i]; best = i;
    for (j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], p2[j - 2] + 1);
      if (c[j] < best) best = c[j];
    }
    if (best > max) return 99;
    p2 = p; p = c;
  }
  return p[b.length];
}
function usd(n) { return '$' + (n % 1 ? n.toFixed(2) : n); }
function quote(s) { return '“' + (s.length > 24 ? s.slice(0, 24) + '…' : s) + '”'; }

/* ---------- 3. Prepared once ---------- */
var PHRASE = Object.create(null), PHRASES = [], LONGEST = 1, BASEVOCAB = Object.create(null), FILTERS = Object.create(null);
C.forEach(function (c, n) {
  c.n = n; c.w = c.w || 1;
  c.p.split('|').forEach(function (p) {
    var t = words(p), k = t.join(' ');
    if (!PHRASE[k]) { PHRASE[k] = c; PHRASES.push([k, c]); }
    LONGEST = Math.max(LONGEST, t.length);
    t.forEach(function (w) { BASEVOCAB[w] = 1; });
  });
});
[SPICY, POPULAR, CHEAP, VEGETARIAN, VEGAN].forEach(function (s) { for (var k in s) { FILTERS[stem(k)] = 1; BASEVOCAB[stem(k)] = 1; } });
var OFF = Object.create(null);
OFF_FOOD.forEach(function (w) { OFF[stem(w)] = 'food'; }); OFF_DRINK.forEach(function (w) { OFF[stem(w)] = 'drink'; }); OFF_OTHER.forEach(function (w) { OFF[stem(w)] = 'other'; });
Object.keys(ASK).join(' ').split(' ').concat('allergy allergic allergen intolerant intolerance celiac coeliac gluten dairy lactose wheat soy safe free without under below less than over above between dollar buck mild not non no cheaper price max'.split(' ')).forEach(function (w) { BASEVOCAB[stem(w)] = 1; });
for (var sk in SKIP) BASEVOCAB[sk] = 1;

var MEAT = /beef|pork|chicken|(^| )duck|\bham\b|meat|steak|shrimp|prawn|crab|fish|\beel\b|squid|scallop\b|seafood|carp|tendon|tripe|banco|lobster|wonton/;
var GREEN = /vegetable|vegetarian|bean curd|cabbage|mushroom|spinach|broccoli|eggplant|string bean|snow pea|pea tip|bamboo|squash|cucumber|kau fu|melon|seaweed|scallion/;

/* names that do not say which meat or seafood is inside */
var UNCLEAR = /mixed meat|subgum|triple|singapore|spring roll|spicy eight jewel|eight jewel noodle|wonton|kind of|spicy meat/;

var cacheFor = null, cacheSize = 0, IX = null;
function index(dishes) {
  if (cacheFor === dishes && cacheSize === dishes.length) return IX;
  var vocab = Object.create(null), k;
  for (k in BASEVOCAB) vocab[k] = 1;
  var rows = dishes.map(function (d, i) {
    var raw = String(d.name || ''), core = raw.replace(/\([^)]*\)/g, ' ');
    var t = words(raw), ct = words(core), has = Object.create(null);
    t.forEach(function (w) { has[w] = 1; vocab[w] = (vocab[w] || 1) + 1; });
    var n = core.trim() ? ct.join(' ') : t.join(' ');
    return { d: d, i: i, full: t.join(' '), n: n, exact: clean(raw), size: ct.filter(function (w) { return !SKIP[w]; }).length || 1, has: has, section: String(d.section || ''),
      green: GREEN.test(n) && !MEAT.test(n.replace(/mock duck/, '')) };
  });
  var list = Object.keys(vocab);
  IX = { rows: rows, vocab: vocab, list: list, concept: [], token: Object.create(null), fix: Object.create(null) };
  cacheFor = dishes; cacheSize = dishes.length;
  return IX;
}

/* A "slot" is one thing asked for. hit[i] is how well dish i answers it, cov[i] how many words of its name that uses up. */
function conceptSlot(ix, c) {
  if (ix.concept[c.n]) return ix.concept[c.n];
  var hit = [], cov = [];
  ix.rows.forEach(function (r, i) {
    var h = 0, v = 0, j, m;
    if (!c.only || c.only.test(r.section)) {
      for (j = 0; j < c.r.length; j++) if ((m = c.r[j][0].exec(r.n))) { h = c.r[j][1]; v = m[0].trim().split(' ').filter(function (w) { return !SKIP[w]; }).length; break; }
      if (c.s && c.s[1] > h && !(m && h) && c.s[0].test(r.section)) { h = c.s[1]; }
    }
    hit[i] = h; cov[i] = h ? v : 0;
  });
  return (ix.concept[c.n] = { hit: hit, cov: cov, w: c.w, home: c.home, note: c.note, quiet: c.quiet, c: c });
}
function wordSlot(ix, w) {
  if (ix.token[w]) return ix.token[w];
  return (ix.token[w] = { hit: ix.rows.map(function (r) { return r.has[w] ? 1 : 0; }), cov: ix.rows.map(function (r) { return r.has[w] ? 1 : 0; }), w: LIGHT[w] ? .5 : 1, word: w });
}
function blend(slots, w) {      /* the best of several readings */
  var o = { hit: [], cov: [], w: w || 1 };
  slots[0].hit.forEach(function (_, i) {
    var b = 0, v = 0;
    slots.forEach(function (s) { if (s.hit[i] > b) { b = s.hit[i]; v = s.cov[i]; } });
    o.hit[i] = b * .95; o.cov[i] = v;
  });
  return o;
}

/* The last word, still being typed: the likeliest ending first, the other endings after it */
function unfinished(ix, t, more) {
  if (t.w.length < 3 && !more.length) {
    var o = { hit: [], cov: [], w: 1 };
    ix.rows.forEach(function (r, i) { var p = (' ' + r.n).indexOf(' ' + t.w); o.hit[i] = p < 0 ? 0 : p ? .7 : 1; o.cov[i] = 0; });
    return o;
  }
  var top = null, names = t.starts.map(function (v) { if (!top || ix.vocab[v] > ix.vocab[top]) top = v; return wordSlot(ix, v); });
  var main = PHRASE[top] ? conceptSlot(ix, PHRASE[top]) : wordSlot(ix, top), rest = blend(names.concat(more));
  return { hit: main.hit.map(function (h, i) { return Math.max(h, rest.hit[i] * .7); }), cov: main.cov, w: main.w, home: main.home, note: main.note, quiet: main.quiet };
}

/* The nearest known word, or null. Short words are left alone. */
function correct(ix, w, last) {
  var key = w + (last ? '+' : '');
  if (key in ix.fix) return ix.fix[key];
  var out = null, best = 99, max = w.length >= 8 ? 2 : w.length >= 5 ? 1 : 0;
  if (SLIPS[w]) out = SLIPS[w];
  else if (w.length === 4) {
    ix.list.forEach(function (v) { if (!out && v.length === 4 && v[0] === w[0] && !SKIP[v] && distance(w, v, 1) === 1 && v.split('').sort().join() === w.split('').sort().join()) out = v; });
  } else if (max && w.length <= 24 && !/\d/.test(w)) {
    ix.list.forEach(function (v) {
      if (v.length < 4 || SKIP[v]) return;
      var d = distance(w, v, max); if (d > max || (d === 2 && v[0] !== w[0])) return;
      d += (v[0] === w[0] ? 0 : .6) - Math.min(ix.vocab[v], 90) / 200;
      if (d < best) { best = d; out = v; }
    });
    if (!out && last) ix.list.forEach(function (v) {      /* still typing: "dumpln" on the way to "dumplng" */
      if (v.length <= w.length || v[0] !== w[0] || SKIP[v]) return;
      for (var n = w.length - 1; n <= w.length + 1; n++) if (distance(w, v.slice(0, n), 1) <= 1 && (!out || ix.vocab[v] > ix.vocab[out])) out = v;
    });
  }
  return (ix.fix[key] = out);
}

/* ---------- 4. The search ---------- */
var NUM = { five: 5, six: 6, seven: 7, eight: 8, ten: 10, twelve: 12, fifteen: 15, twenty: 20, thirty: 30 };
function answer(results, note, suggestion) { return { results: results, note: note || null, suggestion: suggestion || null }; }

function findDishes(query, dishes) {
  dishes = dishes || root.DISHES || [];
  var text = String(query === null || query === undefined ? '' : query).slice(0, 200).trim();
  if (!text) return answer([]);
  var ix = index(dishes), rows = ix.rows, f = {}, notes = [], fixed = [];
  var whole = clean(text), exactRow = null, wholeStem = words(text).join(' ');
  rows.forEach(function (r) { if (!exactRow && r.exact === whole) exactRow = r; });
  if (!exactRow) rows.forEach(function (r) { if (!exactRow && (r.full === wholeStem || r.n === wholeStem)) exactRow = r; });

  /* prices, read before the $ is lost */
  var s = text.toLowerCase().replace(ZHRE, function (m) { return ' ' + ZH[m] + ' '; });
  if (!exactRow) {
    s = s.replace(/\b(under|below|than|to|over|above|most|least|max)\s+(five|six|seven|eight|ten|twelve|fifteen|twenty|thirty)\b/g, function (m, a, b) { return a + ' ' + NUM[b]; });
    var N = '\\s*\\$?\\s*(\\d{1,5}(?:\\.\\d{1,2})?)(?:\\s*(?:dollars?|bucks?|usd|\\$))?';
    var take = function (re, fn) { s = s.replace(new RegExp(re, 'g'), function () { fn.apply(null, arguments); return ' '; }); };
    take('between' + N + '\\s*(?:and|to|-)' + N, function (m, a, b) { f.min = Math.min(a, b); f.most = Math.max(a, b); });
    take('(?:under|below|(?:less|cheaper) than|<)' + N, function (m, a) { f.under = +a; });
    take('(?:up to|at most|no more than|max(?:imum)?|within|around|about)' + N, function (m, a) { f.most = +a; });
    take('(?:over|above|more than|at least|>)' + N, function (m, a) { f.min = +a; });
    take('\\$\\s*(\\d{1,5}(?:\\.\\d{1,2})?)(?:\\s*(?:or|and) (?:less|under|below))?', function (m, a) { f.most = +a; });
    take('(\\d{1,5}(?:\\.\\d{1,2})?)\\s*(?:dollars?|bucks?|usd|\\$|(?:or|and) (?:less|under|below))(?:\\s*(?:or|and) (?:less|under|below))?', function (m, a) { f.most = +a; });
    take('^\\s*(\\d{1,3}(?:\\.\\d{1,2})?)\\s*$', function (m, a) { if (+a >= 3) f.most = +a; });
    if (/^\s*(under|below|less than|less|between|max|up to)\s*\$?\s*$/.test(s) && !priced(f)) return answer([], 'Add a price, like “under 10”.');
  }
  s = s.replace(/\b(can['’]?t|cannot|can not|don['’]?t|do not) (eat|have|like|want|do)\b/g, 'no').replace(/what(['’]?s| is| are)?( the)? (good|best|popular)( here| to eat| to order)?|what should (i|we) (get|eat|order|try)/g, 'popular').replace(/plant[ -]based/g, 'vegan').replace(/best[ -]?sell(er|ing)s?|most (popular|ordered)|must[ -]try/g, 'popular').replace(/low(est)? (price|cost)d?/g, 'cheap')
    .replace(/\b(gluten|nut|peanut|dairy|egg|soy|shellfish|sesame|lactose)free\b/g, '$1 free').replace(/\bgf\b/g, 'gluten free').replace(/\bveget?a?r?i?a?n?o\b/g, 'vegetarian');

  if (!exactRow) s = s.replace(/\bfor (two|three|four|five|six|\d+|one|kids?|children|lunch|dinner|tonight|people|a party)( people| persons?)?\b/g, ' ');
  var raw = clean(s).split(' ').filter(Boolean).slice(0, 24), tok = [], k;
  if (!raw.length && !priced(f)) return answer([], 'Type a dish or an ingredient, like “dumplings” or “tofu”.');

  /* known word, start of a word, two words run together, or a typing slip */
  raw.forEach(function (rw, i) {
    var w = stem(rw), last = i === raw.length - 1, j, c;
    /* a word that only means something with more after it: "kung", "xiao", "so" */
    if (last && !exactRow && ix.vocab[w] && !SKIP[w] && !PHRASE[w] && !FILTERS[w] && !/^(no|not|non|free|mild|under|over|less|max|price)$/.test(w) && !wordSlot(ix, w).hit.some(Boolean))
      return tok.push({ w: w, raw: rw, starts: ix.list.filter(function (v) { return v.lastIndexOf(w, 0) === 0 && !SKIP[v]; }) });
    if (exactRow || ix.vocab[w] || OFF[w] || HAN.test(w) || /^\d+$/.test(w)) return tok.push({ w: w, raw: rw });
    if (SLIPS[w]) { fixed.push(SLIPS[w]); return tok.push({ w: SLIPS[w], raw: rw }); }
    var starts = (last || w.length >= 4) ? ix.list.filter(function (v) { return v.lastIndexOf(w, 0) === 0 && !SKIP[v]; }) : [];
    if (!starts.length && w !== rw && last) starts = ix.list.filter(function (v) { return v.lastIndexOf(rw, 0) === 0; });
    if (starts.length) {
      if (w.length >= 3 && starts.every(function (v) { return FILTERS[v]; })) return tok.push({ w: starts[0], raw: rw });
      return tok.push({ w: w, raw: rw, starts: starts });
    }
    for (j = 2; j <= w.length - 2; j++) {
      var a = stem(w.slice(0, j)), b = stem(w.slice(j));
      if (ix.vocab[a] && ix.vocab[b] && (a.length > 2 && b.length > 2 || PHRASE[a + ' ' + b])) { tok.push({ w: a, raw: a }); return tok.push({ w: b, raw: b }); }
    }
    c = correct(ix, w, last);
    if (c) { fixed.push(c); return tok.push({ w: c, raw: c }); }
    tok.push({ w: w, raw: rw, unknown: true });
  });
  var suggestion = fixed.length ? fixed.join(' ') : null;
  var at = function (i) { return tok[i] ? tok[i].w : ''; }, line = ' ' + tok.map(function (t) { return t.w; }).join(' ') + ' ';

  /* diets and allergies: never promise anything */
  if (!exactRow) {
    var allergy = /allerg|intoleran|celiac|coeliac| safe /.test(line) || / \S+ free /.test(line) || / gluten $/.test(line) || / (gluten|dairy|lactose|wheat) /.test(line) && !/wheat gluten|gluten (puff|cake)/.test(line);
    var neg = / (?:no|without|not|non|zero|minus|avoid) (\S+) /.exec(line);
    if (neg && ALLERGEN[neg[1]]) allergy = true;
    if (allergy) return answer([], 'The menu does not list allergens or ingredients, so this search cannot tell you what is safe. Please tell the restaurant about your allergy or diet before you order.', suggestion);
    for (k in ASK) if (line.indexOf(' ' + k + ' ') >= 0) return answer([], 'The menu does not say which dishes are ' + ASK[k] + '. Please ask the restaurant before you order.', suggestion);
  }

  /* "fried chicken rice" means fried rice */
  var has = function (w) { return line.indexOf(' ' + w + ' ') >= 0; };
  if (has('fried') && (has('rice') || has('noodle')) && !exactRow && !/ (dumpling|bun|rice cake|rice noodle) /.test(line)) {
    var base = has('rice') ? 'rice' : 'noodle', from = tok.findIndex(function (t) { return t.w === 'fried'; }), to = tok.findIndex(function (t) { return t.w === base; });
    if (to !== from + 1) { var mv = tok.splice(from, 1)[0]; to = tok.findIndex(function (t) { return t.w === base; }); if (at(to - 1) === 'pan') { tok.splice(to, 0, mv); } else tok.splice(to, 0, mv); }
  } else if (at(0) === 'stir' && at(1) === 'fried') tok.splice(0, 2);

  /* filters and slots, left to right, longest phrase first */
  var slots = [], out = [], missing = [], i = 0;
  while (i < tok.length) {
    var t = tok[i], w = t.w, nx = at(i + 1), n, c = null, used = 1, j, key;
    if (/^(no|without|not|non|zero|minus|avoid)$/.test(w) && nx) {
      if (SPICY[nx]) { f.mild = true; i += 2; continue; }
      var half = tok[i + 1];      /* "no p", "no por": still typing */
      if (half.starts) { if (nx.length < 3) { i += 2; continue; } nx = half.w = half.raw = half.starts.slice().sort(function (a, b) { return ix.vocab[b] - ix.vocab[a]; })[0]; }
      for (n = Math.min(LONGEST, tok.length - i - 1); n > 0 && !c; n--) { key = tok.slice(i + 1, i + 1 + n).map(function (x) { return x.w; }).join(' '); if (PHRASE[key]) { c = PHRASE[key]; used = n; } }
      if (c || ix.vocab[nx]) { out.push({ slot: c ? conceptSlot(ix, c) : wordSlot(ix, nx), name: tok.slice(i + 1, i + 1 + used).map(function (x) { return x.raw; }).join(' '), meat: /^(pork|beef|chicken|meat|shrimp|seafood|fish|prawn)$/.test(nx) && nx }); i += 1 + used; continue; }
    }
    if (w === 'mild') { f.mild = true; i++; continue; }
    for (n = Math.min(LONGEST, tok.length - i); n > 0 && !c; n--) {
      key = tok.slice(i, i + n).map(function (x) { return x.w; }).join(' ');
      if (PHRASE[key]) { c = PHRASE[key]; used = n; }
    }
    /* the last words may be the start of a phrase: "soup dum" */
    if (i + used < tok.length || !c) {
      for (n = tok.length - i; n > used || (!c && n === 1 && i === tok.length - 1); n--) {
        if (n > LONGEST || n < 1) { if (n < 1) break; continue; }
        var end = tok[tok.length - 1]; if (!end.starts && n === 1) break;
        if (!end.starts && !(end.w.length < 3 && !SKIP[end.w])) break;
        key = tok.slice(i, i + n).map(function (x) { return x.w; }).join(' ');
        var more = n === 1 && end.w.length < 3 && end.starts.some(function (v) { return ix.vocab[v] > 1; }) ? [] : PHRASES.filter(function (p) { return p[0].lastIndexOf(key, 0) === 0; }).map(function (p) { return conceptSlot(ix, p[1]); });
        if (more.length && n > 1) {
          var each = tok.slice(i, i + n).map(function (x) { return x.starts ? blend(x.starts.map(function (v) { return wordSlot(ix, v); })) : PHRASE[x.w] ? conceptSlot(ix, PHRASE[x.w]) : wordSlot(ix, x.w); });
          var both = { hit: rows.map(function (_, q) { return Math.min.apply(null, each.map(function (e) { return e.hit[q]; })) * .95; }), cov: each[0].cov, w: 1 };
          slots.push(blend(more.concat(both), 1.2)); used = n; c = 'done'; break;
        }
        if (n === 1) { slots.push(unfinished(ix, end, more)); c = 'done'; used = 1; break; }
      }
    }
    if (c === 'done') { i += used; continue; }
    if (!(c && used > 1)) {
      if (SPICY[w]) { if (!(w === 'hot' && (nx === 'soup' || nx === 'tea'))) f.spicy = true; i++; if (at(i) === 'and' && SPICY[at(i + 1)]) i++; continue; }
      if (POPULAR[w]) { f.popular = true; i++; continue; }
      if (CHEAP[w]) { f.cheap = true; i++; continue; }
      if (VEGETARIAN[w]) { f.diet = f.diet || 'vegetarian'; i++; continue; }
      if (VEGAN[w]) { f.diet = 'vegan'; i++; continue; }
    }
    if (c) { slots.push(conceptSlot(ix, c)); if (c.diet) f.dietNote = true; i += used; continue; }
    if (SKIP[w] || w === 'price' || w === 'no' || w === 'than' || /^(under|over|below|above|less|max|free|not|non|without|between|dollar|buck)$/.test(w)) { i++; continue; }
    if (t.starts) slots.push(unfinished(ix, t, []));
    else if (!t.unknown && !OFF[w] && ix.vocab[w] && wordSlot(ix, w).hit.some(Boolean)) slots.push(wordSlot(ix, w));
    else if (OFF[w] && wordSlot(ix, w).hit.some(Boolean)) slots.push(wordSlot(ix, w));
    else if (!/^\d$/.test(w)) { missing.push(t); }
    i++;
  }
  if (exactRow) { f = { exact: true }; out = []; }

  /* nothing we can use */
  var anyFilter = f.spicy || f.mild || f.popular || f.cheap || f.diet || priced(f) || out.length;
  if (!slots.length && !anyFilter) {
    if (missing.length) return answer([], unknownNote(missing), suggestion);
    if (tok.length === 1 && tok[0].w.length < 2) return answer([]);
    return answer([], 'Type a dish or an ingredient, like “dumplings” or “tofu”.');
  }
  if (missing.length) notes.push(unknownNote(missing, slots.length > 0));

  /* strict filters first: diet and "no pork" are never relaxed */
  var pool = rows;
  if (f.diet) pool = pool.filter(function (r) { return r.green && !(f.diet === 'vegan' && /\begg\b/.test(r.n)); });
  out.forEach(function (o) {
    pool = pool.filter(function (r) {
      if (o.meat && UNCLEAR.test(r.n)) return false;
      if (/^(shrimp|prawn)$/.test(o.meat) && /seafood/.test(r.n)) return false;
      if (o.meat === 'pork' && /banco|\bham\b/.test(r.n)) return false;
      if (o.meat === 'meat') return !/beef|pork|chicken|(^| )duck|\bham\b|meat|steak|banco|tripe|tendon|wonton/.test(r.n.replace(/mock duck/, ''));
      if (o.meat && /^(seafood|fish)$/.test(o.meat)) return !/shrimp|prawn|crab|fish|\beel\b|squid|scallop\b|seafood|carp|lobster/.test(r.n);
      return !o.slot.hit[r.i];
    });
  });

  /* score */
  var totalW = missing.length, spicyName = / (hot|spicy) /.test(line);
  slots.forEach(function (sl) { totalW += sl.w; });
  var scored = pool.map(function (r) {
    var got = 0, hits = 0, sum = 0, cov = 0;
    slots.forEach(function (sl) { var h = sl.hit[r.i]; if (h && (h >= .5 || slots.length === 1)) { got += sl.w; hits++; sum += h; cov += sl.cov[r.i]; } });
    var full = hits === slots.length || exactRow === r, avg = hits ? sum / hits : 1; cov = Math.min(1, cov / r.size);
    var x = 0;
    if (exactRow === r) x += 5000;
    if (full && slots.length && cov === 1 && avg >= .9) x += 60;
    x += avg * 40 + cov * 6;
    if (slots.length === 1 && slots[0].home && slots[0].home.test(r.section)) x += 7;
    if (slots.length > 1 && !full && slots.some(function (sl) { return sl.hit[r.i] && sl.home && sl.home.test(r.section); })) x += 4;
    if (slots.length > 1 && (' ' + r.full + ' ').indexOf(line) >= 0) x += 6;
    if (f.spicy && spicyName && /spicy|\bhot\b/.test(r.n)) x += 5;
    if (f.diet && !slots.length && /^Vegetable/.test(r.section)) x += 3;
    if (!slots.length && f.popular && !r.d.popular) x -= 5;
    if (/\bno pork\b/.test(r.full) && out.some(function (o) { return o.meat; })) x += 12;
    x += (r.d.popular ? 5 : 0) + (r.d.photo ? 2.5 : 0);
    return { r: r, d: r.d, full: full, avg: avg, part: totalW ? got / totalW : 1, x: x };
  });
  var fulls = scored.filter(function (h) { return h.full; });
  var parts = slots.length > 1 ? scored.filter(function (h) { return !h.full && h.part >= .499; }) : [];
  if (slots.length > 1 && !fulls.length) {
    var top = parts.reduce(function (m, h) { return Math.max(m, h.part); }, 0);
    parts = parts.filter(function (h) { return h.part >= top - .001; });
    if (parts.length) { if (!missing.length && !exactRow) notes.push('No dish has all of those words. These come closest.'); fulls = parts; parts = []; }
  }

  /* softer filters: if nothing fits, say so and show the nearest */
  var asked = slots.length > 0;
  var ask = function (test, sorry, on) {
    if (!on) return;
    var y = fulls.filter(test);
    if (y.length) { fulls = y; parts = parts.filter(test); }
    else if (fulls.length) { notes.push(sorry); }
  };
  ask(function (h) { return h.d.spicy; }, 'None of these is marked spicy on the menu. Ask the restaurant if they can make it hot.', f.spicy);
  ask(function (h) { return !h.d.spicy; }, 'All of these are marked spicy. Ask the restaurant if they can make it mild.', f.mild);
  ask(function (h) { return h.d.popular; }, 'None of these is marked popular on the menu, but they fit the rest.', f.popular);
  if (f.cheap || priced(f)) { var good = fulls.filter(function (h) { return h.avg >= .5; }); if (good.length) fulls = good; }
  var byPrice = function (a, b) { return a.d.price - b.d.price || b.x - a.x || a.r.i - b.r.i; };
  if (priced(f)) {
    var fits = function (h) { var p = h.d.price; return !(f.under !== undefined && p >= f.under) && !(f.most !== undefined && p > f.most) && !(f.min !== undefined && p < f.min); };
    var ok = fulls.filter(fits); parts = parts.filter(fits);
    if (ok.length) fulls = ok;
    else if (fulls.length) {
      var near = fulls.slice().sort(byPrice); if (f.min !== undefined && f.min > near[0].d.price) near.reverse();
      fulls = near.slice(0, 3); parts = [];
      notes.push('Nothing at that price. The closest ' + (fulls.length > 1 ? 'start at ' : 'is ') + usd(near[0].d.price) + '.');
      return answer(fulls.map(function (h) { return h.d; }), notes.join(' '), suggestion);
    }
  }
  var rank = function (a, b) { return b.x - a.x || a.r.i - b.r.i; };
  if (f.cheap) {
    if (!asked && !f.spicy && !f.diet && !f.popular && !priced(f)) fulls = fulls.filter(function (h) { return h.d.price < 11; });
    fulls.sort(byPrice); parts = []; notes.push('Lowest price first.');
  } else fulls.sort(rank);
  /* a few near misses under a short list */
  var list = fulls;
  if (parts.length && fulls.length < 4) list = fulls.concat(parts.sort(function (a, b) { return b.part - a.part || rank(a, b); }).slice(0, 8 - fulls.length));

  /* what to say */
  if (!exactRow && list.length) slots.forEach(function (sl) {
    if (sl.note && !(sl.quiet && sl.quiet.test(line.trim())) && notes.indexOf(sl.note) < 0 && list.slice(0, 5).some(function (h) { return sl.hit[h.r.i]; })) notes.push(sl.note);
  });
  if (f.diet || f.dietNote) {
    if (f.diet && !list.length) return answer([], 'No dish that fits is named for vegetables or bean curd (tofu). Ask the restaurant what they can make ' + f.diet + '.', suggestion);
    notes.unshift('This goes by the dish name only. Ask the restaurant about broth, egg and sauces.');
  }
  if (out.length && list.length) notes.unshift('This leaves out dishes with ' + out.map(function (o) { return o.name; }).join(' or ') + ' in the name. Other dishes may still contain it, so ask the restaurant.');
  if (!list.length) notes = [missing.length ? unknownNote(missing) : 'No dish on this menu fits that. Try one word, like “duck” or “tofu”.'];
  return answer(list.map(function (h) { return h.d; }), notes.slice(0, 2).join(' '), suggestion);
}
function priced(f) { return f.under !== undefined || f.most !== undefined || f.min !== undefined; }
function unknownNote(missing, rest) {
  var m = missing[0], kind = OFF[m.w];
  if (rest) return 'Nothing on this menu is called ' + quote(m.raw) + '. These match the rest.';
  if (kind === 'drink') return 'No drinks are listed on this menu. Please ask the restaurant.';
  if (kind === 'other') return 'This search only looks through the dishes. Try “dumplings” or “tofu”.';
  if (kind === 'food') return 'There is no ' + m.raw + ' on this menu. Try “beef”, “noodles” or “tofu”.';
  return 'No dish matches ' + quote(m.raw) + '. Try one plain word, like “duck”, “noodles” or “tofu”.';
}

root.findDishes = findDishes;
/* Get ready in small steps after the page loads, so the first key press is not the slow one */
if (typeof document !== 'undefined' && root.DISHES) {
  var warm = ['b', 'tofu', 'dumplng', 'cheap spicy noodles', 'so', 'chicken with brocoli'];
  var step = function () { if (warm.length) { findDishes(warm.shift(), root.DISHES); setTimeout(step, 60); } };
  setTimeout(step, 300);
}
if (typeof module !== 'undefined' && module.exports) module.exports = findDishes;
})(typeof window !== 'undefined' ? window : globalThis);
