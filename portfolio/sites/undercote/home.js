// 1. The curtain: parts by itself to a gap once per visit, then follows the scroll. 2. The line down the stairs. 3. The leaves.
(function () {
  var root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  var stage = document.querySelector('.stage'), canvas = stage.querySelector('canvas'), pen = canvas.getContext('2d');
  var SETS = { l: { n: 40, rest: 14, gap: .64, img: [] }, p: { n: 30, rest: 16, gap: .5, img: [] } };
  var word = document.querySelector('.s2'), set, frame = -1, auto = null, raf = 0;

  function seen() { try { return sessionStorage.getItem('uc-seen'); } catch (e) { return null; } }
  function pick() { return innerWidth / innerHeight <= .8 ? 'p' : 'l'; }

  function load(k) {
    var s = SETS[k];
    if (s.asked) return;
    s.asked = true;
    function get(i, urgent) {
      var im = new Image();
      if (!urgent) im.fetchPriority = 'low';
      im.onload = function () { s.img[i] = im; if (s === set) { frame = -1; ask(); } };
      im.src = 'img/curtain/' + k + '-' + ('00' + i).slice(-3) + '.webp';
      return im;
    }
    for (var i = 0; i <= s.rest; i++) get(i, true);
    var more = function () { for (var i = s.rest + 1; i < s.n; i++) get(i); };
    if (document.readyState === 'complete') more(); else addEventListener('load', more, { once: true });
  }

  function nearest(s, i) {
    for (var d = 0; d < s.n; d++) { if (s.img[i - d]) return s.img[i - d]; if (s.img[i + d]) return s.img[i + d]; }
  }

  function draw() {
    raf = 0;
    var s = set, w = canvas.width, h = canvas.height, at;
    if (auto !== null) {
      // The curtain stays closed until most of the opening is there, and never longer than 1.5 seconds.
      var ready = 0; for (var j = 0; j <= s.rest; j++) if (s.img[j]) ready++;
      var now = performance.now();
      if (!auto.from) { if (ready > s.rest * .8 || now - auto.born > 1500) auto.from = now; else return ask(); }
      var t = auto.from ? Math.min(1, (now - auto.from) / 1150) : 0;
      at = s.rest * (t < .5 ? 2 * t * t : 1 - Math.pow(2 - 2 * t, 2) / 2);
      if (t === 1) { auto = null; frame = -1; }
      ask();
    } else {
      at = still.matches ? s.rest : s.rest + (s.n - 1 - s.rest) * Math.min(1, Math.max(0, scrollY / (innerHeight * .5)));
    }
    at = Math.round(at);
    if (at === frame) return;
    var im = nearest(s, at);
    // While it opens, never show a wider gap than it has reached: on a slow line the resting picture can come first.
    if (auto !== null) { for (var q = at; q > 0 && !s.img[q];) q--; im = s.img[q]; }
    if (!im) return;
    frame = at; canvas.style.background = 'none';
    var k = Math.max(w / im.naturalWidth, h / im.naturalHeight), iw = im.naturalWidth * k, ih = im.naturalHeight * k;
    pen.clearRect(0, 0, w, h);
    pen.drawImage(im, (w - iw) * s.gap, 0, iw, ih);
  }
  function ask() { if (!raf) raf = requestAnimationFrame(draw); }

  function size() {
    var d = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(stage.clientWidth * d), h = Math.round(stage.clientHeight * d), k = pick();
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    set = SETS[k]; frame = -1; load(k); ask();
  }

  // If no picture of the curtain has come at all by then, the drink shows without it.
  setTimeout(function () { if (frame < 0) { auto = null; canvas.style.background = 'none'; } }, 3000);

  function skip() { if (auto) { auto = null; frame = -1; ask(); } }
  if (!still.matches && !seen() && !location.hash && scrollY < 10) auto = { born: performance.now(), from: 0 };
  try { sessionStorage.setItem('uc-seen', '1'); } catch (e) {}
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { addEventListener(n, skip, { passive: true, once: true }); });
  function scrolled() { if (scrollY > 10) skip(); root.classList.toggle('past', word.getBoundingClientRect().top < 60); ask(); }
  addEventListener('scroll', scrolled, { passive: true });
  addEventListener('resize', size);
  size(); scrolled();

  // Questions: on a laptop one answer is always open beside the list. On a phone each opens and closes by itself.
  var asks = [].slice.call(document.querySelectorAll('.faq details')), wide = matchMedia('(min-width: 760px)');
  function only(d) { if (wide.matches) asks.forEach(function (x) { if (x !== d) x.open = false; }); }
  asks.forEach(function (d) {
    d.querySelector('summary').addEventListener('click', function (e) {
      if (!wide.matches) return;
      e.preventDefault(); d.open = true; only(d);
    });
    d.addEventListener('toggle', function () { if (d.open) only(d); });   // find-in-page opens one too
  });
  function beside() { if (wide.matches) { var d = asks.filter(function (x) { return x.open; })[0] || asks[0]; d.open = true; only(d); } }
  wide.addEventListener('change', beside);
  beside();

  document.addEventListener('DOMContentLoaded', function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    // The line goes down one step after another as the stairs come up the screen.
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.names', start: 'top 72%', end: 'top 4%', scrub: true } });
    gsap.utils.toArray('.names li').forEach(function (li) {
      tl.fromTo(li, { '--dx': 0 }, { '--dx': 1, duration: 1 }).fromTo(li.querySelector('i'), { '--dy': 0 }, { '--dy': 1, duration: .7 });
    });
    // You come closer, so the leaves in front move out of the way. They grow from the edge of the window, so their cut side never shows.
    var part = { trigger: '.part', start: 'top 80%', end: 'top -4%', scrub: true };
    gsap.fromTo('.leaf.r', { scale: innerWidth < 760 ? 2 : 1.4 }, { scale: 1, transformOrigin: innerWidth < 760 ? '134% 40%' : '100% 40%', ease: 'none', scrollTrigger: part });
    gsap.fromTo('.leaf.l', { scale: innerWidth < 760 ? 1.9 : 1.4 }, { scale: 1, transformOrigin: '0% 0%', ease: 'none', scrollTrigger: part });
  });
  });
})();
