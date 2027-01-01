(function () {
  'use strict';
  const Q = new URLSearchParams(location.search);
  const REDUCED = Q.has('reduced') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FROZEN = Q.has('frozen');
  window.__errors = [];
  addEventListener('error', e => window.__errors.push(String(e.message) + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno));

  const css = getComputedStyle(document.documentElement);
  const tok = name => css.getPropertyValue(name).trim();
  const theme = { stage: tok('--stage'), panel: tok('--panel'), border: tok('--border'), line: tok('--line'), below: tok('--below'), ink: tok('--ink'), muted: tok('--muted'), dim: tok('--dim'),
    fall1: tok('--fall-1'), fall: tok('--fall'), fall3: tok('--fall-3'), fallDeep: tok('--fall-deep'), rise3: tok('--rise-3'), rise: tok('--rise'), rise5: tok('--rise-5'), rise6: tok('--rise-6'), deep: tok('--deep'), zero: tok('--zero'),
    cursor: tok('--cursor'), context: tok('--context'), ice: tok('--ice') };

  const clock = { t: 0 };
  let dirty = true;
  const wakers = [];                                           // a stage sleeps while nothing moves and nothing has changed, and a touch wakes it
  const touch = () => { dirty = true; for (const f of wakers) f(); };
  const anims = [];

  // A value that moves from where it is to a target over d seconds of the clock.
  class Anim {
    constructor(v) { this.from = v; this.to = v; this.t0 = 0; this.d = 0; this.ease = Motion.ease.inOutCubic; anims.push(this); }
    set(to, d, ease) { this.from = this.get(); this.to = to; this.t0 = clock.t; this.d = REDUCED ? 0 : (d || 0); this.ease = ease || Motion.ease.inOutCubic; touch(); return this; }
    jump(to) { this.from = this.to = to; this.d = 0; touch(); return this; }
    get() { if (this.d <= 0 || clock.t >= this.t0 + this.d) return this.to; return this.from + (this.to - this.from) * this.ease(Math.max(0, (clock.t - this.t0) / this.d)); }
    get moving() { return this.d > 0 && clock.t < this.t0 + this.d; }
    end() { this.from = this.to; this.d = 0; }
  }

  // The camera looks at a point of the drawing's own plane (x right, y down) with a zoom k. A flight is the film's directed move.
  class Camera {
    constructor() { this.cur = { cx: 0, cy: 0, k: 1 }; this.fn = null; this.until = 0; this.target = null; this.ox = 0; this.oy = 0; anims.push(this); }
    centre(ox, oy) { this.ox = ox; this.oy = oy; }
    jump(c) { this.cur = { cx: c.cx, cy: c.cy, k: c.k }; this.fn = null; touch(); }
    fly(c, d) {
      if (REDUCED || !d) return this.jump(c);
      const a = this.now();
      this.fn = Motion.camera([{ t: clock.t, cx: a.cx, cy: -a.cy, k: a.k, ox: this.ox, oy: this.oy }, { t: clock.t + d, cx: c.cx, cy: -c.cy, k: c.k, ox: this.ox, oy: this.oy }], 2 * this.ox, 2 * this.oy);
      this.until = clock.t + d; this.target = { cx: c.cx, cy: c.cy, k: c.k }; touch();
    }
    now() {
      if (!this.fn) return this.cur;
      if (clock.t >= this.until) { this.cur = this.target; this.fn = null; return this.cur; }
      const q = this.fn(clock.t); return { cx: q.cx, cy: -q.cy, k: q.k };
    }
    get moving() { return !!this.fn && clock.t < this.until; }
    end() { if (this.fn) { this.cur = this.target; this.fn = null; } }
    to(c, x, y) { return [this.ox + (x - c.cx) * c.k, this.oy + (y - c.cy) * c.k]; }
    from(c, sx, sy) { return [c.cx + (sx - this.ox) / c.k, c.cy + (sy - this.oy) / c.k]; }
  }

  // The stage keeps the canvas at the size of its box in device pixels and redraws when the state or the clock has changed.
  function stage(canvas, draw, onsize) {
    const ctx = canvas.getContext('2d', { alpha: false });
    const st = { canvas, ctx, W: 0, H: 0, dpr: 1 };
    function size() {
      const r = canvas.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      const W = Math.max(1, r.width), H = Math.max(1, r.height);
      if (W !== st.W || H !== st.H || dpr !== st.dpr) {
        st.W = W; st.H = H; st.dpr = dpr; canvas.width = Math.ceil(W * dpr); canvas.height = Math.ceil(H * dpr);      // round 8: never smaller than its box (see nothing-to-declare.js)
        if (onsize) onsize(st); touch();
      }
    }
    function render() {
      size();
      // round 8: the ground is painted over the whole canvas in its own pixels, so that no column at the edge can keep an earlier frame
      // where the screen's ratio is a fraction (the fault found on Nothing to Declare on 4 December)
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = theme.stage; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, st.W, st.H); ctx.clip();
      draw(st, clock.t);
      ctx.restore();
      dirty = false;
    }
    let last = null, running = false;
    function frame(now) {
      const moving = anims.some(a => a.moving);
      if (!FROZEN && moving && last != null) clock.t += Math.min(0.05, (now - last) / 1000);
      last = now;
      if (moving || dirty) render();
      if (dirty || anims.some(a => a.moving)) requestAnimationFrame(frame); else { running = false; last = null; }      // no frame is asked for while the page is still
    }
    const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
    wakers.push(wake);
    new ResizeObserver(() => { size(); touch(); }).observe(canvas);
    st.render = render; st.touch = touch;
    wake();
    return st;
  }

  // ---- drawing and wording helpers
  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  function mix(a, b, u) { const p = hex(a), q = hex(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',') + ')'; }
  function text(ctx, str, x, y, o) {
    o = o || {}; const size = o.size || 12;
    ctx.save(); ctx.font = (o.weight || 500) + ' ' + size + 'px ' + Motion.family; ctx.fillStyle = o.color || theme.muted; ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.baseline || 'alphabetic';
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    if ('letterSpacing' in ctx) ctx.letterSpacing = (o.caps ? 0.08 * size : 0) + 'px';
    ctx.fillText(o.caps ? String(str).toUpperCase() : str, x, y); ctx.restore();
  }
  function width(ctx, str, size, weight, caps) {
    ctx.save(); ctx.font = (weight || 500) + ' ' + size + 'px ' + Motion.family; if ('letterSpacing' in ctx) ctx.letterSpacing = (caps ? 0.08 * size : 0) + 'px';
    const w = ctx.measureText(caps ? String(str).toUpperCase() : str).width; ctx.restore(); return w;
  }
  function fit(ctx, str, max, size, weight, caps) {          // the string, cut with an ellipsis where it would pass max pixels
    if (width(ctx, str, size, weight, caps) <= max) return str;
    let s = str; while (s.length > 1 && width(ctx, s + '…', size, weight, caps) > max) s = s.slice(0, -1);
    return s.replace(/[\s,;:]+$/, '') + '…';
  }
  const nf = (d) => new Intl.NumberFormat('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const n0 = nf(0), n1 = nf(1), n2 = nf(2);
  const minus = s => s.replace('-', '−');
  function rub(bn, signed) {            // an amount held in billion 2021 rubles, in words a reader expects
    const a = Math.abs(bn), sign = signed ? (bn > 0 ? '+' : bn < 0 ? '−' : '') : (bn < 0 ? '−' : '');
    if (a >= 1000) return sign + n2.format(a / 1000) + ' trillion';
    if (a >= 100) return sign + n0.format(a) + ' billion';
    if (a >= 1) return sign + n1.format(a) + ' billion';
    return sign + n0.format(a * 1000) + ' million';
  }
  const pts = (v, signed) => (signed && v > 0 ? '+' : '') + minus(n1.format(v));
  // A firm whose activity code in the record is not of the form NN.NN (a broader code, or none) has no four-digit class.
  const NOCLASS = '__UNCLASSIFIED__';
  const title = c => (window.CH3.titles[c] || (c === NOCLASS ? 'No four-digit industry code' : 'Industry ' + c));
  const division = d => { if (d === '__') return 'A broader activity code in the record, or none'; const q = window.CH3.divisions[d]; return q ? q.name : d; };

  // The name of a combined line, from the names of its members: "Other recorded ownership or dissolved". A member whose own name
  // has an "or" or an "and" is set off by a comma, and three or more members are a list.
  function joinNames(list) {
    const t = list.length <= 1 ? (list[0] || '') : list.length === 2 ? list[0] + (/ (or|and) /.test(' ' + list[0] + ' ' + list[1] + ' ') ? ', or ' : ' or ') + list[1] : list.slice(0, -1).join(', ') + ', or ' + list[list.length - 1];
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  // A small tile that follows the pointer inside the stage.
  function tile(el, host) {
    return {
      show(html, x, y) {
        el.innerHTML = html; el.hidden = false;
        const r = host.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
        el.style.left = Math.max(6, Math.min(r.width - w - 6, x + 16)) + 'px'; el.style.top = Math.max(6, Math.min(r.height - h - 6, y + 16)) + 'px';
      },
      hide() { el.hidden = true; },
    };
  }

  // A search box with its own list, in the form of the Atlas's FIND (site/atlas/js/explorer-app.js, renderFind): the list opens under
  // the field, holds every item until something is typed and then the matches, names that begin with the text first. Arrow keys
  // move, Enter picks, Escape closes the list and then clears the text. o: { input, list, items: [{ id, name, meta }], onPick, empty }.
  function combo(o) {
    const input = o.input, list = o.list; let shown = [], active = -1, open = false;
    // A search with no matches has a status message and a closed listbox.
    const notice = input.parentElement.querySelector('.find-note') || document.createElement('div');
    notice.className = 'find-note';
    notice.setAttribute('role', 'status');
    list.after(notice);
    const norm = s => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const keyed = o.items.map(it => ({ it, n: norm(it.name), m: norm(it.meta || '') }));
    function match(text) {
      const q = norm(text).trim(); if (!q) return keyed.map(k => k.it);
      const a = [], b = [], c = [];
      for (const k of keyed) { const i = k.n.indexOf(q); if (i === 0) a.push(k.it); else if (i > 0) b.push(k.it); else if (k.m.indexOf(q) >= 0) c.push(k.it); }
      return a.concat(b, c);
    }
    function render() {
      list.innerHTML = open && shown.length ? shown.map((it, j) => '<button type="button" tabindex="-1" role="option" class="fo' + (j === active ? ' on' : '') + '" id="' + list.id + '-' + j + '" data-j="' + j + '" aria-selected="' + (j === active) + '">' + esc(it.name) + (it.meta ? '<span class="fm">' + esc(it.meta) + '</span>' : '') + '</button>').join('')
        : '';
      const message = open && !shown.length && input.value.trim().length >= 2 ? o.empty || 'Nothing by that name' : '';
      if (notice.textContent !== message) notice.textContent = message;
      const on = !!list.innerHTML; list.hidden = !on; input.setAttribute('aria-expanded', String(on));
      if (on && active >= 0) {
        input.setAttribute('aria-activedescendant', list.id + '-' + active); const el = document.getElementById(list.id + '-' + active);
        if (el) { const t = el.offsetTop, b = t + el.offsetHeight; if (t < list.scrollTop) list.scrollTop = t; else if (b > list.scrollTop + list.clientHeight) list.scrollTop = b - list.clientHeight; }
      } else input.removeAttribute('aria-activedescendant');
    }
    const close = () => { open = false; shown = []; active = -1; render(); };
    close();
    const show = () => { open = true; shown = match(input.value); active = input.value.trim() && shown.length ? 0 : -1; render(); };
    // The keyboard follows the selected industry to Back. Returning to Find leaves the list closed.
    function pick(it, keyboard = false) {
      input.value = it.name; close();
      if (!keyboard) input.blur();
      o.onPick(it.id);
      if (keyboard) document.getElementById('back').focus();
    }
    function restore() {
      input.removeEventListener('focus', show);
      input.focus();
      input.addEventListener('focus', show);
    }
    input.addEventListener('input', show); input.addEventListener('focus', show); input.addEventListener('click', () => { if (!open) show(); });
    input.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { if (!open) show(); const n = shown.length; if (!n) return; ev.preventDefault(); active = active < 0 ? (ev.key === 'ArrowDown' ? 0 : n - 1) : (active + (ev.key === 'ArrowDown' ? 1 : n - 1)) % n; render(); }
      else if (ev.key === 'Enter') { ev.preventDefault(); if (active >= 0 && shown[active]) pick(shown[active], true); }
      else if (ev.key === 'Escape') { if (open) { ev.preventDefault(); close(); } else if (input.value) { ev.preventDefault(); input.value = ''; } }      // the list first, then the text
    });
    list.addEventListener('pointerdown', ev => ev.preventDefault());      // the field keeps the focus, so the list stays until the choice lands
    list.addEventListener('click', ev => { const b = ev.target.closest('.fo[data-j]'); if (b) pick(shown[+b.dataset.j]); });
    input.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== input) close(); }, 0));
    return { close, restore, clear() { input.value = ''; close(); }, open: () => { input.focus(); show(); }, count: () => shown.length, pick: id => { const k = keyed.find(q => q.it.id === id); if (k) pick(k.it); } };
  }

  // What a capture may do: read the state, set it, move the clock, finish every move.
  function expose(api) {
    window.__sketch = Object.assign({
      advance(sec) { clock.t += sec; touch(); return clock.t; },
      settle() { anims.forEach(a => a.end()); touch(); return true; },
      clock: () => clock.t, errors: () => window.__errors,
    }, api || {});
  }

  window.Sketch = { Q, REDUCED, FROZEN, theme, clock, Anim, Camera, stage, touch, mix, text, width, fit, rub, pts, n0, n1, n2, minus, title, division, NOCLASS, joinNames, tile, combo, expose };
})();
