const $ = (s, e = document) => e.querySelector(s), body = document.body, rail = $('#rail'), stage = $('#stage'), film = $('#film'), open = $('#open'), play = $('#play');
const still = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 860px)');
const MOVE = 'cubic-bezier(.32,.72,0,1)', pic = s => `img/${s.id}-${phone.matches ? 'm' : 'd'}.webp`, food = s => `img/${s.id}-x.webp`;
let at = null, chapter = -2, from = null, inside = false, wanted = false;

/* Words never switch: the old line leaves upward and the new one comes from below. */
function roll(box, html) {
  if (box.dataset.now === html) return; box.dataset.now = html;
  const next = document.createElement('span'); next.innerHTML = html;
  for (const old of box.children) { old.inert = true; old.setAttribute('aria-hidden', 'true'); old.animate({ opacity: 0, transform: 'translateY(-14px)' }, { duration: 200, easing: 'ease-out', fill: 'forwards' }).finished.then(() => old.remove()); }
  box.append(next); next.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 60, easing: MOVE, fill: 'backwards' });
}
/* The plate rolls out and the next one rolls in. */
function plate(s) {
  const box = $('.plate', open); if (box.dataset.now === s.id) return; box.dataset.now = s.id;
  for (const old of box.children) old.animate({ opacity: 0, transform: 'translateX(70%) rotate(120deg) scale(.6)' }, { duration: 380, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' }).finished.then(() => old.remove());
  const i = new Image(); i.src = food(s); i.alt = ''; box.append(i);
  i.animate([{ opacity: 0, transform: still.matches ? 'none' : 'translateX(-70%) rotate(-120deg) scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: still.matches ? 150 : 760, easing: MOVE, fill: 'backwards' });
}
function way(s, words) { open.href = '#/' + s.id; plate(s); roll($('#openText'), words); }
function light(id) { const a = $(`[data-to="${id}"]`, rail); if (a) rail.style.setProperty('--y', a.offsetTop + (a.offsetParent === rail ? 0 : a.offsetParent.offsetTop) + 'px'); for (const x of rail.querySelectorAll('.lit')) x.classList.remove('lit'); a?.classList.add('lit'); }

/* Home: the film leads. The rail, the plate and the way on follow it second by second. */
film.poster = FILM.poster;
const showing = () => { const t = film.currentTime; return film.ended || t >= FILM.end ? 7 : FILM.at.findLastIndex(x => t >= x); };
function follow() {
  if (at !== 'home') return;
  const n = showing(), t = film.currentTime, s = SITES[n];
  if (s) rail.style.setProperty('--done', Math.min(1, .12 + (t - FILM.at[n]) / ((FILM.at[n + 1] ?? FILM.end) - FILM.at[n])).toFixed(3)); else rail.style.setProperty('--done', 1);
  if (n !== chapter) {
    chapter = n; body.classList.toggle('naming', !s && (n < 0 || t > film.duration - 8)); light(s ? s.id : 'home'); body.style.setProperty('--c', s ? s.c : '#1f4249');
    open.removeAttribute('aria-label'); way(s ?? SITES[0], s ? `Open ${s.name}` : 'Start with ' + SITES[0].name);
  }
  play.dataset.is = film.ended ? 'ended' : film.paused || !wanted ? 'paused' : 'playing';
  play.setAttribute('aria-label', { ended: 'Play the film again', paused: 'Play the film', playing: 'Pause the film' }[play.dataset.is]);
  roll($('#what'), phone.matches ? '' : film.ended ? '<a href="mailto:crg9974@stern.nyu.edu">crg9974@stern.nyu.edu</a>' : '<b>Christopher Gamboa</b>UI/UX designer in New York');
}
// Each drawing covers a third of the last one, so the light follows the film softly.
const glow = $('#glow').getContext('2d');
const shine = (k = .3) => { glow.globalAlpha = k; if (film.readyState > 1) glow.drawImage(film, 0, 0, 8, 5); };
setInterval(() => { if (at === 'home' && !film.paused && !document.hidden) shine(); }, 90);
film.addEventListener('seeked', () => shine(1)); film.addEventListener('loadeddata', () => shine(1));

/* Weight. Phones and data savers get the light film. Everyone else starts with the large one; if it comes in too slowly, the light one
   takes over at the same second. (The browser's own guess of the line's speed is wrong on a first visit, so what really arrives decides.) */
const hold = $('#hold'); let small = phone.matches || !!navigator.connection?.saveData, late = 0, since = 0;
const ahead = () => { const t = film.currentTime, b = film.buffered; for (let i = 0; i < b.length; i++) if (b.start(i) <= t && b.end(i) >= t) return b.end(i) >= film.duration - 1 ? 99 : b.end(i) - t; return 0; };
const poster = new Image(); poster.onload = () => { if (!film.src || film.readyState < 2) hold.getContext('2d').drawImage(poster, 0, 0, 1280, 720); }; poster.src = FILM.poster;
// The large plates that fly past are fetched once the film is running and nothing else needs the line.
film.addEventListener('playing', () => setTimeout(() => film.readyState > 3 && SITES.forEach(s => { new Image().src = food(s); }), 2500), { once: true });
film.addEventListener('playing', () => { late = 0; hold.classList.remove('on'); $('.film').classList.remove('slow'); });
setInterval(() => {
  if (at !== 'home' || !wanted || film.ended || document.hidden) { late = since = 0; return; }
  const waits = film.readyState < 3; since = waits ? 0 : since + 250; late = waits ? late + 250 : 0;
  $('.film').classList.toggle('slow', late > 900);
  if (small || !(late >= 2500 || (since >= 2000 && ahead() < 1.2))) return;
  const t = film.currentTime; small = true; late = since = 0;
  if (film.readyState > 1) { hold.getContext('2d').drawImage(film, 0, 0, 1280, 720); hold.classList.add('on'); }
  film.src = FILM.light; film.currentTime = t; start();
}, 250);
/* Music. A browser starts a film only without sound, so it waits for one press. It never cuts: it always comes and goes softly. */
const sound = $('#sound'), FULL = .8; let heard = false, gain = null, fading = 0;
const loud = v => { if (gain) gain.gain.value = v; else film.volume = v; }, volume = () => gain ? gain.gain.value : film.volume;
function fade(to, ms, then) {
  clearInterval(fading); const a = volume(), t0 = performance.now();
  fading = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); loud(a + (to - a) * k * k * (3 - 2 * k)); if (k === 1) { clearInterval(fading); then?.(); } }, 16);
}
function hush(ms = 800) { if (film.paused) return; if (heard) fade(0, ms, () => film.pause()); else film.pause(); }
function start() {
  wanted = true; clearInterval(fading); gain?.context.resume(); if (!film.src) film.src = small ? FILM.light : FILM.src;
  film.muted = !heard; if (heard && film.paused) loud(0);
  film.play().then(() => { if (heard) fade(FULL, 1100); }, e => { if (heard && e.name === 'NotAllowedError') { heard = false; tell(); start(); } else follow(); });
}
function tell() { sound.classList.toggle('on', heard); roll($('#soundText'), heard ? 'Sound on' : 'Turn sound on'); }
sound.onclick = () => {
  sound.classList.remove('call'); heard = !heard; tell();
  if (!heard) { fade(0, 500, () => film.muted = true); return; }
  // iPhones ignore the volume of a film, so there the sound passes through a gain that can be faded.
  if (!gain) { film.volume = .5; if (film.volume !== .5) { const c = new AudioContext(); gain = c.createGain(); c.createMediaElementSource(film).connect(gain).connect(c.destination); c.resume(); } }
  loud(0); start();
};
if (FILM.sound) { sound.hidden = false; tell(); setTimeout(() => { if (!heard) sound.classList.add('call'); }, 2600); }

for (const e of ['timeupdate', 'play', 'pause', 'ended', 'seeked']) film.addEventListener(e, follow);
play.onclick = () => { if (play.dataset.is !== 'playing') start(); else { wanted = false; hush(350); follow(); } };
$('.film').onclick = () => { from = $('.plate img:last-child', open); location.hash = open.hash; };
document.addEventListener('visibilitychange', () => { if (at === 'home' && wanted) document.hidden ? film.pause() : start(); });

/* A website arrives from the depth of the room. The thing you pressed flies past you and carries you there. */
const rest = 'perspective(1800px) translate3d(0,0,0) rotateY(0deg) scale(1)';
const away = d => `perspective(1800px) translate3d(${-88 * d}%,0,-760px) rotateY(${34 * d}deg) scale(1)`, coming = d => `perspective(1800px) translate3d(${132 * d}%,0,-420px) rotateY(${-38 * d}deg) scale(1)`;
/* Where the website stands inside the picture of the film: 76 % of it, a little above the middle. */
function inFilm() { const f = $('.film').getBoundingClientRect(), b = stage.getBoundingClientRect(), k = f.width * .76 / b.width; return `perspective(1800px) translate3d(${f.left + f.width / 2 - b.left - b.width / 2}px,${f.top + f.height * .45 - b.top - b.height / 2}px,0) rotateY(0deg) scale(${k})`; }
function leave(el, to) {
  const c = getComputedStyle(el), now = { transform: c.transform === 'none' ? rest : c.transform, opacity: c.opacity };
  for (const a of el.getAnimations()) a.cancel(); clearTimeout(el.t); el.inert = true; el.classList.add('gone'); el.style.zIndex = 0;
  const home = to.includes('0) rotateY(0deg)'), o = { duration: still.matches ? 150 : home ? 620 : 760, easing: MOVE, fill: 'forwards' };
  if (!still.matches && !home) $('.shade', el).animate({ opacity: .9 }, { ...o, easing: 'ease-out' });
  // Back into the film: the line of light takes the website away again, right to left.
  if (!still.matches && home) { const w = { duration: 560, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }; $('.face', el).animate({ clipPath: ['inset(0 0 0 0)', 'inset(0 100% 0 0)'] }, w); $('.beam', el).animate({ left: ['100%', '0%'], opacity: [1, 1, 0] }, w); $('.floor', el)?.remove(); }
  // The page is let go when nobody can see it any more, and its memory with it.
  el.animate(still.matches ? [now, { transform: now.transform, opacity: 0 }] : home ? [now, { transform: to, opacity: 1 }] : [now, { opacity: 1, offset: .8 }, { transform: to, opacity: 0 }], o).finished.then(() => el.remove(), () => el.remove());
}
function fly(s, src) {
  if (still.matches || !src) return;
  const r = src.getBoundingClientRect(); if (!r.width) return; $('.flyer')?.remove();
  const i = new Image(); i.src = food(s); i.alt = ''; i.className = 'flyer'; body.append(i);
  const w = innerWidth, h = innerHeight, big = Math.min(w * .62, h * .8) / 640, p = (x, y, k, a) => `translate(${x}px,${y}px) scale(${k}) rotate(${a}deg)`;
  i.animate([{ transform: p(r.left + r.width / 2, r.top + r.height / 2, r.width / 640, 0), easing: 'cubic-bezier(.45,0,.55,.7)' }, { transform: p(w * .52, h * .56, big, 22), offset: .5, easing: 'cubic-bezier(.45,.3,.7,1)' }, { transform: p(w * (phone.matches ? 1.9 : 1.42), h * .82, big * 2.1, 58) }], { duration: 900, fill: 'both' }).finished.then(() => i.remove());
}
function arrive(s, d, step) {
  const el = document.createElement('div'); el.className = 'site'; el.dataset.id = s.id; el.style.zIndex = 1; el.style.setProperty('--c', s.c);
  el.innerHTML = `<div class="face"><img src="${pic(s)}" alt=""><i class="wait"></i><i class="shade"></i><i class="glint"></i></div><i class="beam"></i>`;
  if (!step && !still.matches && !phone.matches) { const b = stage.getBoundingClientRect(); el.insertAdjacentHTML('afterbegin', `<div class="floor" style="--ar:${b.width}/${b.height}"><img src="${pic(s)}" alt=""></div>`); $('.floor', el).animate({ opacity: [1, 1, 0] }, { duration: 1500, fill: 'forwards' }); }
  stage.append(el);
  const a = el.animate(still.matches ? { opacity: [0, 1] } : [{ transform: step ?? coming(d) }, { transform: rest }], { duration: still.matches ? 150 : 900, delay: step || still.matches ? 0 : 60, easing: MOVE, fill: 'backwards' });
  // Out of the film a line of light draws the website, left to right. Two pages are never read through each other.
  if (step) { const o = { duration: 620, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'backwards' }; $('.face', el).animate({ clipPath: ['inset(0 100% 0 0)', 'inset(0 0 0 0)'] }, o); $('.beam', el).animate({ left: ['0%', '100%'], opacity: [1, 1, 0] }, o); }
  if (!still.matches && !step) $('.glint', el).animate([{ transform: 'translateX(-100%)' }, { transform: 'translateX(100%)' }], { duration: 900, delay: 420, easing: 'ease-in-out' });
  el.style.transform = 'none';
  // The real page starts only after the landing, so that loading never disturbs the movement.
  a.finished.then(() => { if (!el.classList.contains('gone')) load(el, s); }, () => {});
}
function load(el, s) {
  const f = document.createElement('iframe'); f.title = s.name + ', the website'; f.src = `sites/${s.id}/index.html`; $('.face', el).prepend(f);
  const live = () => { clearTimeout(el.t); el.classList.add('live'); };
  // The picture stays while the page plays its own opening, unless the visitor is already using it.
  f.addEventListener('load', () => { clearTimeout(el.t); el.t = setTimeout(live, 1300); tame(f); try { for (const e of ['wheel', 'pointerdown', 'touchstart', 'keydown', 'scroll']) f.contentWindow.addEventListener(e, live, { once: true, passive: true }); } catch { /* opened as a file */ } });
  el.t = setTimeout(live, 6000);
}
/* Links that leave a restaurant's site open beside the portfolio, never inside it. */
function tame(f) { try { f.contentDocument.addEventListener('click', e => { const a = e.target.closest?.('a[href]'); if (a && /^https?:/.test(a.protocol) && a.origin !== location.origin) { a.target = '_blank'; a.rel = 'noopener'; } }, true); } catch { /* opened as a file: the browser keeps the two apart */ } }

function go(id) {
  const s = SITES.find(x => x.id === id), first = at === null, was = SITES.findIndex(x => x.id === at), n = SITES.indexOf(s), d = n >= was ? 1 : -1, src = from; from = null;
  if (id === at) return;
  const step = s && at === 'home' && showing() === n && !phone.matches ? inFilm() : null;
  const icon = src ?? (!phone.matches || rail.classList.contains('on') ? $(`[data-to="${id}"] img`, rail) : null);
  for (const el of stage.querySelectorAll('.site:not(.gone)')) leave(el, s ? away(d) : inFilm());
  body.classList.toggle('into', !!step); at = id; body.dataset.at = id;
  for (const a of rail.querySelectorAll('[data-to]')) a.dataset.to === id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  if (!s) {
    document.title = 'Christopher Gamboa, UI/UX designer'; chapter = -2; follow(); if (!still.matches && !film.ended && (first || wanted)) start();
    return;
  }
  hush(); document.title = s.name + ', designed by Christopher Gamboa'; body.style.setProperty('--c', s.c); light(id); rail.style.setProperty('--done', 1);
  if (!first) { if (!step) fly(s, icon); $('#live').textContent = s.name; }
  arrive(s, d, step);
  roll($('#what'), phone.matches ? `<b>${s.name}</b>Sample design, not commissioned` : `<b>${s.name}</b>Sample design by <a href="#/">Christopher Gamboa</a>. Not commissioned by the restaurant.`);
  const nx = SITES[(n + 1) % SITES.length]; way(nx, nx.name); open.setAttribute('aria-label', 'Next: ' + nx.name);
}

/* Contact and the phone menu */
const contact = $('#contact'), menu = $('#menu'); let back = null;
contact.querySelectorAll('.l').forEach((l, i) => l.style.setProperty('--n', i));
function talk(on) { if (on === contact.classList.contains('on')) return; contact.classList.toggle('on', on); contact.inert = !on; for (const e of [rail, $('main'), $('.strip')]) e.inert = on; if (on) { back = document.activeElement; $('#close').focus({ preventScroll: true }); hush(); } else { if (rail.contains(back)) rail.classList.add('shut'); back?.focus?.({ preventScroll: true }); if (at === 'home' && wanted) start(); } }
function list(on) { rail.classList.toggle('on', on); body.classList.toggle('menuopen', on); menu.setAttribute('aria-expanded', on); $('.sr', menu).textContent = on ? 'Close the list' : 'All websites'; stage.inert = on; }
menu.onclick = () => list(!rail.classList.contains('on'));
for (const e of ['pointerleave', 'focusout', 'keydown']) rail.addEventListener(e, x => { if (x.key !== 'Enter') rail.classList.remove('shut'); });
const shut = () => inside ? history.back() : location.replace('#/' + (at === 'home' ? '' : at));
$('#close').onclick = shut;
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (contact.classList.contains('on')) shut(); else if (rail.classList.contains('on')) { list(false); menu.focus(); } });
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#/"]'); if (!a) return; from = $('img:last-child', a); if (rail.contains(a) && !phone.matches) rail.classList.add('shut'); if (a.dataset.to === at) { if (at === 'home') { film.currentTime = 0; start(); } list(false); } });
// A picture is fetched when a hand comes near it.
for (const e of ['pointerover', 'focusin', 'touchstart']) document.addEventListener(e, x => { const s = SITES.find(s => '#/' + s.id === x.target.closest?.('a[href^="#/"]')?.hash); if (s && !s.seen) { s.seen = new Image(); s.seen.src = pic(s); new Image().src = food(s); } }, { passive: true });
// A swipe on the bar goes to the next or the last website.
let sx = 0; $('.strip').addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
$('.strip').addEventListener('touchend', e => { const x = e.changedTouches[0].clientX - sx, n = SITES.findIndex(s => s.id === at); if (Math.abs(x) > 60 && n >= 0) { const s = SITES[(n + (x < 0 ? 1 : 6)) % 7]; from = $(`[data-to="${s.id}"] img`, rail); location.hash = '#/' + s.id; } }, { passive: true });

function route(e) {
  const id = location.hash.replace(/^#\/?/, '');
  if (id === 'contact') { inside = !!e; if (at === null) go('home'); list(false); talk(true); return; }
  talk(false); go(SITES.some(s => s.id === id) ? id : 'home'); list(false);
}
addEventListener('hashchange', route); addEventListener('resize', () => light(SITES[chapter]?.id && at === 'home' ? SITES[chapter].id : at));
rail.querySelectorAll('li').forEach((l, i) => l.style.setProperty('--in', i * 55 + 250 + 'ms'));
route();
requestAnimationFrame(() => requestAnimationFrame(() => { body.classList.replace('opening', 'arriving'); setTimeout(() => body.classList.remove('arriving') || rail.querySelectorAll('li').forEach(l => l.style.removeProperty('--in')), 1600); }));
