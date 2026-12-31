// Shared by both pages: the clock in New York time, and the header that goes flat once the page is scrolled.
(function () {
  // Opening hours by weekday, 0 = Sunday. Closing is counted from the start of that day, so 25 is 1 AM the next morning.
  var HOURS = [null, [17, 25], [17, 25], [17, 25], [17, 26], [17, 26], [17, 26]];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  function hour(h) { h = h % 24; return (h % 12 || 12) + (h < 12 ? ' AM' : ' PM'); }

  function status(date) {
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(date || new Date()).forEach(function (x) { p[x.type] = x.value; });
    var day = DAYS.indexOf(p.weekday), now = +p.hour + p.minute / 60, before = (day + 6) % 7;
    // After midnight still belongs to the night before.
    if (HOURS[before] && now + 24 < HOURS[before][1]) return { open: true, day: before, text: 'Open until ' + hour(HOURS[before][1]) };
    if (HOURS[day] && now >= HOURS[day][0]) return { open: true, day: day, text: 'Open until ' + hour(HOURS[day][1]) };
    if (HOURS[day]) return { open: false, day: day, text: 'Opens at ' + hour(HOURS[day][0]) };
    var next = (day + 1) % 7;
    return { open: false, day: day, text: 'Closed today', more: 'Opens ' + DAYS[next] + ' at ' + hour(HOURS[next][0]) };
  }

  function show() {
    var s = status();
    document.querySelectorAll('[data-status]').forEach(function (e) { e.textContent = s.text; });
    document.querySelectorAll('[data-status-long]').forEach(function (e) { e.textContent = (s.open ? 'Open now, until ' + s.text.slice(11) : s.text + (s.more ? '. ' + s.more : '')) + '.'; });
    document.querySelectorAll('[data-day]').forEach(function (e) { e.toggleAttribute('data-tonight', e.dataset.day.split(' ').indexOf(String(s.day)) > -1); });
  }

  window.UC = { status: status };
  show();
  setInterval(show, 30000);
  document.addEventListener('visibilitychange', show);

  var root = document.documentElement;
  function flat() { root.classList.toggle('down', scrollY > 24); }
  addEventListener('scroll', flat, { passive: true });
  flat();

  // On a phone lying on its side, Safari widens the page just after it opens and sends no resize event. So watch the page itself:
  // tell the other scripts, and hold the section a link asked for until the visitor touches anything.
  var goal = document.getElementById(location.hash.slice(1)), nav = performance.getEntriesByType('navigation')[0];
  if (nav && nav.type !== 'navigate') goal = null;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { addEventListener(n, function () { goal = null; }, { passive: true, once: true }); });
  var width = root.clientWidth;
  if (window.ResizeObserver) new ResizeObserver(function () {
    if (root.clientWidth !== width) { width = root.clientWidth; dispatchEvent(new Event('resize')); }
    if (goal) goal.scrollIntoView();
  }).observe(root);
})();
