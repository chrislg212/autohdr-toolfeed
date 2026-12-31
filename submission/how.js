/* Before and after: tap to switch, drag to compare, or press the sentence. Each one plays once when it is first seen. */
(() => {
  const how = document.getElementById('panel-how'), sheet = how.querySelector('.sheet'), wide = matchMedia('(width >= 900px)');
  const arts = [...how.querySelectorAll('article')], figs = [...how.querySelectorAll('.cmp')];
  const kits = new Map(figs.map(f => {
    const home = f.closest('article'), says = [...home.querySelectorAll('button[data-x]')];
    const set = (x, held) => { f.classList.toggle('held', !!held); f.style.setProperty('--x', x); f.at = x; f.classList.toggle('rest', x <= 0 || x >= 100); says.forEach(b => b.setAttribute('aria-pressed', (b.dataset.x === '100') === x >= 50)); };
    set(0);
    says.forEach(b => b.onclick = () => { f.played = true; set(+b.dataset.x); });
    let from = null, slid = false;
    const x = e => { const r = f.getBoundingClientRect(); return Math.min(100, Math.max(0, (e.clientX - r.x) / r.width * 100)); };
    f.onpointerdown = e => { if (e.button) return; from = e.clientX; slid = false; f.played = true; f.setPointerCapture(e.pointerId); };
    f.onpointermove = e => { if (from === null) return; if (Math.abs(e.clientX - from) > 6) slid = true; if (slid) set(x(e), true); };
    f.onpointerup = () => { if (from === null) return; from = null; if (!slid) set(f.at >= 50 ? 0 : 100); else f.classList.remove('held'); };
    f.onpointercancel = () => { from = null; f.classList.remove('held'); };
    return [f, set];
  }));
  function play(f) {
    if (f.played) return; f.played = true;
    if (HUB.calm.matches) return kits.get(f)(100);
    const pics = [...f.querySelectorAll('img')], go = () => setTimeout(() => { if (f.at === 0) { f.classList.add('lit'); kits.get(f)(100); setTimeout(() => f.classList.remove('lit'), 900); } }, 650);
    Promise.race([Promise.all(pics.map(i => i.decode())).catch(() => {}), new Promise(r => setTimeout(r, 2500))]).then(go);
  }

  /* On a wide window the six pictures share one sheet beside the text. On a phone each stays under its own title. */
  const pictures = arts.map(a => a.querySelector('.cmp'));
  const place = () => pictures.forEach((f, i) => wide.matches ? sheet.append(f) : arts[i].querySelector('h3').after(f));
  let current = -1;
  function turn(i) {
    if (i === current) return; current = i;
    sheet.classList.toggle('tall', pictures[i].classList.contains('tall'));
    pictures.forEach((f, n) => { f.classList.toggle('near', Math.abs(n - i) < 2); f.offsetWidth; f.classList.toggle('on', n === i); });
  }
  const middle = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && wide.matches) { const i = arts.indexOf(e.target); turn(i); play(pictures[i]); } }), { root: how, rootMargin: '-50% 0px -50% 0px' });
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !(wide.matches && sheet.contains(e.target))) play(e.target); }), { root: how, threshold: .55 });
  /* The steps start dark and wake when they rise past the lower part of the window. Skipping ahead wakes the ones above too. */
  const steps = how.querySelector('.steps'), lis = [...steps.querySelectorAll('li')];
  const wake = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; steps.classList.remove('dark'); lis.slice(0, lis.indexOf(e.target) + 1).forEach(l => l.classList.remove('dark')); }), { root: how, rootMargin: '0px 0px -28% 0px' });
  if (!HUB.calm.matches) [steps, ...lis].forEach(n => n.classList.add('dark'));
  wide.addEventListener('change', place); place(); turn(0);
  arts.forEach(a => middle.observe(a)); figs.forEach(f => seen.observe(f)); lis.forEach(l => wake.observe(l));
})();
