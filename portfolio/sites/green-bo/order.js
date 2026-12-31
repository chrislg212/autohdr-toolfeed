(function (root) {
'use strict';

var RULES = {
  live: false,
  restaurant: { name: 'Deluxe Green Bo', phone: '(212) 625-2359', address: '66 Bayard Street, New York, NY 10013' },
  timezone: 'America/New_York',
  hours: [
    ['11:00', '22:00'], ['11:00', '22:00'], ['11:00', '22:00'], ['11:00', '22:00'],
    ['11:00', '22:00'], ['11:00', '22:30'], ['11:00', '22:30']
  ],
  closedDates: [],
  methods: {
    pickup: {
      name: 'Pickup / to go',
      minutes: 15, minimumCents: 0, feeCents: 0,
      payOnline: true,
      payName: 'Pay at the restaurant', payNote: 'When you pick up your food.'
    },
    delivery: {
      name: 'Delivery',
      minutes: 30, minimumCents: 1500, feeCents: 600,
      minimumCounts: 'food',
      payOnline: false,
      payName: 'Pay the driver in cash', payNote: 'When your food arrives. The driver takes cash only.'
    }
  },
  slotMinutes: 15,
  daysAhead: 7,
  lastOrderBeforeClose: 0,
  slotGraceMinutes: 5,
  deliveryArea: {


    maybeZips: ['10002', '10003', '10004', '10005', '10006', '10007', '10009', '10012', '10013', '10014', '10038', '10041', '10045', '11201']
  },
  tax: {
    ratePer100000: 8875,
    onFood: true, onDeliveryFee: true, onTip: false
  },
  tip: { choices: [15, 18, 20], maxCents: 50000 },
  lunch: {
    name: 'Lunch special', cents: 2695, extraCents: 1195, pick: 3, from: '11:00', to: '15:30',
    maxExtras: 20
  },
  maxQty: 50,
  maxNote: 200
};

/* ===================================================================
   CONNECT LATER. The one place where a real order leaves this page.
   Only used when RULES.live is true. It gets the whole order and must
   return a Promise of {accepted: true, number: 'A66'} once the kitchen
   has it, or {accepted: false} if it was refused. The other end must
   work out every price again and ignore a repeated order.ref.
   =================================================================== */
function sendToRestaurant(order) {
}

/* ===== Small helpers ===== */
var KEY = 'dgb-cart', VERSION = 1, MIN = 60000;
var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function copy(o) { return JSON.parse(JSON.stringify(o)); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function isObj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
function toCents(dollars) { return Math.round(Number(dollars) * 100); }
function money(cents) {
  var c = Math.abs(Math.round(cents) || 0);
  return (cents < 0 ? '-' : '') + '$' + String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+$)/g, ',') + '.' + pad(c % 100);
}
/* part of an amount, in whole numbers only; half a cent goes up */
function share(cents, rate, outOf) { return Math.floor((cents * rate + Math.floor(outOf / 2)) / outOf); }
function plain(v) {
  if (typeof v !== 'string' && typeof v !== 'number') return '';
  return String(v).normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim();
}
/* full-width digits and signs, as typed on Chinese keyboards, become plain ones */
function ascii(v) { return plain(typeof v === 'string' ? v.normalize('NFKC') : v); }
function cut(s, max) { var a = Array.from(s); return a.length > max ? a.slice(0, max).join('').trim() : s; }
function luhn(d) {
  var sum = 0;
  for (var i = 0; i < d.length; i++) { var n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9; } sum += n; }
  return sum % 10 === 0;
}
/* payment numbers have no business in a note or a name: take them out */
function scrub(s) {
  var found = false;
  var t = s.replace(/\d(?:[ .-]?\d){12,18}/g, function (m) {
    if (!luhn(m.replace(/\D/g, ''))) return m;
    found = true; return '';
  });
  return { text: found ? plain(t) : s, found: found };
}
/* "5", "$5.50", "1,200.00" to cents. Read as text, so there is no rounding. */
function readAmount(v) {
  var m = /^\$?(\d{1,7}|\d{1,3}(?:,\d{3})+)?(?:\.(\d{0,2}))?$/.exec(ascii(v).replace(/ /g, ''));
  if (!m || (m[1] === undefined && !m[2])) return null;
  return Number((m[1] || '0').replace(/,/g, '')) * 100 + Number(((m[2] || '') + '00').slice(0, 2));
}
function wordList(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
function minutesOf(hhmm) { var p = hhmm.split(':'); return p[0] * 60 + +p[1]; }
function clockLabel(min) { var h = Math.floor(min / 60), m = min % 60; return (h % 12 || 12) + ':' + pad(m) + (h < 12 ? ' am' : ' pm'); }

/* ===== New York time, wherever the visitor is ===== */
function makeZone(tz) {
  var f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
  function wall(ms) {
    var p = {}; f.formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = +x.value; });
    return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second);
  }
  function offset(ms) { return wall(ms) - Math.floor(ms / 1000) * 1000; }
  function parts(ms) {
    var d = new Date(wall(ms));
    return { date: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  /* a New York date and minute of the day to a real moment; looks the offset up twice so clock changes come out right */
  function at(date, min) {
    var guess = Date.parse(date + 'T00:00:00Z') + min * MIN;
    return guess - offset(guess - offset(guess));
  }
  return { parts: parts, at: at, offset: offset };
}
function addDays(date, n) { return new Date(Date.parse(date + 'T00:00:00Z') + n * 86400000).toISOString().slice(0, 10); }
function weekday(date) { return new Date(date + 'T00:00:00Z').getUTCDay(); }

/* ===== One order ===== */
function create(opt) {
  opt = opt || {};
  var R = copy(RULES);
  Object.keys(opt.rules || {}).forEach(function (k) { R[k] = isObj(R[k]) ? Object.assign({}, R[k], opt.rules[k]) : opt.rules[k]; });
  var zone = makeZone(R.timezone);
  var send = opt.send || sendToRestaurant;
  var realNow = opt.now || function () { return Date.now(); };
  var fixed = null;
  function now() { return fixed === null ? realNow() : fixed; }

  /* --- the menu --- */
  var MENU = new Map();
  var rawOptions = opt.options || root.OPTIONS || {};
  (opt.dishes || root.DISHES || []).forEach(function (d) {
    var seen = {};
    var groups = (has(rawOptions, d.id) && rawOptions[d.id] || []).map(function (g, i) {
      var name = plain(g.name) || 'Choice ' + (i + 1);
      while (has(seen, name)) name += ' (more)';
      seen[name] = 1;
      return {
        name: name, required: !!g.required, min: g.min || 0, max: g.max === undefined ? 1 : g.max,
        choices: g.choices.map(function (c) { var x = toCents(c.extra || 0); return { name: c.name, cents: x, text: x ? '+' + money(x) : '' }; })
      };
    });
    MENU.set(String(d.id), { id: String(d.id), name: plain(d.name), cents: toCents(d.price), groups: groups });
  });
  if (!MENU.size && typeof console !== 'undefined') console.warn('order.js: load dishes.js before order.js');

  /* options.js and words.js both make a window.LUNCH; either will do */
  var L = opt.lunch || root.LUNCH || {}, l = R.lunch;
  if (L.price) l.cents = toCents(L.price);
  if (L.extraDishPrice) l.extraCents = toCents(L.extraDishPrice);
  if (L.extraDishMax) l.maxExtras = L.extraDishMax;
  if (L.pick) l.pick = L.pick;
  if (L.from) l.from = L.from;
  if (L.to) l.to = L.to;
  var repeats = L.repeatsAllowed !== false;
  var LUNCHES = Array.isArray(L.dishes) ? L.dishes.slice()
    : (L.groups || []).reduce(function (a, g) { return a.concat(Array.isArray(g.d) ? g.d : []); }, []);
  var lunchHours = clockLabel(minutesOf(l.from)) + ' to ' + clockLabel(minutesOf(l.to));

  /* --- what is remembered --- */
  var lines, nextId, method, tip, time, payment, details, address, undos, notes, ref, refFor, busy;
  function reset() { lines = []; nextId = 1; method = null; tip = null; time = 'asap'; undos = []; notes = []; }
  function resetPerson() { payment = 'in_person'; details = {}; address = {}; }
  reset(); resetPerson(); busy = null;

  var listeners = [];
  function changed() {
    save();
    listeners.slice().forEach(function (fn) { try { fn(); } catch (e) { if (typeof console !== 'undefined') console.error(e); } });
  }
  function done(extra, message) { changed(); return Object.assign({ ok: true, message: message || '' }, extra); }
  function no(code, message) { return { ok: false, code: code, message: message }; }

  /* --- lines --- */
  function unit(ln) {
    if (ln.kind === 'lunch') return l.cents + ln.extras.length * l.extraCents;
    var d = MENU.get(ln.dishId);
    return d.groups.reduce(function (sum, g) {
      return sum + g.choices.reduce(function (s, c) { return s + ((ln.options[g.name] || []).indexOf(c.name) >= 0 ? c.cents : 0); }, 0);
    }, d.cents);
  }
  function missing(ln) {
    if (ln.kind === 'lunch') return ln.picks.length < l.pick ? ['picks'] : [];
    return MENU.get(ln.dishId).groups.filter(function (g) {
      var n = (ln.options[g.name] || []).length;
      return n < (g.required ? Math.max(1, g.min) : n ? g.min : 0);
    }).map(function (g) { return g.name; });
  }
  function nameOf(ln) { return ln.kind === 'lunch' ? l.name : MENU.get(ln.dishId).name; }
  function identity(ln) {
    return JSON.stringify(ln.kind === 'lunch'
      ? ['lunch', ln.picks.slice().sort(), ln.extras.slice().sort(), ln.soup, ln.rice, ln.note]
      : ['dish', ln.dishId, MENU.get(ln.dishId).groups.map(function (g) { return ln.options[g.name] || []; }), ln.note]);
  }
  function show(ln) {
    var o = {}, info = [], u = unit(ln);
    if (ln.kind === 'dish') MENU.get(ln.dishId).groups.forEach(function (g) {
      var a = ln.options[g.name] || [];
      if (!a.length) return;
      o[g.name] = g.max === 1 ? a[0] : a.slice(); info = info.concat(a);
    });
    else {
      info = ln.picks.slice();
      ln.extras.forEach(function (x) { info.push('Extra: ' + x + ' (+' + money(l.extraCents) + ')'); });
      info.push(ln.soup && ln.rice ? 'Free soup and rice' : ln.soup ? 'Free soup, no rice' : ln.rice ? 'Free rice, no soup' : 'No soup or rice');
    }
    return {
      id: ln.id, kind: ln.kind, dishId: ln.kind === 'dish' ? ln.dishId : null, name: nameOf(ln), qty: ln.qty, note: ln.note,
      options: o, picks: (ln.picks || []).slice(), extras: (ln.extras || []).slice(), soup: !!ln.soup, rice: !!ln.rice,
      details: info, unitCents: u, unitText: money(u), lineCents: u * ln.qty, lineText: money(u * ln.qty),
      missing: missing(ln), atLimit: ln.qty >= R.maxQty
    };
  }
  function find(id) { for (var i = 0; i < lines.length; i++) if (lines[i].id === id) return i; return -1; }
  var GONE = 'That is no longer in your cart.';
  var LIMIT = 'That is the most we can take of one dish here, ' + R.maxQty + '. For a bigger order, please call ' + R.restaurant.phone + '.';

  function readQty(v) { var s = ascii(v); return /^\d{1,9}$/.test(s) ? Number(s) : null; }
  function readNote(v) {
    var s = scrub(plain(v));
    return { text: cut(s.text, R.maxNote), message: s.found ? 'We took a long number out of your note. Please never put payment details there.' : '' };
  }
  /* {"Size":"Large"} to {"Size":["Large"]}; anything not on the menu is refused */
  function readOptions(d, given) {
    var out = {}, bad = null;
    if (given !== undefined && given !== null && !isObj(given)) return { bad: 'Please choose again for ' + d.name + '.' };
    Object.keys(given || {}).forEach(function (k) {
      var g = d.groups.filter(function (x) { return x.name === k; })[0], v = given[k];
      if (v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length)) return;
      var want = Array.isArray(v) ? v : [v];
      if (!g || !want.every(function (n) { return g.choices.some(function (c) { return c.name === n; }); })) { bad = 'That choice is not offered with ' + d.name + '. Please choose again.'; return; }
      var a = g.choices.map(function (c) { return c.name; }).filter(function (n) { return want.indexOf(n) >= 0; });
      if (g.max && a.length > g.max) { bad = 'Choose no more than ' + g.max + ' for ' + d.name + '.'; return; }
      out[k] = a;
    });
    return { options: out, bad: bad };
  }
  function readLunch(given, before) {
    var o = isObj(given) ? given : {};
    var x = {
      picks: o.picks === undefined ? before.picks : o.picks, extras: o.extras === undefined ? before.extras : o.extras,
      soup: o.soup === undefined ? before.soup : !!o.soup, rice: o.rice === undefined ? before.rice : !!o.rice
    };
    if (!Array.isArray(x.picks) || !Array.isArray(x.extras)) return { bad: 'Please choose your lunch dishes again.' };
    var odd = x.picks.concat(x.extras).filter(function (n) { return LUNCHES.indexOf(n) < 0; });
    if (odd.length) return { bad: 'That dish is not part of the lunch special. Please choose one from the lunch list.' };
    if (x.picks.length > l.pick) return { bad: 'The lunch special comes with ' + l.pick + ' dishes. You can add another as an extra for ' + money(l.extraCents) + '.' };
    if (!repeats && new Set(x.picks).size < x.picks.length) return { bad: 'Please choose ' + l.pick + ' different dishes.' };
    if (x.extras.length > l.maxExtras) return { bad: 'That is the most extra dishes one lunch special can have, ' + l.maxExtras + '. Add another lunch special for more.' };
    return { picks: x.picks.slice(), extras: x.extras.slice(), soup: x.soup, rice: x.rice };
  }
  /* put a new line in, or join it to the one just like it */
  function put(ln, qty, message) {
    var id = identity(ln), same = lines.filter(function (x) { return identity(x) === id; })[0];
    if (same && same.qty >= R.maxQty) return Object.assign(no('limit', LIMIT), { lineId: same.id, line: show(same) });
    var want = (same ? same.qty : 0) + qty;
    if (!same) { ln.id = 'L' + nextId++; lines.push(ln); same = ln; }
    same.qty = Math.min(want, R.maxQty);
    return done({ lineId: same.id, line: show(same) }, want > R.maxQty ? LIMIT : message);
  }
  function add(dishId, o) {
    o = isObj(o) ? o : {};
    var d = MENU.get(String(dishId));
    if (!d) return no('unknown_dish', 'We could not find that dish. Please pick it from the menu again.');
    var q = o.qty === undefined ? 1 : readQty(o.qty), c = readOptions(d, o.options), n = readNote(o.note);
    if (!q) return no('bad_amount', 'Please enter a number from 1 to ' + R.maxQty + '.');
    if (c.bad) return no('bad_option', c.bad);
    return put({ kind: 'dish', dishId: d.id, options: c.options, note: n.text }, q, n.message);
  }
  function addLunch(o) {
    o = isObj(o) ? o : {};
    var q = o.qty === undefined ? 1 : readQty(o.qty), n = readNote(o.note);
    var x = readLunch(o, { picks: [], extras: [], soup: true, rice: true });
    if (!q) return no('bad_amount', 'Please enter a number from 1 to ' + R.maxQty + '.');
    if (x.bad) return no('bad_lunch', x.bad);
    return put(Object.assign({ kind: 'lunch', note: n.text }, x), q, n.message);
  }
  function setLunch(id, o) {
    var ln = lines[find(id)];
    if (!ln || ln.kind !== 'lunch') return no('no_line', GONE);
    var x = readLunch(o, ln);
    if (x.bad) return no('bad_lunch', x.bad);
    Object.assign(ln, x);
    return done({ lineId: id, line: show(ln) });
  }
  function setOptions(id, o) {
    var ln = lines[find(id)];
    if (!ln || ln.kind !== 'dish') return no('no_line', GONE);
    var c = readOptions(MENU.get(ln.dishId), o);
    if (c.bad) return no('bad_option', c.bad);
    ln.options = c.options;
    return done({ lineId: id, line: show(ln) });
  }
  function setNote(id, text) {
    var ln = lines[find(id)];
    if (!ln) return no('no_line', GONE);
    var n = readNote(text); ln.note = n.text;
    return done({ lineId: id, line: show(ln) }, n.message);
  }
  function setQty(id, n) {
    var i = find(id), q = readQty(n);
    if (i < 0) return no('no_line', GONE);
    if (q === null) return no('bad_amount', 'Please enter a number from 0 to ' + R.maxQty + '.');
    if (q === 0) return remove(id);
    lines[i].qty = Math.min(q, R.maxQty);
    return done({ lineId: id, line: show(lines[i]) }, q > R.maxQty ? LIMIT : '');
  }
  function remove(id) {
    var i = find(id);
    if (i < 0) return no('no_line', GONE);
    var text = nameOf(lines[i]) + ' removed';
    undos.push({ text: text, items: [{ i: i, ln: lines.splice(i, 1)[0] }] });
    if (undos.length > 20) undos.shift();
    return done({ lineId: id }, text);
  }
  function takeOne(dishId) {
    for (var i = lines.length - 1; i >= 0; i--) if (lines[i].dishId === String(dishId)) return setQty(lines[i].id, lines[i].qty - 1);
    return no('no_line', GONE);
  }
  function clear() {
    if (!lines.length) return { ok: true, message: '' };
    undos.push({ text: 'Cart emptied', items: lines.map(function (ln, i) { return { i: i, ln: ln }; }) });
    lines = [];
    return done({}, 'Cart emptied');
  }
  function undo() {
    var u = undos.pop();
    if (!u) return no('nothing_to_undo', 'There is nothing to bring back.');
    u.items.forEach(function (x) {
      var id = identity(x.ln), same = lines.filter(function (y) { return identity(y) === id; })[0];
      if (same && same.qty + x.ln.qty <= R.maxQty) same.qty += x.ln.qty;
      else lines.splice(Math.min(x.i, lines.length), 0, x.ln);
    });
    return done({}, u.items.length > 1 ? 'Your cart is back' : nameOf(u.items[0].ln) + ' is back');
  }
  function count() { return lines.reduce(function (n, ln) { return n + ln.qty; }, 0); }
  function qtyOf(dishId) { return lines.reduce(function (n, ln) { return n + (ln.dishId === String(dishId) ? ln.qty : 0); }, 0); }
  function hasLunch() { return lines.some(function (ln) { return ln.kind === 'lunch'; }); }

  /* --- money --- */
  function tipCents(food) {
    if (!tip || !food) return 0;
    return has(tip, 'cents') ? tip.cents : share(food, tip.hundredths, 10000);
  }
  function percentText(h) { return String(h / 100) + '%'; }
  function taxName() { return String(R.tax.ratePer100000 / 1000) + '%'; }
  function totals() {
    var food = lines.reduce(function (s, ln) { return s + unit(ln) * ln.qty; }, 0);
    var m = R.methods[method], fee = m && food ? m.feeCents : 0, t = tipCents(food);
    var tax = share((R.tax.onFood ? food : 0) + (R.tax.onDeliveryFee ? fee : 0) + (R.tax.onTip ? t : 0), R.tax.ratePer100000, 100000);
    var short = m && food ? Math.max(0, m.minimumCents - food) : 0, on = [];
    if (R.tax.onFood) on.push('food'); if (R.tax.onDeliveryFee && fee) on.push('the delivery fee'); if (R.tax.onTip) on.push('the tip');
    var o = { foodCents: food, deliveryFeeCents: fee, taxCents: tax, tipCents: t, totalCents: food + fee + tax + t, shortCents: short };
    ['food', 'deliveryFee', 'tax', 'tip', 'total', 'short'].forEach(function (k) { o[k + 'Text'] = money(o[k + 'Cents']); });
    o.taxLabel = 'Estimated tax';
    o.taxNote = taxName() + ' New York City sales tax on ' + wordList(on) + (R.tax.onTip ? '.' : ', not on the tip.') + ' The restaurant has the final amount.';
    return o;
  }
  function setTip(v) {
    if (v === null || v === undefined) { tip = null; return done({}); }
    var n = isObj(v) ? readAmount(has(v, 'percent') ? ascii(v.percent).replace(/%$/, '') : v.amount) : null;
    if (n === null) return no('bad_tip', 'Please enter the tip as a number, like 5 or 5.50.');
    if (has(v, 'percent')) {
      if (n > 10000) return no('bad_tip', 'Please choose a tip of 100% or less, or enter an amount.');
      tip = n ? { hundredths: n } : null;
    } else {
      if (n > R.tip.maxCents) return no('bad_tip', 'That is a very big tip. Please enter ' + money(R.tip.maxCents) + ' or less.');
      tip = n ? { cents: n } : null;
    }
    return done({});
  }
  function tipChoices() {
    var food = totals().foodCents;
    return R.tip.choices.map(function (p) { var c = share(food, p * 100, 10000); return { percent: p, cents: c, text: money(c) }; });
  }
  function showTip() { return !tip ? null : has(tip, 'cents') ? { amount: money(tip.cents).replace(/[$,]/g, '') } : { percent: tip.hundredths / 100 }; }

  /* --- time --- */
  function prep() { return R.methods[method || 'pickup'].minutes; }
  function openHours(date) {
    if (R.closedDates.indexOf(date) >= 0) return null;
    var h = R.hours[weekday(date)];
    return h ? { from: minutesOf(h[0]), to: minutesOf(h[1]) } : null;
  }
  function dayLabel(date) {
    var today = zone.parts(now()).date;
    return date === today ? 'Today' : date === addDays(today, 1) ? 'Tomorrow'
      : DAYS[weekday(date)].slice(0, 3) + ', ' + MONTHS[+date.slice(5, 7) - 1] + ' ' + (+date.slice(8));
  }
  function moment(ms) { var p = zone.parts(ms), d = dayLabel(p.date); return (/^To/.test(d) ? d.toLowerCase() : d) + ' at ' + clockLabel(p.min); }
  function openNow() { var p = zone.parts(now()), h = openHours(p.date); return !!h && p.min >= h.from && p.min < h.to; }
  function lunchNow() { var p = zone.parts(now()); return openNow() && p.min >= minutesOf(l.from) && p.min < minutesOf(l.to); }
  /* the later times of one day */
  function slotsOn(date, grace) {
    var h = openHours(date), out = [];
    if (!h) return out;
    var step = R.slotMinutes * MIN;
    var first = Math.max(zone.at(date, h.from + prep()), now() + prep() * MIN - (grace || 0) * MIN);
    var last = zone.at(date, h.to - R.lastOrderBeforeClose);
    if (hasLunch()) { first = Math.max(first, zone.at(date, minutesOf(l.from))); last = Math.min(last, zone.at(date, minutesOf(l.to))); }
    for (var t = Math.ceil(first / step) * step; t <= last; t += step) out.push(t);
    return out;
  }
  function allDays() {
    var today = zone.parts(now()).date, out = [];
    for (var i = 0; i < R.daysAhead; i++) {
      var date = addDays(today, i), s = slotsOn(date);
      if (s.length) out.push({ date: date, slots: s });
    }
    return out;
  }
  function nextText() { var d = allDays()[0]; return d ? moment(d.slots[0]) : ''; }
  function pickLater() {
    var n = nextText();
    return n ? 'Pick another time. The next one is ' + n + '.' : 'Please call ' + R.restaurant.phone + '.';
  }
  function status() {
    var p = zone.parts(now()), h = openHours(p.date), text = '';
    if (openNow()) text = 'Open until ' + clockLabel(h.to);
    else if (h && p.min < h.from) text = 'Closed now. Opens today at ' + clockLabel(h.from);
    else for (var i = 1; i < 60 && !text; i++) {
      var date = addDays(p.date, i), x = openHours(date);
      if (x) text = 'Closed now. Opens ' + (i === 1 ? 'tomorrow' : i < 7 ? 'on ' + DAYS[weekday(date)] : 'on ' + dayLabel(date)) + ' at ' + clockLabel(x.from);
    }
    return { open: openNow(), message: text || 'Closed now', lunchServed: lunchNow() };
  }
  function lunchFix() {
    var n = nextText();
    return (n ? 'Pick a lunch time. The next one is ' + n + '. Or take' : 'Take') + ' the lunch special out of your cart.';
  }
  /* what is wrong with a time, or null */
  function timeProblem(t) {
    function p(code, message, fix) { return { code: code, message: message, fix: fix, step: 'time', field: 'time' }; }
    var lunchText = 'The lunch special is served ' + lunchHours + ', every day.';
    var n = now(), d = zone.parts(n), h = openHours(d.date);
    if (t === 'asap') {
      if (!openNow()) return p('closed', 'The restaurant is closed right now.', pickLater());
      if (n + prep() * MIN > zone.at(d.date, h.to - R.lastOrderBeforeClose)) return p('closed', 'The restaurant closes at ' + clockLabel(h.to) + ', too soon to get this ready.', pickLater());
      if (hasLunch() && !lunchNow()) return p('lunch_hours', lunchText, lunchFix());
      return null;
    }
    var w = zone.parts(t), wh = openHours(w.date);
    if (slotsOn(w.date, R.slotGraceMinutes).indexOf(t) >= 0 && w.date < addDays(d.date, R.daysAhead)) return null;
    if (t < n) return p('time_passed', 'The time you picked, ' + moment(t) + ', has passed.', pickLater());
    if (w.date >= addDays(d.date, R.daysAhead)) return p('time_unavailable', 'You can order up to ' + (R.daysAhead - 1) + ' days ahead.', pickLater());
    if (!wh || w.min < wh.from || w.min > wh.to - R.lastOrderBeforeClose) return p('closed', 'The restaurant cannot have an order ready ' + moment(t) + '.', pickLater());
    if (t < n + (prep() - R.slotGraceMinutes) * MIN || w.min < wh.from + prep()) return p('time_too_soon', capital(moment(t)) + ' is too soon. ' + (method === 'delivery' ? 'Delivery' : 'Pickup') + ' takes about ' + prep() + ' minutes.', pickLater());
    if (hasLunch()) return p('lunch_hours', lunchText, lunchFix());
    return p('time_unavailable', 'That time is not one we offer.', pickLater());
  }
  function capital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function times() {
    var bad = timeProblem('asap'), ready = now() + prep() * MIN, away = zone.offset(now()) !== -new Date(now()).getTimezoneOffset() * MIN;
    return {
      asap: {
        available: !bad, minutes: prep(), readyAt: bad ? null : new Date(ready).toISOString(),
        label: bad ? '' : 'About ' + prep() + ' minutes, around ' + clockLabel(zone.parts(Math.ceil(ready / (5 * MIN)) * 5 * MIN).min),
        message: bad ? bad.message : ''
      },
      days: allDays().map(function (d) {
        return { date: d.date, label: dayLabel(d.date), slots: d.slots.map(function (t) { return { at: new Date(t).toISOString(), label: clockLabel(zone.parts(t).min) }; }) };
      }),
      zoneNote: away ? 'All times are New York time.' : '',
      lunchNote: hasLunch() ? 'Your cart has a lunch special, so these are lunch times, ' + lunchHours + '.' : ''
    };
  }
  function setTime(v) {
    var t = v === 'asap' ? v : typeof v === 'string' ? Date.parse(v) : NaN;
    if (t !== 'asap' && !isFinite(t)) return no('bad_time', 'Please pick a time from the list.');
    var bad = timeProblem(t);
    if (bad) return { ok: false, code: bad.code, message: bad.message, fix: bad.fix };
    time = t; return done({});
  }
  function timeLabel() {
    if (time !== 'asap') { var p = zone.parts(time); return dayLabel(p.date) + ', ' + clockLabel(p.min); }
    return 'As soon as possible, about ' + prep() + ' minutes';
  }

  /* --- who and where --- */
  function wrong(step, field, code, message, fix) { return { code: code, message: message, fix: fix, step: step, field: field }; }
  function checkDetails(d) {
    d = isObj(d) ? d : {};
    var bad = [], value = { name: cut(scrub(plain(d.name)).text, 60), phone: '', email: '' }, suggestion = '';
    if (!/\p{L}/u.test(value.name)) bad.push(wrong('details', 'name', 'name_missing', 'What name should we put on the order?', 'A first name is enough.'));

    var raw = ascii(d.phone), ext = /[\s,;]*(?:ext(?:ension)?|x|#)[\s.:]*(\d{1,6})$/i.exec(raw);
    var main = ext ? raw.slice(0, ext.index) : raw, digits = main.replace(/\D/g, '');
    var abroad = /^\W*\+/.test(main) && digits[0] !== '1' ? digits : /^011[2-9]/.test(digits) ? digits.slice(3) : '';
    if (digits.length === 11 && digits[0] === '1') digits = digits.slice(1);
    if (!digits) bad.push(wrong('details', 'phone', 'phone_missing', 'The restaurant needs a phone number in case of a question.', 'Add one with its area code, like 212 555 0142.'));
    else if (abroad) {
      if (abroad.length >= 8 && abroad.length <= 15) value.phone = '+' + abroad;
      else bad.push(wrong('details', 'phone', 'phone_wrong', 'That phone number does not look complete.', 'Check it, with the country code after the +.'));
    }
    else if (digits.length !== 10) bad.push(wrong('details', 'phone', 'phone_wrong', 'That phone number has ' + digits.length + (digits.length === 1 ? ' digit' : ' digits') + ' and needs 10.', digits.length < 10 ? 'Check it, and include the area code.' : 'Check for an extra digit. For a number outside the US, start with +.'));
    else if (!/^[2-9]\d\d[2-9]/.test(digits)) bad.push(wrong('details', 'phone', 'phone_wrong', 'That does not look like a US phone number.', 'Check the area code. For a number outside the US, start with +.'));
    else value.phone = '(' + digits.slice(0, 3) + ') ' + digits.slice(3, 6) + '-' + digits.slice(6);
    if (value.phone && ext) value.phone += ' ext. ' + ext[1];

    var mail = ascii(d.email).replace(/^mailto:/i, '').replace(/\s*@\s*/, '@').replace(/[.,;]+$/, '');
    if (mail) {
      var at = mail.lastIndexOf('@'), host = mail.slice(at + 1).toLowerCase();
      if (mail.length > 254 || /\.\./.test(mail) || !/^[^\s@,;<>()]+@[^\s@,;<>()]+$/.test(mail) || !/^([\p{L}\d]([\p{L}\d-]*[\p{L}\d])?\.)+\p{L}{2,}$/u.test(host)) {
        bad.push(wrong('details', 'email', 'email_wrong', 'That email does not look complete.', 'It should look like name@example.com. You can also leave it empty.'));
      } else {
        value.email = mail.slice(0, at) + '@' + host;
        var fixed = host.replace(/^(gmial|gmal|gamil|gnail|gmaill|gmai|gmali)\./, 'gmail.').replace(/^(hotmial|hotmal|hotmil)\./, 'hotmail.').replace(/^(yaho|yahooo|yhaoo)\./, 'yahoo.').replace(/^(outlok|outloo)\./, 'outlook.').replace(/^(icoud|iclod)\./, 'icloud.');
        fixed = fixed.replace(/^(gmail|hotmail|yahoo|outlook|icloud)\.(con|cmo|vom|cm|comm|co)$/, '$1.com');
        if (fixed !== host) suggestion = 'Did you mean ' + mail.slice(0, at) + '@' + fixed + '?';
      }
    }
    return { ok: !bad.length, value: value, errors: bad, suggestion: suggestion };
  }

  var MANHATTAN = /^(new york( city)?|nyc?|n\.y\.(c\.)?|manhattan|chinatown)(,? (ny|n\.y\.|new york))?$/i;
  function checkAddress(a) {
    a = isObj(a) ? a : {};
    function field(k, max) { return cut(scrub(ascii(a[k])).text, max); }
    var bad = [], call = 'Choose pickup instead, or call ' + R.restaurant.phone + '.';
    var street = field('street', 120).replace(/[\s,]+$/, ''), city = field('city', 60).replace(/[\s,]+$/, ''), state = field('state', 30), zipIn = ascii(a.zip);
    /* a whole address typed into the street box */
    var tail = /^(.*\p{L}.*?)[\s,]+(\d{5})(?:-\d{4})?$/u.exec(street);
    if (tail && (!zipIn || zipIn.slice(0, 5) === tail[2])) {
      zipIn = zipIn || tail[2];
      street = tail[1].replace(/[\s,]+(ny|n\.y\.|new york)$/i, '').replace(/[\s,]+(new york( city)?|nyc|manhattan|brooklyn)$/i, '').replace(/[\s,]+$/, '');
    }
    street = street.replace(/,\s*(new york( city)?|nyc|manhattan|brooklyn)(,?\s*(ny|n\.y\.|new york))?$/i, '').replace(/[\s,]+$/, '');
    var zm = /^(\d{5})(?:[ -]?\d{4})?$/.exec(zipIn), zip = zm ? zm[1] : '', n = +zip;
    var brooklyn = zip === '11201';
    var value = { street: street, apt: field('apt', 40), city: !city || MANHATTAN.test(city) ? (brooklyn ? 'Brooklyn' : 'New York') : city, state: 'NY', zip: zip, instructions: field('instructions', R.maxNote) };
    function e(f, code, m, fix) { bad.push(wrong('address', f, code, m, fix)); }

    if (!street) e('street', 'street_missing', 'Where should the driver go?', 'Add the house number and street, like 100 Mott Street.');
    else if (/\bp\.?\s?o\.?\s?box\b/i.test(street)) e('street', 'street_po_box', 'The driver cannot deliver to a PO box.', 'Add a house number and street.');
    else if (!/^#?\d+(?!\d|(st|nd|rd|th)\b)[a-z]?([-/ ]\d+[a-z]?)*[\s,]+.*\p{L}{2,}/iu.test(street) && !/^\d+(?!\d|(st|nd|rd|th)\b)\S* \d+(st|nd|rd|th)\b/i.test(street) && !/^(one|two|three|four|five|six|seven|eight|nine|ten)\s+\p{L}{2,}/iu.test(street))
      e('street', 'street_incomplete', 'That address needs a house number and a street name.', 'Write it like 100 Mott Street.');

    var area = null;
    if (!zipIn) e('zip', 'zip_missing', 'Add the ZIP code.', 'It has 5 digits, like 10013.');
    else if (!zip) e('zip', 'zip_wrong', 'That ZIP code does not look right.', 'It should have 5 digits, like 10013.');
    else if (!((n >= 10001 && n <= 14999) || zip === '00501' || zip === '00544' || zip === '06390')) { area = 'far'; e('zip', 'not_new_york', 'That ZIP code is not in New York.', 'Check the ZIP code. ' + call); }
    else if (R.deliveryArea.maybeZips.indexOf(zip) < 0 && !/^102/.test(zip) && /^(10[0-4]|11[0-6])/.test(zip)) area = 'ask';
    else if (R.deliveryArea.maybeZips.indexOf(zip) < 0 && !/^102/.test(zip)) { area = 'far'; e('zip', 'too_far', zip + ' is too far from the restaurant for delivery.', call); }
    else area = 'to_confirm';

    if (state && !/^(ny|n\.y\.|new york)$/i.test(state)) e('state', 'not_new_york', 'The restaurant only delivers in New York.', call);
    else if (area === 'to_confirm' && city && !MANHATTAN.test(city) && !(brooklyn && /^(brooklyn|bklyn)(,? (ny|n\.y\.))?$/i.test(city)))
      e('city', 'city_mismatch', zip + ' is in ' + (brooklyn ? 'Brooklyn' : 'Manhattan') + ', but the city says ' + city + '.', 'Check the city and the ZIP code.');
    else if (brooklyn) value.city = 'Brooklyn';
    return {
      ok: !bad.length, value: value, errors: bad, area: area,
      areaMessage: area === 'to_confirm' ? 'The restaurant only delivers nearby. Your address is to be confirmed by the restaurant.' : area === 'ask' ? zip + ' may be too far for delivery. The restaurant will confirm it, or call (212) 625-2359 to ask first.' : area === 'far' ? 'This is outside the delivery area.' : ''
    };
  }
  function keep(o, names) { var r = {}; names.forEach(function (k) { if (isObj(o) && (typeof o[k] === 'string' || typeof o[k] === 'number')) r[k] = cut(scrub(plain(o[k])).text, 200); }); return r; }
  function setDetails(d) { details = keep(d, ['name', 'phone', 'email']); changed(); return checkDetails(details); }
  function setAddress(a) { address = keep(a, ['street', 'apt', 'city', 'state', 'zip', 'instructions']); changed(); return checkAddress(address); }

  /* --- how they get it and pay --- */
  function setMethod(m) {
    if (m !== 'pickup' && m !== 'delivery') return no('bad_method', 'Please choose pickup or delivery.');
    method = m; return done({});
  }
  function methods() {
    return ['pickup', 'delivery'].map(function (k) {
      var m = R.methods[k];
      return {
        id: k, name: m.name, minutes: m.minutes, feeCents: m.feeCents, minimumCents: m.minimumCents,
        note: 'About ' + m.minutes + ' minutes. ' + (m.feeCents ? money(m.feeCents) + ' fee, ' : 'No fee, ') + (m.minimumCents ? money(m.minimumCents) + ' minimum' : 'no minimum') + (k === 'delivery' ? '. Nearby addresses, confirmed by the restaurant.' : '.')
      };
    });
  }
  function payments() {
    var m = R.methods[method || 'pickup'], out = [{ id: 'in_person', name: m.payName, note: m.payNote, connected: true }];
    if (m.payOnline) out.push({ id: 'online', name: 'Pay online', note: 'Not connected yet. The payment company\'s secure form will go here.', connected: false });
    return out;
  }
  /* "online" is remembered but does not count while the method does not allow it */
  function payingWith() { var a = payments(); return a.filter(function (p) { return p.id === payment; })[0] || a[0]; }
  function setPayment(p) {
    if (p !== 'in_person' && p !== 'online') return no('bad_payment', 'Please choose how you want to pay.');
    if (!payments().some(function (x) { return x.id === p; })) return no('bad_payment', 'The driver takes cash only.');
    payment = p; return done({});
  }

  /* --- is it ready? --- */
  function problems(step) {
    var out = [], t = totals();
    if (!lines.length) out.push({ code: 'empty', message: 'Your cart is empty.', fix: 'Add a dish you like from the menu.', step: 'cart' });
    lines.forEach(function (ln) {
      missing(ln).forEach(function (m) {
        var left = l.pick - (ln.picks || []).length, g = ln.kind === 'dish' && MENU.get(ln.dishId).groups.filter(function (x) { return x.name === m; })[0];
        var a = g ? g.choices.map(function (c) { return c.name; }).join(', ').replace(/, ([^,]*)$/, ' or $1') : '';
        out.push(ln.kind === 'lunch'
          ? { code: 'missing_choice', message: 'Your lunch special needs ' + left + ' more ' + (left === 1 ? 'dish' : 'dishes') + '.', fix: 'Choose ' + l.pick + ' dishes in all.', step: 'cart', field: 'picks', lineId: ln.id }
          : { code: 'missing_choice', message: nameOf(ln) + ' still needs a choice.', fix: 'Choose ' + a + '.', step: 'cart', field: m, lineId: ln.id });
      });
    });
    if (t.shortCents) out.push({ code: 'under_minimum', message: 'Delivery starts at ' + money(R.methods[method].minimumCents) + ' of food. You are ' + t.shortText + ' away.', fix: 'Add something small, or switch to pickup, which has no minimum.', step: 'cart' });
    if (!method) out.push({ code: 'no_method', message: 'How would you like to get your food?', fix: 'Choose pickup or delivery.', step: 'method', field: 'method' });
    var tp = timeProblem(time); if (tp) out.push(tp);
    out = out.concat(checkDetails(details).errors);
    if (method === 'delivery') out = out.concat(checkAddress(address).errors);
    if (R.live && !payingWith().connected) out.push({ code: 'payment_not_ready', message: 'Paying online is not ready yet.', fix: 'Choose "' + payments()[0].name + '" instead.', step: 'payment', field: 'payment' });
    return step ? out.filter(function (p) { return p.step === step; }) : out;
  }

  /* --- the last look --- */
  function summary() {
    var t = totals(), m = R.methods[method], d = checkDetails(details), a = method === 'delivery' ? checkAddress(address) : null;
    var pay = payingWith();
    var s = {
      demo: !R.live, lines: lines.map(show), totals: t, tip: showTip(),
      method: m ? { id: method, name: m.name } : null,
      time: { asap: time === 'asap', at: time === 'asap' ? null : new Date(time).toISOString(), label: timeLabel() },
      details: d.value, address: a ? a.value : null, areaMessage: a ? a.areaMessage : '', payment: { id: pay.id, name: pay.name }
    };
    var w = [];
    if (!R.live) w.push('SAMPLE: no order is sent and nothing is charged.', '');
    w.push(R.restaurant.name, (m ? m.name + ': ' : '') + s.time.label.replace(/^(As|To)/, function (x) { return m ? x.toLowerCase() : x; }), '');
    s.lines.forEach(function (x) {
      w.push(x.qty + ' x ' + x.name + '  ' + x.lineText);
      x.details.forEach(function (y) { w.push('    ' + y); });
      if (x.note) w.push('    Note: ' + x.note);
    });
    w.push('', 'Food  ' + t.foodText);
    if (t.deliveryFeeCents) w.push('Delivery fee  ' + t.deliveryFeeText);
    w.push(t.taxLabel + ' (' + taxName() + ')  ' + t.taxText);
    if (t.tipCents) w.push('Tip' + (tip.hundredths ? ' (' + percentText(tip.hundredths) + ')' : '') + '  ' + t.tipText);
    w.push('Total  ' + t.totalText, '');
    var who = [d.value.name, d.value.phone, d.value.email].filter(Boolean).join(', ');
    if (who) w.push(who);
    if (a) {
      var v = a.value; w.push([v.street, v.apt, v.city, (v.state + ' ' + v.zip).trim()].filter(Boolean).join(', '));
      if (v.instructions) w.push('For the driver: ' + v.instructions);
      if (a.areaMessage) w.push(a.areaMessage);
    } else if (method === 'pickup') w.push('Pick up at ' + R.restaurant.address);
    w.push(pay.name);
    s.text = w.join('\n');
    return s;
  }

  /* --- place it --- */
  function place() {
    if (busy) return busy;
    var bad = problems();
    if (bad.length) return Promise.resolve({ ok: false, problems: bad });
    var s = summary();
    if (!R.live) return Promise.resolve({
      ok: true, demo: true, sent: false, charged: false, title: 'This was a sample order',
      message: 'No order was sent and nothing was charged. To really order, call ' + R.restaurant.phone + '.', summary: s
    });
    function fail(code, message, fix) { return { ok: false, problems: [{ code: code, message: message, fix: fix, step: 'payment' }] }; }
    var call = 'Please call ' + R.restaurant.phone;
    var unsure = fail('not_confirmed', 'We could not tell if the restaurant got your order.', call + ' before you try again, so it is not made twice.');
    var same = JSON.stringify([lines, method, tip, time, payment, details, address]);
    if (refFor !== same) ref = null;
    refFor = same;
    ref = ref || 'web-' + now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    var answer, timer;
    try { answer = send(Object.assign({ ref: ref }, copy(s))); } catch (e) { return Promise.resolve(unsure); }
    if (!answer || typeof answer.then !== 'function') return Promise.resolve(fail('not_connected', 'Online ordering is not connected yet. No order was sent.', call + ' to order.'));
    busy = Promise.race([answer, new Promise(function (r, x) { timer = setTimeout(function () { x(new Error('no answer')); }, opt.waitMs || 30000); })])
      .then(function (r) {
        if (r && r.accepted === false) return fail('not_accepted', 'The restaurant could not take this order.', call + ' and they will help you.');
        if (!r || r.accepted !== true || !plain(r.number)) return unsure;
        lines = []; undos = []; ref = refFor = null; changed();
        return { ok: true, demo: false, sent: true, charged: r.charged === true, number: plain(r.number), title: 'Thank you, ' + s.details.name, message: 'The restaurant has your order. Your number is ' + plain(r.number) + '.', summary: s };
      }, function () { return unsure; })
      .then(function (r) { clearTimeout(timer); busy = null; return r; });
    return busy;
  }

  /* --- kept in the browser: the cart, never the person --- */
  var store = opt.storage;
  if (store === undefined) { try { store = root.localStorage || null; } catch (e) { store = null; } }
  function save() {
    if (!store || !MENU.size) return;
    try {
      store.setItem(KEY, JSON.stringify({
        v: VERSION, method: method, tip: tip, time: time,
        lines: lines.map(function (ln) { return Object.assign({ name: nameOf(ln), unit: unit(ln) }, ln); })
      }));
    } catch (e) { /* storage full or blocked: the cart still works, it just will not survive a refresh */ }
  }
  function restore() {
    var text = null, data;
    reset();
    if (!store || !MENU.size) return;
    try { text = store.getItem(KEY); } catch (e) { return; }
    if (!text) return;
    try { data = JSON.parse(text); } catch (e) { data = null; }
    if (isObj(data) && data.v !== VERSION && data.v !== undefined) { notes.push({ code: 'cart_old', message: 'Your saved cart was from an older version of this page, so it starts empty.' }); return; }
    if (!isObj(data) || data.v !== VERSION || !Array.isArray(data.lines)) { notes.push({ code: 'cart_unreadable', message: 'We could not read your saved cart, so it starts empty. Sorry about that.' }); return; }
    if (has(R.methods, data.method)) method = data.method;
    if (isObj(data.tip)) {
      var c = data.tip.cents, h = data.tip.hundredths;
      if (Number.isInteger(c) && c > 0 && c <= R.tip.maxCents) tip = { cents: c };
      else if (Number.isInteger(h) && h > 0 && h <= 10000) tip = { hundredths: h };
    }
    var lost = 0;
    data.lines.slice(0, 500).forEach(function (x) {
      var q = isObj(x) ? readQty(x.qty) : null, ln = null, name = isObj(x) ? cut(plain(x.name), 80) : '';
      if (!q) { lost++; return; }
      if (x.kind === 'dish') {
        var d = MENU.get(String(x.dishId));
        if (!d) { notes.push({ code: 'dish_gone', message: (name || 'A dish') + ' is no longer on the menu, so we took it out of your cart.' }); return; }
        var given = {}, drop = false;
        Object.keys(isObj(x.options) ? x.options : {}).forEach(function (k) {
          var one = {}; one[k] = x.options[k];
          if (readOptions(d, one).bad) drop = true; else given[k] = x.options[k];
        });
        if (drop) notes.push({ code: 'choice_gone', message: 'A choice you made for ' + d.name + ' is no longer offered. Please check it.' });
        ln = { kind: 'dish', dishId: d.id, options: readOptions(d, given).options };
      } else if (x.kind === 'lunch' && LUNCHES.length) {
        var known = function (n) { return LUNCHES.indexOf(n) >= 0; }, p = Array.isArray(x.picks) ? x.picks : [], ex = Array.isArray(x.extras) ? x.extras : [];
        ln = { kind: 'lunch', picks: p.filter(known).slice(0, l.pick), extras: ex.filter(known).slice(0, l.maxExtras), soup: x.soup !== false, rice: x.rice !== false };
        if (ln.picks.length < p.length || ln.extras.length < ex.length) notes.push({ code: 'choice_gone', message: 'A dish in your lunch special is no longer offered. Please check it.' });
      }
      if (!ln) { lost++; return; }
      ln.note = readNote(x.note).text; ln.qty = Math.min(q, R.maxQty); ln.id = 'L' + nextId++;
      lines.push(ln);
      var u = unit(ln);
      if (Number.isInteger(x.unit) && x.unit >= 0 && x.unit !== u && !drop) notes.push({ code: 'price_changed', message: nameOf(ln) + ' is now ' + money(u) + '. It was ' + money(x.unit) + ' when you added it.' });
    });
    if (lost) notes.push({ code: 'line_lost', message: 'Part of your saved cart could not be read. Please check that everything is there.' });
    if (Number.isFinite(data.time)) {
      var bad = timeProblem(data.time);
      if (!bad || /lunch_hours|time_too_soon/.test(bad.code)) time = data.time;
      else if (lines.length) notes.push({ code: 'time_passed', message: 'The time you picked is no longer possible, so we set it back to as soon as possible.' });
    }
  }
  restore();

  function startOver() { reset(); resetPerson(); return done({}); }
  function useClock(v) {
    if (v === null || v === undefined) fixed = null;
    else {
      var m = typeof v === 'string' && /^(\d{4}-\d\d-\d\d)[T ](\d\d):(\d\d)$/.exec(v);
      var t = m ? zone.at(m[1], m[2] * 60 + +m[3]) : new Date(v).getTime();
      if (!isFinite(t)) return no('bad_time', 'Use a time like 2026-12-23T23:30.');
      fixed = t;
    }
    return done({});
  }

  return {
    RULES: R, money: money, create: create,
    dish: function (id) {
      var d = MENU.get(String(id));
      return d ? { id: d.id, name: d.name, cents: d.cents, text: money(d.cents), needsChoice: d.groups.some(function (g) { return g.required; }), groups: copy(d.groups) } : null;
    },
    lunch: function () {
      return { name: l.name, cents: l.cents, text: money(l.cents), pick: l.pick, extraCents: l.extraCents, extraText: money(l.extraCents), maxExtras: l.maxExtras, repeatsAllowed: repeats, dishes: LUNCHES.slice(), hoursText: lunchHours, note: 'Any ' + l.pick + ' dishes, with free soup and rice. Each extra dish is ' + money(l.extraCents) + '.', servedNow: lunchNow() };
    },
    add: add, takeOne: takeOne, setQty: setQty, setNote: setNote, setOptions: setOptions, addLunch: addLunch, setLunch: setLunch,
    remove: remove, clear: clear, undo: undo, canUndo: function () { return undos.length ? undos[undos.length - 1].text : ''; },
    lines: function () { return lines.map(show); }, count: count, qtyOf: qtyOf,
    setMethod: setMethod, methods: methods, setTip: setTip, tipChoices: tipChoices,
    times: times, setTime: setTime, status: status,
    setDetails: setDetails, checkDetails: checkDetails, setAddress: setAddress, checkAddress: checkAddress,
    setPayment: setPayment, payments: payments,
    state: function () { return { method: method, time: time === 'asap' ? time : new Date(time).toISOString(), timeLabel: timeLabel(), tip: showTip(), payment: payingWith().id, details: copy(details), address: copy(address), live: R.live }; },
    totals: totals, problems: problems, summary: summary, place: place, startOver: startOver,
    onChange: function (fn) { listeners.push(fn); return function () { listeners = listeners.filter(function (x) { return x !== fn; }); }; },
    notices: function () { return copy(notes); }, clearNotices: function () { notes = []; save(); },
    useClock: useClock,
    _reload: function () { restore(); listeners.slice().forEach(function (fn) { fn(); }); }
  };
}

var Order = create();
root.Order = Order;
/* the same cart in two tabs stays the same cart */
if (typeof root.addEventListener === 'function') root.addEventListener('storage', function (e) { if (e.key === KEY || e.key === null) Order._reload(); });
if (typeof module === 'object' && module.exports) module.exports = Order;
})(typeof window !== 'undefined' ? window : globalThis);
