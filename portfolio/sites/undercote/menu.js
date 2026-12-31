// Marks the section you are reading in the header and in the phone's bottom line. Without it both still work as links.
(function () {
  var links = [].slice.call(document.querySelectorAll('.stair a[href^="#"], .thumb a[href^="#"]'));
  var ids = links.map(function (a) { return a.hash.slice(1); }).filter(function (id, i, all) { return all.indexOf(id) === i; });
  var parts = ids.map(function (id) { return document.getElementById(id); }), now;

  function mark() {
    var line = innerHeight * .4, here = ids[0];
    parts.forEach(function (p, i) { if (p.getBoundingClientRect().top <= line) here = ids[i]; });
    if (here === now) return;
    now = here;
    links.forEach(function (a) {
      if (a.hash === '#' + here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll', mark, { passive: true });
  addEventListener('resize', mark);
  mark();
})();
