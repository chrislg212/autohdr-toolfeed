/* Everything here comes from sylviasrestaurant.com, read December 23, 2026. p = price in dollars. */
window.SYLVIAS = {
  name: "Sylvia's Restaurant", phone: "(212) 996-0660", tel: "+12129960660", email: "info@sylviasrestaurant.com",
  address: "328 Malcolm X Blvd, Harlem, NY 10027",
  links: {
    reserve: "https://resy.com/cities/new-york-ny/venues/sylvias-restaurant",
    order: "https://direct.chownow.com/order/22566/locations/32842",
    map: "https://www.google.com/maps/dir/?api=1&destination=Sylvia%E2%80%99s%20Restaurant&destination_place_id=ChIJb8Xw0wz2wokRXhp1-HSLvkI",
    party: "https://sylviasrestaurant.tripleseat.com/party_request/21255",
    gift: "https://www.toasttab.com/sylvias-restaurant/giftcards",
    products: "https://sylviassoulfoodbrand.com/", instagram: "https://www.instagram.com/sylviasrestaurant", facebook: "https://www.facebook.com/48011858940"
  },
  /* 0 = Sunday; hours in 24h, New York time */
  hours: { 0:[11,20], 1:[11,20], 2:[11,20], 3:[11,22], 4:[11,22], 5:[11,22], 6:[11,22] },
  closed: { "2026-12-25": "Christmas Day" },
  plateNote: "All entrées come with two side orders and homemade cornbread. Collard greens and mac & cheese are premium sides, $2 more.",
  menu: [
    { id:"starters", name:"Starters", items:[
      { n:"Fried Chicken Wings", p:16, d:"Mix of flats and drums.", img:"wings" },
      { n:"Catfish Fingers", p:19, d:"With house-made tartar sauce.", img:"catfish-fingers" },
      { n:"Spicy Fish Fritters", p:16, d:"With house-made tartar sauce." },
      { n:"Chicken Livers", p:13, d:"Sautéed with onions and peppers, with Sylvia's brown gravy.", img:"livers" } ]},
    { id:"chicken", name:"Chicken", plate:true, items:[
      { n:"Sylvia's Down Home Fried Chicken", p:25, img:"fried-chicken" },
      { n:"Sylvia's Smothered Chicken", p:25, d:"Lightly fried chicken slow-cooked in Sylvia's brown gravy." },
      { n:"Oven Baked Half Chicken", p:26, d:"Seasoned to perfection with fresh herb.", img:"baked-chicken" } ]},
    { id:"pork", name:"Pork", plate:true, items:[
      { n:"Bar-B-Que Ribs", p:29, d:"Sylvia's World Famous Talked About pork ribs with Sylvia's original sassy sauce.", img:"ribs" },
      { n:"Pork Chops", p:25, p2:32, pl:"one chop", p2l:"two chops", d:"Golden fried, grilled (GF) or smothered.", img:"pork-chop" },
      { n:"Pork Ribs & Chicken", full:"Sylvia's World-Famous Bar-B-Que Pork Ribs & Fried or Smothered Chicken", p:35, d:"The combination: ribs with original sassy sauce, chicken fried or smothered.", img:"ribs-chicken" } ]},
    { id:"seafood", name:"Seafood", plate:true, items:[
      { n:"Carolina Style Catfish", full:"Tasty Carolina Style Fried or Grilled Catfish", p:30, d:"Fried or grilled.", img:"catfish" },
      { n:"Grandma Julia's Cornmeal Fried Whiting", p:25 },
      { n:"Grilled Atlantic Bar-B-Que Salmon", p:32, img:"salmon" } ]},
    { id:"waffles", name:"Waffles", items:[
      { n:"Waffle with Harlem Style Fried Chicken", p:24, img:"waffle-chicken" },
      { n:"Waffle with Carolina Style Smothered Chicken", p:24 },
      { n:"Waffle with Chicken Wings", p:24, d:"Four pieces." },
      { n:"Waffle", p:14, t:"V" } ]},
    { id:"salads", name:"Salads & Veggie", items:[
      { n:"Veggie Platter", p:28, t:"V", d:"Choose four sides, one of each.", img:"veggie-platter" },
      { n:"Soulful Caesar Salad", p:15, t:"V", d:"Kale and mixed greens. Add grilled chicken +$10 or grilled salmon +$16." },
      { n:"Watermelon Salad", p:16, d:"Arugula with feta cheese and balsamic vinaigrette.", img:"watermelon-salad" } ]},
    { id:"sandwiches", name:"Sandwiches", note:"Add bacon $2, grilled onions 75¢, or American, cheddar, mozzarella or Monterey Jack $1.50.", items:[
      { n:"Sylvia's Chicken Sandwich", p:20, d:"Fried, grilled or BBQ chicken breast on a toasted brioche bun with mayo and house pickles. With french fries." },
      { n:"Sylvia's Sassy Angus Beef Burger", p:23, d:"On a brioche bun with lettuce, tomato, sliced onion and house pickles, cooked medium well unless otherwise specified. With french fries." } ]},
    { id:"sides", name:"Sides", items:[
      { n:"Traditional Collard Greens", p:11, t:"GF", prem:true, img:"greens" },
      { n:"Vegetarian Collard Greens", p:11, t:"V, GF", prem:true, img:"greens-veg" },
      { n:"Baked Macaroni & Cheese", p:11, t:"V", prem:true, img:"mac" },
      { n:"Candied Yams", p:8, t:"V, GF" },
      { n:"Potato Salad", p:8, t:"V, GF", img:"potato-salad" },
      { n:"Black Eyed Peas", p:9, t:"GF", img:"black-eyed-peas" },
      { n:"String Beans", p:8, t:"V, GF", img:"string-beans" },
      { n:"Pickled Beets", p:8, t:"V, GF", img:"beets" },
      { n:"Grits", p:7, t:"V", img:"grits" },
      { n:"Steamed Rice", p:7, d:"With brown gravy.", img:"rice" },
      { n:"Sassy Rice", p:8, t:"V, GF", d:"Friday to Sunday.", days:[5,6,0] },
      { n:"Cornbread", p:3, extra:true, img:"cornbread" },
      { n:"Sylvia's Sassy BBQ Sauce", p:3, t:"GF, V", extra:true, img:"bbq-sauce" },
      { n:"Sylvia's Brown Gravy", p:3, t:"V", extra:true, img:"gravy" } ]},
    { id:"dessert", name:"Dessert", items:[
      { n:"Peach Cobbler", p:12, img:"peach-cobbler" },
      { n:"Sweet Potato Pie", p:12, img:"sweet-potato-pie" },
      { n:"Banana Pudding", p:12 },
      { n:"Peach Cobbler Waffle", p:12 },
      { n:"Red Velvet Cake", p:10, img:"red-velvet" },
      { n:"Chocolate Layer Cake", p:10, d:"Vanilla cake with chocolate frosting.", img:"chocolate-cake" },
      { n:"Coconut Pineapple Cake", p:10 },
      { n:"Vanilla Ice Cream", p:7 },
      { n:"À la mode", p:4.5, d:"Add ice cream to any dessert." } ]}
  ],
  specials: [
    { days:[3], n:"Oxtails", p:45, d:"Braised oxtails with mixed greens salad and your choice of steamed rice, sassy rice or rice & peas. Subject to availability." },
    { days:[4], n:"Stewed Turkey Wings", p:27, d:"With homemade cornbread dressing and your choice of one more side.", img:"turkey-wings" },
    { days:[5,6,0], n:"Grilled BBQ Short Ribs of Beef", p:45, d:"With mixed greens salad and your choice of garlic mashed potatoes, french fries or steamed rice.", img:"short-ribs" },
    { days:[5,6,0], n:"Chitterlings with Hog Maws", full:"Time Honored Southern Style Chitterlings", p:30, d:"Southern delicacy prepared in our traditional recipe.", img:"chitterlings" } ],
  lunch: { days:[1,2,3,4,5], from:12, to:16, p:17, d:"One dish and one side. Not on holidays.", items:["Chicken leg, fried or smothered","Chicken livers","One pork chop, fried or smothered","Fried whiting"] },
  happy: { days:[1,2,3,4,5], from:15, to:19, items:[["Cocktails",10],["Wine by the glass",8],["Beer",5],["Wine by the bottle",30]] },
  gospel: { days:[0], from:12.5, to:16, d:"Live gospel music every Sunday.", acts:[["1st and 2nd Sundays","Antoine Dolberry"],["3rd Sundays","The Deborah Newallo Experience"],["4th and 5th Sundays","Daria Jones"]] }
};
