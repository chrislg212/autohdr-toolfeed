/* The front page: one screen that takes the shape of the place you point at. */
(() => {
  const $ = s => document.querySelector(s), page = $('.page'), stage = $('.stage'), pane = $('.pane'), clip = $('.clip'), glass = $('.glass'), nav = $('nav');
  const places = HUB.links.filter(a => nav.contains(a)), REST = 72;
  const stacked = () => matchMedia('(width < 700px), (max-aspect-ratio: 1/1)').matches; // phones and upright tablets
  const faces = { website: clip.querySelector('.face') };
  const inside = { mobile: '<img src="img/site-m.webp" alt="">', desktop: '<img src="img/feed-d.webp" alt=""><b></b>', phone: '<img src="img/feed-m.webp" alt=""><b></b>', resume: '<img src="img/resume.webp" alt="">', portfolio: `<img src="img/port-${HUB.small() ? 'm' : 'd'}.webp" alt="">` };
  let now = 'website', wait, tour;
  nav.classList.toggle('few', places.length < 4);
  const face = id => faces[id] ||= inside[id] && (() => { const d = document.createElement('div'); d.className = 'face'; d.innerHTML = inside[id]; clip.append(d); d.offsetWidth; return d; })();
  const room = () => stage.style.setProperty('--room', stage.offsetHeight + 'px');
  new ResizeObserver(room).observe(stage); room();
  const light = x => pane.style.setProperty('--x', x);

  function become(id) {
    if (id === now) return; now = id;
    const f = face(id); // the page lifting apart has no face of its own
    for (const k in faces) faces[k]?.classList.toggle('on', f ? faces[k] === f : k === 'website');
    stage.dataset.is = id === 'mobile' ? 'phone' : id; // the same shape
    places.forEach(a => a.classList.toggle('on', a.dataset.go === id));
    const li = places.find(a => a.dataset.go === id)?.closest('li');
    glass.style.opacity = li ? 1 : 0;
    if (li) glass.style.transform = `translateY(${li.offsetTop}px)`;
  }
  const soon = (id, ms) => { clearTimeout(wait); wait = setTimeout(become, ms, id); };
  for (const a of places) {
    const id = a.dataset.go;
    a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && soon(id, 60));
    a.addEventListener('pointerdown', () => { clearTimeout(wait); become(id); });
    a.addEventListener('focus', () => a.matches(':focus-visible') && (clearTimeout(wait), become(id)));
  }
  // Nobody pointing at a place: the screen is the website again.
  nav.addEventListener('pointerleave', e => e.pointerType === 'mouse' && soon('website', 280));
  nav.addEventListener('focusout', e => nav.contains(e.relatedTarget) || document.querySelector('dialog[open]') || soon('website', 280));

  // The light follows the mouse across the photo, as it does on the website.
  stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || now !== 'website') return; const r = pane.getBoundingClientRect(); light(Math.min(92, Math.max(44, (e.clientX - r.x) / r.width * 100))); });
  stage.addEventListener('pointerleave', () => light(REST));

  /* On a phone nothing can be pointed at, so the places can be swiped through, and they show themselves once after the opening. */
  const order = places.map(a => a.dataset.go), step = by => become(chosen = order[(order.indexOf(now) + by + order.length) % order.length]);
  let chosen = 'website'; // what a tap on the picture opens: the website, unless a swipe picked another place; the tour only shows
  let grab = null, moved = false;
  const stopTour = () => { clearTimeout(tour); tour = null; };
  function showAll(i = 1) { if (i > order.length) return stopTour(); become(order[i % order.length]); tour = setTimeout(showAll, 1000, i + 1); }
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, stopTour, { capture: true }));
  stage.addEventListener('pointerdown', e => { moved = false; if (e.pointerType !== 'mouse') { grab = e.clientX; stage.setPointerCapture(e.pointerId); } });
  stage.addEventListener('pointermove', e => { if (grab === null) return; const d = e.clientX - grab; if (Math.abs(d) > 8) moved = true; stage.style.transform = `translateX(${d * .45}px)`; });
  const drop = e => { if (grab === null) return; const d = e.clientX - grab; grab = null; if (e.type === 'pointerup' && Math.abs(d) > 36) step(d < 0 ? 1 : -1); const from = stage.style.transform; stage.style.transform = ''; if (moved && !HUB.calm.matches) stage.animate([{ transform: from }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' }); };
  stage.addEventListener('pointerup', drop); stage.addEventListener('pointercancel', drop);
  stage.addEventListener('click', e => { if (moved || (e.target === stage && !stacked())) return; const id = stacked() ? chosen : now; become(id); places.find(a => a.dataset.go === id)?.click(); });
  addEventListener('load', () => setTimeout(() => order.forEach(face), 1500));

  const words = [...document.querySelectorAll('.word')], fade = (o, t) => [$('h1'), nav].forEach(n => n.animate({ opacity: o }, t));
  const calmly = f => { pane.style.transition = 'none'; f(); pane.offsetWidth; pane.style.transition = ''; };
  HUB.start({
    from() { const r = pane.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, round: parseFloat(getComputedStyle(clip).borderRadius) || 20 }; },
    light() { return parseFloat(getComputedStyle(pane).getPropertyValue('--x')); },
    lift(up) { stage.style.visibility = up ? 'hidden' : ''; },
    copy(id) { const f = face(id)?.cloneNode(true); f?.classList.add('on'); return f; },
    leave() { stopTour(); clearTimeout(wait); fade([1, 0], { duration: 220, fill: 'forwards' }); },
    back(id) {
      stopTour(); clearTimeout(wait); calmly(() => { become(id); light(REST); });
      [$('h1'), nav].forEach(n => n.getAnimations().forEach(a => a.cancel()));
      if (!HUB.calm.matches) fade([0, 1], { duration: 420, delay: 240, fill: 'backwards' });
      if (id !== 'website') soon('website', 1600);
    },
    /* The title stands in the middle, parts to let a phone through, the light finishes its photo,
       and the phone opens out into the website while the words travel to their places. */
    async enter() {
      const html = document.documentElement;
      if (HUB.calm.matches || location.hash) return html.classList.remove('opening');
      await Promise.race([Promise.all([document.fonts.load('500 100px Geist'), clip.querySelector('.face img').decode(), clip.querySelector('.was img').decode()]).catch(() => {}), new Promise(r => setTimeout(r, 900))]);
      if (!html.classList.contains('opening')) return;
      const phone = stacked(), cx = innerWidth / 2, cy = innerHeight / 2, T = 1600, part = { easing: 'cubic-bezier(.16,1,.3,1)' }, go = { easing: 'cubic-bezier(.32,.72,0,1)' };
      const first = document.createElement('div'); first.className = 'face on';
      if (!phone) { first.innerHTML = '<img src="img/site-m.webp" alt=""><div class="was"><img src="img/site-m-raw.webp" alt=""></div>'; clip.append(first); }
      calmly(() => { if (!phone) { stage.dataset.is = 'phone'; stage.style.setProperty('--turn', '0deg'); } });
      const r = pane.getBoundingClientRect(), s = phone ? .5 : .78;
      const mid = `translate(${cx - r.x - r.width / 2}px,${cy - r.y - r.height / 2}px) scale(`, S = stage.getBoundingClientRect();
      stage.style.transformOrigin = `${r.x + r.width / 2 - S.x}px ${r.y + r.height / 2 - S.y}px`;
      const W = words.map(w => w.getBoundingClientRect()), k = phone ? 1 : .66, two = W[1].y > W[0].y + 5;
      const at = (i, gap) => {
        const w = W[i], side = i ? 1 : -1;
        const x = two ? cx : cx + side * (w.width * k / 2 + gap), y = two ? cy + side * (w.height * k * .5 + gap) : phone ? cy + side * (w.height / 2 + gap) : cy;
        return `translate(${(phone && !two ? cx : x) - w.x - w.width / 2}px,${y - w.y - w.height / 2}px) scale(${k})`;
      };
      const wide = phone ? r.height * s / 2 + 10 : r.width * s / 2 + 34;
      html.classList.remove('opening');
      words.forEach((w, i) => w.animate([
        { transform: at(i, phone ? 0 : 10), opacity: 0 }, { transform: at(i, phone ? 0 : 10), opacity: 1, offset: .1 }, { transform: at(i, phone ? 0 : 10), opacity: 1, offset: .2, ...part },
        { transform: at(i, wide), opacity: 1, offset: .5 }, { transform: at(i, wide), opacity: 1, offset: .54, ...go }, { transform: 'none', opacity: 1 }], { duration: T, fill: 'backwards' }));
      stage.animate([{ transform: mid + s * .7 + ')', opacity: 0 }, { transform: mid + s * .7 + ')', opacity: 0, offset: .2, ...part }, { transform: mid + s + ')', opacity: 1, offset: .5 }, { transform: mid + s + ')', opacity: 1, offset: .58, ...go }, { transform: 'none', opacity: 1 }], { duration: T });
      clip.classList.add('lit');
      pane.animate([{ '--x': 0 }, { '--x': 0, offset: .34, easing: 'cubic-bezier(.65,0,.35,1)' }, { '--x': 100, offset: .64 }, { '--x': 100, offset: .72, ...go }, { '--x': REST }], { duration: T + 300 }).finished.then(() => clip.classList.remove('lit'));
      if (!phone) setTimeout(() => {
        const e = '.68s cubic-bezier(.32,.72,0,1)'; pane.style.transition = `left ${e},top ${e},width ${e},height ${e},transform ${e}`;
        stage.style.removeProperty('--turn'); if (now === 'website') stage.dataset.is = 'website';
        first.style.transitionDuration = '.13s'; first.classList.remove('on'); setTimeout(() => { first.remove(); pane.style.transition = ''; }, 720);
      }, T * .58);
      [nav.querySelector('.go-main'), ...nav.querySelectorAll('.rest li:not(.glass)')].forEach((n, i) => n.animate([{ opacity: 0, transform: phone ? 'translateY(24px)' : 'translateX(-30px)' }, { opacity: 1, transform: 'none' }], { duration: 480, delay: T * .62 + i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
      if (phone) tour = setTimeout(showAll, T + 1300);
    },
  });
})();
