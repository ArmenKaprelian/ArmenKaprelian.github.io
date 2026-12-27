/* The defense deck's engine. No library. A slide is a .cell holding a 1600 by 900 .slide and its .notes.
   Views: presenting (one slide scaled to the window), the overview (O), the reading form (R), the presenter window (P opens
   it; it follows this window and can drive it). The deck opens on the core path, and C widens it to the full run and back. The address carries the slide's id and step.
   M turns the motion of the charts off and on. L runs a slide's live figure. */
(() => {
  'use strict';
  const body = document.body, stage = document.getElementById('stage');
  const cells = [...document.querySelectorAll('.cell')], slides = cells.map(c => c.querySelector('.slide'));
  const hud = document.querySelector('.hud'), clock = document.querySelector('.clock');
  const q = new URLSearchParams(location.search), isPresenter = q.has('presenter');
  // i and s identify the complete slide on screen. Inputs advance the requested
  // position even if an earlier slide is still downloading.
  let i = -1, s = 1, peer = null, started = 0, typed = '';
  let requested = {i: 0, s: 1}, pending = false;
  let mode = isPresenter ? 'presenter' : q.has('read') ? 'read' : q.has('overview') ? 'overview' : 'present';
  let core = !q.has('full') || q.has('core');

  const status = document.createElement('span');
  status.className = 'deck-status';
  status.setAttribute('role', 'status');
  body.append(status);

  const shortcutLabel = document.createElement('label'), shortcuts = document.createElement('input');
  shortcuts.type = 'checkbox';
  shortcuts.checked = true;
  try { shortcuts.checked = localStorage.getItem('deck-character-shortcuts') !== 'off'; } catch {}
  shortcutLabel.append(shortcuts, ' Letter and number shortcuts');
  hud.append(' · ', shortcutLabel);
  shortcuts.addEventListener('change', () => {
    typed = '';
    try { localStorage.setItem('deck-character-shortcuts', shortcuts.checked ? 'on' : 'off'); } catch {}
  });

  // Use the same reveal, slide and presenter logic for taps and keyboard commands.
  const controls = document.createElement('nav');
  controls.className = 'deck-controls';
  controls.setAttribute('aria-label', 'Slide navigation');
  controls.innerHTML = '<button type="button">← Previous</button><button type="button" class="view-toggle">Read</button><button type="button">Next →</button>';
  body.append(controls);
  const [back, reading, forward] = controls.children;
  back.addEventListener('click', prev);
  forward.addEventListener('click', next);
  reading.addEventListener('click', () => {
    if (mode === 'present') return setView('read');
    // If the reader scrolled away, present the slide now in view.
    const k = cells.findIndex(cell => cell.getBoundingClientRect().bottom > innerHeight / 3);
    mode = 'present';
    show(k < 0 ? requested.i : k, k === requested.i ? requested.s : 1);
  });

  const steps = k => +(slides[k].dataset.steps || 1);
  const path = k => cells[k].dataset.path;                       // c core, e extra, x backup
  const allowed = k => !core || path(k) !== 'e';
  const view = () => ['overview', 'read', 'presenter'].find(v => body.classList.contains(v)) || 'present';
  function adjacent(k, direction = 1) {
    do { k += direction; } while (cells[k] && !allowed(k));
    return k;
  }

  // Leave both URLs inert until the slide is needed. A picture selects its own
  // format. A failed WebP request also gets a chance to use the original PNG.
  const images = slides.map(sl => [...sl.querySelectorAll('.deck-image img')]);
  const loads = new WeakMap();
  function load(img, png) {
    const source = img.previousElementSibling;
    return new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      if (png) source.removeAttribute('srcset');
      else source.srcset = source.dataset.srcset;
      img.src = img.dataset.src;
    }).then(() => img.decode && img.decode()).finally(() => {
      img.onload = img.onerror = null;
    });
  }
  async function fetchImage(img, k) {
    try {
      try { await load(img, false); }
      catch (error) {
        if (img.currentSrc === img.src) throw error;
        await load(img, true);
      }
      img.hidden = false;
      const label = img.parentNode.nextElementSibling;
      if (label?.matches('.image-failure')) label.remove();
    } catch {
      if (img.hidden) return;
      img.hidden = true;
      const label = document.createElement('span');
      label.className = 'image-failure';
      label.setAttribute('role', 'status');
      label.textContent = 'Image unavailable. ' + img.alt;
      img.parentNode.after(label);
      if (slides[k].querySelector('.retry')) return;
      const retry = document.createElement('button');
      retry.className = 'retry';
      retry.textContent = 'Retry images';
      retry.onclick = async () => {
        retry.disabled = true;
        images[k].filter(image => image.hidden).forEach(image => loads.delete(image));
        await prepare(k, 'high');
        if (images[k].every(image => !image.hidden)) retry.remove();
        else retry.disabled = false;
      };
      slides[k].querySelector('.rail').append(retry);
    } finally {
      loads.set(img, null);
    }
  }
  function prepare(k, priority = 'low') {
    const waiting = [];
    for (const img of images[k]) {
      if (!loads.has(img) || priority === 'high') img.fetchPriority = priority;
      if (!loads.has(img)) loads.set(img, fetchImage(img, k));
      if (loads.get(img)) waiting.push(loads.get(img));
    }
    return waiting.length ? Promise.all(waiting) : null;
  }

  // Reading and overview expose many slides at once. Observe their fixed-size
  // frames only while scrolling is possible, including dimmed overview slides.
  const nearby = new IntersectionObserver(entries => {
    if (mode !== 'read' && mode !== 'overview') return;
    for (const entry of entries) {
      const k = cells.indexOf(entry.target);
      if (entry.isIntersecting && (mode === 'overview' || allowed(k))) prepare(k);
    }
  }, {rootMargin: '75% 0px'});
  function preparePrint() {
    return Promise.all(cells.map((_, k) => view() !== 'read' || allowed(k) ? prepare(k) : null));
  }
  addEventListener('beforeprint', () => {
    stage.querySelectorAll('[data-at][aria-hidden]').forEach(e => e.removeAttribute('aria-hidden'));
    preparePrint();
  });
  addEventListener('afterprint', () => { if (i >= 0) updateReveals(); });
  matchMedia('print').addEventListener('change', e => { if (e.matches) preparePrint(); });

  function fit() {
    if (view() !== 'present') { stage.style.transform = ''; return; }
    const height = innerHeight - controls.offsetHeight;
    const k = Math.min(innerWidth / 1600, height / 900);
    // Keep the original centering where there is room below the slide for controls.
    const y = Math.min(Math.round((innerHeight - 900 * k) / 2), Math.floor(height - 900 * k));
    stage.style.transform = 'translate(' + Math.round((innerWidth - 1600 * k) / 2) + 'px,' + y + 'px) scale(' + k + ')';
  }

  // WebKit can refuse history writes during a long run of repeated keys.
  // Keep navigation live and retry only the last still-current address.
  let addressRetry;
  function updateAddress(id, target, hash) {
    clearTimeout(addressRetry);
    if (requested !== target || location.hash !== hash || hash.slice(1) === id) return;
    try {
      history.replaceState(null, '', location.pathname + location.search + '#' + id);
    } catch (error) {
      if (error.name !== 'SecurityError') throw error;
      addressRetry = setTimeout(() => updateAddress(id, target, hash), 500);
    }
  }

  function updateReveals() {
    slides[i].querySelectorAll('[data-at]').forEach(e => {
      const later = +e.dataset.at > s;
      e.classList.toggle('later', later);
      if (later && mode === 'present') e.setAttribute('aria-hidden', 'true');
      else e.removeAttribute('aria-hidden');
    });
  }
  function paint() {
    const changed = view() !== mode;
    body.classList.toggle('core', core);
    if (changed) {
      nearby.disconnect();
      ['overview', 'read', 'present', 'presenter'].forEach(x => body.classList.toggle(x, x === mode));
      if (mode === 'overview' || mode === 'read') {
        images.forEach((list, k) => { if (list.length) nearby.observe(cells[k]); });
      }
      fit();
    }
    if (mode === 'overview' && !cells[0].querySelector('.overview-pick')) {
      cells.forEach((cell, k) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'overview-pick';
        const title = slides[k].querySelector('h1, h2') || slides[k].querySelector('.kicker span');
        button.setAttribute('aria-label', 'Open slide ' + slides[k].id + (title ? '. ' + title.textContent.trim() : ''));
        cell.prepend(button);
      });
    }
    cells.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.remove('next'); });
    updateReveals();
    slides[i].querySelectorAll('.count').forEach(e => { e.textContent = core && e.dataset.core ? e.dataset.core : e.dataset.full; });
    if (isPresenter) {
      const n = adjacent(i), target = requested;
      if (cells[n]) {
        const preview = () => { if (target === requested) cells[n].classList.add('next'); };
        const ready = prepare(n, 'high');
        if (ready) ready.then(preview); else preview();
      }
      tick();
    }
    back.disabled = s === 1 && adjacent(i, -1) < 0;
    forward.disabled = s === steps(i) && adjacent(i) >= cells.length;
    reading.textContent = mode === 'read' ? 'Present' : 'Read';
    const id = slides[i].id + (s > 1 ? '-' + s : '');
    updateAddress(id, requested, location.hash);
    if (mode === 'read') cells[i].scrollIntoView({block: 'start'});
    if (mode === 'overview') cells[i].scrollIntoView({block: 'nearest'});
    if (mode === 'overview' && (changed || document.activeElement.matches('.overview-pick'))) {
      cells[i].querySelector('.overview-pick').focus({preventScroll: true});
    }
    const viewNames = {present: 'Presentation', presenter: 'Presenter', overview: 'Overview', read: 'Reading'};
    const step = mode === 'present' && steps(i) > 1 ? ', step ' + s + ' of ' + steps(i) : '';
    const message = viewNames[mode] + '. Slide ' + slides[i].id + step + '.';
    if (status.textContent !== message) status.textContent = message;
  }

  // A live figure. A slide may carry a page of the web edition for its figure, kept in this file as text. L or the slide's
  // button puts it in a frame over the still chart, and L or Escape takes it away. Leaving the slide takes it away too.
  function fontRule() {                                          // the deck's own font, for the frame, which fetches nothing
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch (e) { continue; }
      for (const r of rules) {
        if (!(r instanceof CSSFontFaceRule) || !/Geist Mono/.test(r.style.getPropertyValue('font-family'))) continue;
        return sheet.href ? r.cssText.replace(/url\((["']?)([^"')]+)\1\)/g, (m, q, u) => 'url("' + new URL(u, sheet.href).href + '")') : r.cssText;
      }
    }
    return "@font-face { font-family: 'Geist Mono'; font-style: normal; font-weight: 100 900; src: url('" + new URL('../../fonts/GeistMono-Variable.woff2', document.baseURI).href + "') format('woff2'); }";
  }
  function liveFit(box) {
    const fr = box.firstChild, doc = fr.contentDocument, sl = box.parentNode;
    const fig = sl.querySelector('.fig'), read = sl.querySelector('.read'), wide = sl.classList.contains('l-wide');
    const top = fig.offsetTop, h = (wide && read ? read.offsetTop + read.offsetHeight : fig.offsetTop + fig.offsetHeight) - top;
    box.style.left = fig.offsetLeft + 'px'; box.style.top = top + 'px'; box.style.width = fig.offsetWidth + 'px'; box.style.height = h + 'px';
    const main = doc && doc.querySelector('main'); if (!main) return;
    const W = +sl.dataset.live, H = Math.ceil(main.getBoundingClientRect().height) || 1, k = Math.min(fig.offsetWidth / W, h / H);
    fr.style.width = W + 'px'; fr.style.height = H + 'px'; fr.style.transform = 'scale(' + k + ')';
    box.dataset.k = k.toFixed(3);
  }
  function liveOff(k) {
    const box = slides[k].querySelector('.livebox');
    if (box) box.remove();
    slides[k].classList.remove('is-live');
  }
  function live(on) {
    if (i < 0) return;
    const sl = slides[i], src = document.querySelector('script.livepage[data-for="' + sl.id + '"]');
    if (!sl.dataset.live || !src || view() !== 'present') return;
    if (on === undefined) on = !sl.classList.contains('is-live');
    if (!on) {
      const frameFocused = sl.querySelector('.livebox')?.contains(document.activeElement);
      liveOff(i);
      if (frameFocused) sl.querySelector('.livebtn').focus({preventScroll: true});
      return;
    }
    if (sl.querySelector('.livebox')) return;
    const box = document.createElement('div'), fr = document.createElement('iframe');
    box.className = 'livebox';
    fr.title = sl.querySelector('.livebtn') ? sl.querySelector('.livebtn').textContent : '';
    fr.style.width = sl.dataset.live + 'px'; fr.style.height = '600px';
    fr.addEventListener('load', () => {
      const w = fr.contentWindow, doc = fr.contentDocument;
      w.addEventListener('error', e => { (window.__errs || (window.__errs = [])).push('live figure: ' + e.message); });
      // Let the embedded figure handle a key first. Unused deck keys still work here.
      w.addEventListener('keydown', deckKey);
      liveFit(box);
      if (w.ResizeObserver) new w.ResizeObserver(() => liveFit(box)).observe(doc.querySelector('main'));
    });
    fr.srcdoc = JSON.parse(src.textContent).replace('/*deck-font*/', fontRule());
    box.appendChild(fr); sl.appendChild(box); sl.classList.add('is-live');
    liveFit(box);
  }

  function show(k, st, quiet) {
    if (!quiet && relay('jump', {i: k, s: st})) return;
    k = Math.max(0, Math.min(cells.length - 1, k));
    if (mode === 'read' && !allowed(k)) core = false;
    const hash = location.hash;
    const target = requested = {i: k, s: Math.max(1, Math.min(steps(k), st || 1))};
    // Both windows receive the request immediately. Each can finish independently.
    if (!quiet) tell({...target});
    const ready = prepare(k, 'high');
    pending = !!ready;
    function display() {
      // A new fragment can already be in the address bar before hashchange runs.
      if (target !== requested || hash !== location.hash) return;
      pending = false;
      const from = i;
      if (from >= 0 && (from !== k || mode !== 'present')) liveOff(from);
      if (from !== k) {
        if (from >= 0) {
          cells[from].classList.remove('play');
          slides[from].querySelectorAll('[data-at][aria-hidden]').forEach(e => e.removeAttribute('aria-hidden'));
        }
        cells[k].classList.toggle('play', k > Math.max(0, from));
      }
      i = k; s = target.s;
      paint();
      // A direct jump gets the connection first. Only the winning destination
      // prepares its next eligible slide, including the first backup after G7.
      if (mode === 'present') {
        const n = adjacent(k);
        if (cells[n]) prepare(n);
      }
    }
    if (ready) ready.then(display); else display();
  }
  function next() {
    if (relay('next')) return;
    if (!started) started = Date.now();
    const {i, s} = requested;
    if ((mode === 'present' || isPresenter) && s < steps(i)) return show(i, s + 1);
    const k = adjacent(i);
    if (k < cells.length) show(k, 1);
  }
  function prev() {
    if (relay('prev')) return;
    const {i, s} = requested, reveals = mode === 'present' || isPresenter;
    if (reveals && s > 1) return show(i, s - 1);
    const k = adjacent(i, -1);
    if (k >= 0) show(k, reveals ? steps(k) : 1);
  }
  function setView(v) {
    mode = v;
    show(requested.i, requested.s);
  }
  function togglePath() {
    if (relay('path')) return;
    core = !core;
    if (allowed(requested.i)) show(requested.i, requested.s);
    else show(adjacent(requested.i), 1);
  }
  function fromHash(initial = false) {
    const m = /^#([A-Za-z0-9]+)(?:-(\d+))?$/.exec(location.hash);
    const k = m ? slides.findIndex(x => x.id === m[1]) : -1;
    if (k >= 0) show(k, m[2] ? +m[2] : 1, initial);
    else show(requested.i, requested.s, initial);
  }

  // Resolve relative commands in one window, so two quick presses from different
  // windows cannot both advance from the same slide. A standalone presenter can
  // still navigate locally if its opener is gone.
  function relay(command, position) {
    if (!isPresenter || !window.opener || window.opener.closed) return false;
    tell({command, ...position});
    return true;
  }
  function tell(msg) {
    msg.deck = 1; msg.core = core; msg.started = started;
    const to = isPresenter ? window.opener : peer;
    if (to && !to.closed) to.postMessage(msg, '*');
  }
  addEventListener('message', e => {
    const d = e.data; if (!d || d.deck !== 1) return;
    if (e.origin !== location.origin || !e.source) return;
    // After an audience reload the presenter still has its opener. Accept its
    // first command even if the clock has not sent the new handshake yet.
    if (!isPresenter && !peer && e.source.opener === window) peer = e.source;
    if (e.source !== (isPresenter ? window.opener : peer)) return;
    if (!isPresenter) {
      if (d.hello) tell({...requested});
      else if (d.command === 'next') next();
      else if (d.command === 'prev') prev();
      else if (d.command === 'path') togglePath();
      else if (d.command === 'jump') show(d.i, d.s);
      return;
    }
    if (d.started && !started) started = d.started;
    if (typeof d.core === 'boolean') core = d.core;
    if (typeof d.i === 'number') show(d.i, d.s, true);
  });
  function tick() {
    if (!clock) return;
    const fmt = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
    let plan = 0; for (let k = 0; k <= i; k++) if (allowed(k) && path(k) !== 'x') plan += +(slides[k].dataset.secs || 0);
    clock.querySelector('b').textContent = started ? fmt((Date.now() - started) / 1000) : '0:00';
    clock.querySelector('.plan i').textContent = fmt(plan);
  }

  function deckKey(e) {
    if (e.defaultPrevented || e.isComposing) return;
    if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'p') {
      e.preventDefault();
      if (!e.repeat) preparePrint().then(() => window.print());
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    const control = e.target.closest?.('a[href], button, input, select, textarea, summary, [role="slider"], [contenteditable="true"]');
    if (control && k !== 'Escape') {
      if (control.matches('input, select, textarea, [role="slider"], [contenteditable="true"]') ||
          k === 'Enter' || k === ' ') { typed = ''; return; }
    }
    if (!shortcuts.checked && /^[a-z0-9]$/i.test(k)) return;
    if (mode === 'read') {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(k)) return;
      const horizontalScroll = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      if (horizontalScroll && (k === 'ArrowLeft' || k === 'ArrowRight')) return;
    }
    if (/^\d$/.test(k)) { typed += k; return; }
    if (k === 'Enter' && typed) {                               // a number, then Enter: that slide of the run
      const n = +typed; typed = '';
      const hit = slides.findIndex(x => x.querySelector('.count') && +x.querySelector('.count').dataset.n === n);
      if (hit >= 0) show(hit, 1);
      return e.preventDefault();
    }
    typed = '';
    if (mode === 'overview' && (k === 'Enter' || k === ' ')) {
      setView('present');
      e.preventDefault();
      return;
    }
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter' || k === 'ArrowDown') next();
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace' || k === 'ArrowUp') prev();
    else if (k === 'Home') show(cells.findIndex((c, n) => allowed(n)), 1);
    else if (k === 'End') { let n = cells.length - 1; while (n > 0 && (path(n) === 'x' || !allowed(n))) n--; show(n, 1); }
    else if (k === 'o' || k === 'O') { if (!isPresenter) setView(mode === 'overview' ? 'present' : 'overview'); }
    else if (k === 'r' || k === 'R') { if (!isPresenter) setView(mode === 'read' ? 'present' : 'read'); }
    else if (k === 'Escape') { if (slides[i]?.classList.contains('is-live')) live(false); else if (!isPresenter) setView('present'); }
    else if (k === 'l' || k === 'L') { if (!isPresenter) live(); }
    else if (k === 'c' || k === 'C') togglePath();
    else if (k === 'm' || k === 'M') { body.classList.toggle('still'); }
    else if (k === 'f' || k === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => 0); }
    else if (k === 'p' || k === 'P') {
      if (isPresenter) return;
      const id = slides[requested.i].id + (requested.s > 1 ? '-' + requested.s : '');
      peer = window.open(location.pathname + '?presenter' + (core ? '' : '&full') + '#' + id, 'deck-presenter', 'width=1280,height=860');
    } else return;
    e.preventDefault();
  }
  addEventListener('keydown', deckKey);

  stage.addEventListener('focusin', e => {
    if (mode !== 'overview' || !e.target.matches('.overview-pick')) return;
    const k = cells.indexOf(e.target.closest('.cell'));
    if (k !== requested.i) show(k, 1);
  });
  stage.addEventListener('click', e => {
    if (e.target.closest('.retry')) return;
    if (e.target.closest('.livebtn')) return live();
    if (view() !== 'overview') return;
    const c = e.target.closest('.cell'); if (!c) return;
    mode = 'present';
    show(cells.indexOf(c), 1);
  });
  let tx = null;
  addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, {passive: true});
  addEventListener('touchend', e => {
    if (tx === null || view() !== 'present') return;
    const dx = e.changedTouches[0].clientX - tx; tx = null;
    if (dx < -50) next(); else if (dx > 50) prev();
  });
  let hudTimer = 0;
  addEventListener('mousemove', () => { if (!hud) return; hud.classList.add('show'); clearTimeout(hudTimer); hudTimer = setTimeout(() => hud.classList.remove('show'), 1800); });
  addEventListener('resize', fit);
  addEventListener('hashchange', () => fromHash());

  if (isPresenter) {
    let audience;
    function connect() {
      if (!window.opener || window.opener.closed) return;
      let deck;
      try { deck = window.opener.__deck; }
      catch { return; } // The audience tab has navigated to another origin.
      if (!deck || audience === deck) return;
      audience = deck;
      tell({hello: true});
    }
    connect();
    setInterval(() => { connect(); tick(); }, 500);
  }
  fit(); fromHash(true);
  window.__deck = {show, next, prev, setView, live, preparePrint, ids: slides.map(x => x.id), steps: slides.map((x, k) => steps(k)),
                   state: () => ({i, s, view: view(), requested: {...requested}, pending})};
})();
