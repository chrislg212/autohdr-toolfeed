/* Which places exist, the flight to another page and back, and the panels. */
window.HUB = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const MOVE = 'cubic-bezier(.32,.72,0,1)';
  const small = () => innerWidth < 700;
  // The website opens on its raw photo and finishes it, so we leave on the raw picture and come back on the finished one.
  const shot = (id, back) => ({ website: `img/site-${small() ? 'm' : 'd'}${back ? '' : '-raw'}.webp`, portfolio: `img/port-${small() ? 'm' : 'd'}.webp` })[id];
  const links = [...document.querySelectorAll('[data-go]')].filter(a => {
    const to = LINKS[a.dataset.go];
    if (!to) { (a.closest('[data-item]') || a).remove(); return false; }
    a.href = to;
    if (a.closest('[data-item]')) a.closest('[data-item]').hidden = false;
    return true;
  });
  // Optional lines and the optional decision: left out completely until settings.js has them.
  for (const n of document.querySelectorAll('[data-if]')) if (!window.MORE?.[n.dataset.if]) n.remove();
  for (const n of document.querySelectorAll('[data-if=about]')) n.textContent = MORE.about;
  for (const n of document.querySelectorAll('[data-if=contact]')) n.href = MORE.contact;
  document.querySelectorAll('.me').forEach(n => n.children.length || n.remove());
  const box = r => { r = r.getBoundingClientRect ? r.getBoundingClientRect() : r; return { x: r.x, y: r.y, w: r.width ?? r.w, h: r.height ?? r.h, round: r.round ?? 0 }; };
  const inset = b => `inset(${Math.max(0, b.y)}px ${Math.max(0, innerWidth - b.x - b.w)}px ${Math.max(0, innerHeight - b.y - b.h)}px ${Math.max(0, b.x)}px round ${b.round}px)`;

  // Wide windows open the real website inside this page, so nothing has to load at the moment of arriving. Phones go to its address.
  const inside = id => id === 'website' && innerWidth >= 768 && new URL(LINKS.website, here).origin === location.origin && location.protocol !== 'file:';

  /* The screen grows to the whole window. A line of light then turns its picture into the page itself, so two layouts never show at once.
     `page` is that page: the live website, or a picture of it. */
  async function flight(id, from, { back = false, ms = 640, live = null } = {}) {
    const layer = document.createElement('div'); layer.className = 'flight';
    const face = !open && front.copy(id); // what the small screen shows right now
    if (face) layer.append(face); else if (back) layer.classList.add('clear');
    let page = live, img = null;
    if (!live || !live.drawn) { img = new Image(); img.src = shot(id, back); img.alt = ''; await img.decode().catch(() => {}); }
    if (!live) { page = document.createElement('div'); page.className = 'arrive'; page.append(img); layer.append(page); }
    else if (img && !face) { img.className = 'still'; layer.append(img); } // pressed inside a panel before the website is ready
    const b = box(from), ratio = live ? innerWidth / innerHeight : img.naturalWidth / img.naturalHeight || 1.6;
    const cover = (w, h) => w / h > ratio ? w : h * ratio;
    const W = cover(innerWidth, innerHeight);
    // Crop and size read one number, so they can never drift apart when the browser is busy.
    const v = { '--t': b.y + 'px', '--e': innerWidth - b.x - b.w + 'px', '--b': innerHeight - b.y - b.h + 'px', '--l': b.x + 'px', '--k': b.round + 'px', '--s': cover(b.w, b.h) / W, '--W': W + 'px' };
    for (const n of [layer, page]) for (const k in v) n.style.setProperty(k, v[k]);
    (open || document.body).append(layer); // an open panel lies above everything outside it
    front.lift(true); // from here the flying screen is the only one
    document.documentElement.classList.remove('back');
    const move = (n, k, delay = 0, d = ms) => n.animate({ [k]: back ? [1, 0] : [0, 1] }, { duration: d, delay, easing: MOVE, fill: 'both' });
    const runs = [move(layer, '--p')];
    // The website ready: arrive on its finished photo. Not ready: it will open on the raw photo and finish it, so leave on the raw one.
    if (face) runs.push(layer.animate({ '--x': back ? [100, 72] : [front.light(), live?.drawn ? 100 : 0] }, { duration: ms, easing: MOVE, fill: 'both' }));
    if (live && !live.drawn) {
      // Pressed before the website could draw: the picture fills the window, waits there, and the light brings the website in.
      await runs[0].finished; layer.classList.add('wait');
      if (!await ready()) return false;
      page = frame; for (const k in v) page.style.setProperty(k, v[k]);
      page.style.setProperty('--p', 1); page.classList.add('up'); layer.classList.remove('wait');
      await move(page, '--y', 0, 520).finished;
    } else {
      if (live) page.classList.add('up');
      if (live) runs.push(move(page, '--p'));
      runs.push(move(page, '--y', back ? 0 : ms * .12, ms * .88)); // the picture inherits --p from its layer
      await Promise.all(runs.map(r => r.finished));
    }
    if (live) { page.classList.toggle('in', !back); page.classList.remove('up'); page.getAnimations().forEach(r => r.cancel()); }
    if (back) front.lift(false);
    if (back || live) layer.remove();
    return true;
  }

  /* The live website: one frame, made once, already drawn and finished when it is asked for. */
  const here = location.href; let frame = null, drawing;
  function ready(at = '') {
    if (drawing) return drawing;
    frame = document.createElement('div'); frame.className = 'arrive live'; frame.popover = 'manual'; frame.inert = true;
    const f = document.createElement('iframe'); f.title = 'The website'; f.src = new URL(at, new URL(LINKS.website, here)); frame.append(f);
    f.addEventListener('load', () => { try { f.contentDocument.addEventListener('click', e => { const a = e.target.closest?.('a[href^=http]'); if (a && !a.target && a.origin !== location.origin) a.target = '_top'; }, true); } catch { } });
    document.body.append(frame);
    const from = performance.now(), nap = ms => new Promise(r => setTimeout(r, ms));
    return drawing = (async () => {
      while (performance.now() - from < 12000) {
        await nap(50);
        let d; try { d = f.contentDocument; } catch { return false; }
        if (!d) return false;
        if (!d.querySelector('h1') || d.readyState === 'loading') continue;
        const seen = [...d.images].filter(i => { const r = i.getBoundingClientRect(); return r.width && r.top < innerHeight && r.bottom > 0; });
        if (!seen.length || seen.some(i => !i.complete)) continue;
        await Promise.race([Promise.all([d.fonts.ready, ...seen.map(i => i.decode())]).catch(() => {}), nap(600)]);
        return frame.drawn = true;
      }
      return false;
    })();
  }
  // While the website is open this page keeps its own address (…#website) and remembers the place inside, so Reload, Back and Forward all work.
  let follow;
  function arrive() {
    const f = frame.firstChild, w = f.contentWindow;
    frame.classList.add('in'); frame.inert = false;
    document.querySelector('main').inert = true; document.documentElement.classList.add('inside');
    if (open) { const d = open; open = null; d.close(); }
    const same = () => { try { const at = w.location.hash; if (at !== history.state?.at) history.replaceState({ in: 1, at }, ''); if (w.document.title) document.title = w.document.title; } catch { } };
    clearInterval(follow); follow = setInterval(same, 400); same();
    frame.showPopover?.(); f.focus({ preventScroll: true }); leaving = false;
  }
  const title = document.title;
  async function home() { // Back, from the website inside this page
    clearInterval(follow); document.title = title; document.documentElement.classList.remove('inside'); document.querySelector('main').inert = false; frame.inert = true;
    front.back('website');
    const a = reopen();
    if (a) { frame.hidePopover?.(); frame.showPopover?.(); } // the website stays above the story until it has shrunk
    if (!calm.matches) await flight('website', from(a), { back: true, ms: 560, live: frame });
    frame.classList.remove('in'); frame.hidePopover?.(); mark();
    const w = frame.firstChild.contentWindow; if (!/^(#\/home)?$/.test(w.location.hash)) w.location.replace('#/home'); // the picture shows Home, so the next visit starts there
    (a || links.find(l => l.dataset.go === 'website'))?.focus({ preventScroll: true, focusVisible: false });
  }

  // The next page's picture is ready before anyone presses.
  addEventListener('load', () => setTimeout(() => { for (const id of new Set(links.map(a => a.dataset.go))) if (shot(id)) { const i = new Image(); i.src = shot(id); i.decode().catch(() => {}); } }, 300));

  /* The website is prepared before anyone presses: drawn in its frame, or on a phone fetched and, in Chrome, drawn in the background. */
  let warmed = false;
  function fetchFiles() {
    if (!LINKS.website || location.protocol === 'file:' || new URL(LINKS.website, here).origin !== location.origin) return;
    for (const f of ['', 'start.js', 'data.js', 'editor-base.css', 'editor.css', 'editor.js', 'home/ember-raw.webp']) { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = new URL(f, new URL(LINKS.website, here)); document.head.append(l); }
  }
  function warm() {
    if (warmed || !LINKS.website || location.protocol === 'file:') return;
    if (inside('website')) { ready(); return; }
    const url = new URL(LINKS.website, here); if (url.origin !== location.origin) return;
    warmed = true;
    if (HTMLScriptElement.supports?.('speculationrules')) { const s = document.createElement('script'); s.type = 'speculationrules'; s.textContent = JSON.stringify({ prerender: [{ urls: [url.href], eagerness: 'immediate' }] }); document.head.append(s); }
  }
  // Only fetched at first; drawing it waits for the end of the opening, so the opening stays smooth.
  let settled = false;
  addEventListener('load', () => { fetchFiles(); setTimeout(() => { settled = true; warm(); }, calm.matches ? 300 : 2100); });
  links.filter(a => a.dataset.go === 'website').forEach(a => ['pointerenter', 'focus', 'touchstart'].forEach(e => a.addEventListener(e, () => settled && warm(), { passive: true })));

  let leaving = false, front = {};
  const from = a => open && a ? { ...box(a), round: 40 } : front.from();
  // Left from inside a story: open it again with the pressed button at the same height. Returns that button.
  function reopen() {
    const s = history.state; if (!s?.panel || !s.hub) return;
    source ||= links.find(l => '#' + l.dataset.go === location.hash && !l.closest('dialog'));
    if (!open) show(location.hash.slice(1), true);
    const a = open.querySelector(`[data-go="${s.hub}"]`);
    open.scrollTop += a.getBoundingClientRect().top - s.y;
    return a;
  }
  const mark = (id, url) => { const { hub, ...rest } = history.state || {}; history.replaceState(id ? { ...rest, hub: id } : rest, '', url); };
  async function leave(a, id) {
    if (leaving) return; leaving = true;
    const start = from(a), here = location.pathname + location.search + (open ? location.hash : '');
    if (open) history.replaceState({ ...history.state, y: a.getBoundingClientRect().top }, '');
    if (inside(id)) {
      if (!open) front.leave(id);
      const live = frame || document.createElement('div'); // not made yet: the picture flies first, the website starts when it has landed
      const ok = calm.matches ? await ready() : await flight(id, start, { live });
      if (ok) { mark(id, here); history.pushState({ in: 1 }, '', '#website'); return arrive(); }
    } else if (!calm.matches && shot(id)) { if (!open) front.leave(id); await flight(id, start); }
    // Remembered in this page's own history entry, so the website never sees it.
    mark(id, here);
    location.href = a.href;
  }
  async function comeBack(id) {
    leaving = false; warmed = false; setTimeout(warm, 1500); // ready for a second visit
    if (open && !history.state.panel) { open.close(); open = null; }
    document.querySelectorAll('.flight').forEach(f => f.remove()); front.lift(false);
    front.back(id);
    const a = reopen() || links.find(l => l.dataset.go === id);
    mark();
    if (calm.matches || !a || !shot(id)) { document.documentElement.classList.remove('back'); if (id === 'mobile') a?.focus({ preventScroll: true, focusVisible: false }); return; }
    await flight(id, from(a), { back: true, ms: 560 });
    a.focus({ preventScroll: true, focusVisible: false });
  }

  /* Panels grow out of the screen on this page, and go back into it. Back closes them. */
  let open = null, source = null;
  const x = '<button class="shut" aria-label="Close"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg></button>';
  function panel(id) {
    let d = document.getElementById('panel-' + id);
    if (!d) {
      d = document.createElement('dialog'); d.id = 'panel-' + id;
      d.setAttribute('aria-label', { desktop: 'Website walkthrough', phone: 'Phone walkthrough', resume: 'Resume' }[id]);
      d.innerHTML = /\.mp4$/.test(LINKS[id]) ? `<div class="screen ${id === 'phone' ? 'tall' : ''}"><video controls playsinline src="${LINKS[id]}"></video></div>` : '<div class="how"><header><h2>Resume</h2></header></div>';
      document.body.append(d);
    }
    if (!d.querySelector('.shut')) {
      d.insertAdjacentHTML('afterbegin', x);
      d.querySelector('.shut').onclick = () => history.back();
      d.addEventListener('cancel', e => { if (e.cancelable) { e.preventDefault(); history.back(); } }); // otherwise it closes anyway, and 'close' goes back
      d.addEventListener('close', () => { if (open === d && !leaving) { open = null; history.back(); } }); // the browser may insist on closing it
    }
    return d;
  }
  function show(id, back) {
    const d = panel(id); open = d; d.showModal(); d.scrollTop = 0;
    d.querySelector('video')?.play().catch(() => {});
    if (calm.matches || !source || back) return;
    d.getAnimations({ subtree: true }).forEach(n => n.cancel());
    d.animate([{ clipPath: inset(front.from()) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 520, easing: MOVE });
    d.querySelectorAll('.how > header > *, .screen video').forEach((n, i) => n.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 130 + i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }
  async function hide() {
    const d = open; open = null;
    d.querySelector('video')?.pause();
    if (!calm.matches && source) await d.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: inset(front.from()) }], { duration: 300, easing: 'cubic-bezier(.3,0,.2,1)' }).finished;
    if (open === d) return;
    d.close(); source?.focus({ preventScroll: true, focusVisible: false });
  }
  const sync = () => {
    const id = Object.keys(LINKS).find(k => '#' + k === location.hash && LINKS[k] && /^#|\.mp4$/.test(LINKS[k]));
    if (open && (!id || open.id !== 'panel-' + id)) hide();
    if (id && !open) show(id);
  };
  addEventListener('popstate', () => {
    if (leaving) return;
    const within = document.documentElement.classList.contains('inside');
    if (within && !history.state?.in) return home();
    if (!within && history.state?.in) return frame?.drawn ? (front.leave('website'), arrive()) : location.reload();
    if (!within) sync();
  });

  // Safari on the iPhone drops the click when a tap also changes what is on screen, so a tap opens its place itself.
  let down = null, tapped = 0;
  addEventListener('pointerdown', e => { const a = e.pointerType === 'touch' && e.isPrimary && e.target.closest?.('nav [data-go]'); down = a ? { a, x: e.clientX, y: e.clientY, t: e.timeStamp } : null; }, true);
  addEventListener('pointercancel', () => down = null, true);
  addEventListener('pointerup', e => {
    const d = down; down = null;
    if (!d || e.timeStamp - d.t > 500 || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
    tapped = 0; d.a.click(); tapped = performance.now();
  }, true);
  document.addEventListener('click', e => {
    if (e.isTrusted && tapped && performance.now() - tapped < 700) { tapped = 0; e.preventDefault(); return; } // the same tap, arriving after all
    const a = e.target.closest?.('[data-go]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const id = a.dataset.go, to = LINKS[id];
    e.preventDefault();
    if (/^#|\.mp4$/.test(to)) { source = a; history.pushState({ panel: 1 }, '', '#' + id); sync(); }
    else leave(a, id);
  });

  return {
    links, calm, small,
    start(f) {
      front = f;
      addEventListener('pageshow', e => { if (e.persisted) { leaving = false; if (history.state?.hub) comeBack(history.state.hub); } });
      const back = history.state?.hub, within = location.hash === '#website' && inside('website');
      if (within) { // reloaded while the website was open, or opened by that address
        const at = history.state?.at || '';
        if (!history.state?.in) { history.replaceState(null, '', location.pathname + location.search); history.pushState({ in: 1 }, '', '#website'); }
        document.documentElement.classList.remove('back');
        ready(at).then(ok => { document.documentElement.classList.remove('opening'); if (ok) arrive(); else location.replace(new URL(LINKS.website, here)); });
        return;
      }
      if (back) comeBack(back); else front.enter();
      // A panel opened by its own address has nothing behind it to go back to, so put the page there first.
      if (history.state?.panel) sync();
      else if (location.hash) { const h = location.hash; history.replaceState(null, '', location.pathname + location.search); history.pushState({ panel: 1 }, '', h); sync(); }
    },
  };
})();
