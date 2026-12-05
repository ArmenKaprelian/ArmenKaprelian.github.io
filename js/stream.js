/* The home page's data stream. Rows of figures from the atlas's series (js/stream-data.js, generated) drift slowly
   leftward over the image panel, dimmed so the image stays visible. The pointer has no effect on it (the green reading
   under the pointer of 29 October 2026 was removed on the author's request of 30 October 2026). One canvas at about 30
   frames a second, paused while the panel is off screen or the tab is hidden. Under reduced motion it draws one still
   frame and runs no loop. Only what shows is drawn: a row behind the photo (which has no transparency) is skipped, or
   drawn only left of the photo where the photo is narrower than the panel; a row's text is drawn into its strip the first
   time the row shows. The rows are laid out once, after the font loads, and a resize only adds rows. */
(function () {
  const panel = document.querySelector('.visual');
  const canvas = panel && panel.querySelector('canvas.stream');
  const photo = panel && panel.querySelector('.photo');
  const ITEMS = window.STREAM_ITEMS || [];
  if (!canvas || !ITEMS.length) return;

  const ctx = canvas.getContext('2d');
  const root = getComputedStyle(document.documentElement);
  const INK = root.getPropertyValue('--ink').trim() || '#ECEEF1';
  const SIZE = 11, PITCH = 22, TRACK = 0.88;            // 11 px Geist Mono, rows 22 px apart, 8 percent tracking
  const FONT = `500 ${SIZE}px "Geist Mono", monospace`;
  const GAP = 34, MARK = 8;                              // the space between items and the mark in it
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  let W = 0, H = 0, dpr = 1, rows = [], raf = 0, last = 0, onScreen = true, ready = false;
  let coverTop = Infinity, coverLeft = 0;                // the photo's top and left edges in the panel
  const t0 = performance.now();

  // A seeded generator, so the stream is laid out the same way on every load.
  let seed = 20261028;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const meter = document.createElement('canvas').getContext('2d');
  function setFont(g) { g.font = FONT; if ('letterSpacing' in g) g.letterSpacing = TRACK + 'px'; }

  // The next row: six items in a seeded order, their widths and starts, and the row's own drift and strength.
  function addRow() {
    const order = ITEMS.map(s => [rnd(), s]).sort((a, b) => a[0] - b[0]).map(p => p[1]).slice(0, 6);
    setFont(meter);
    const widths = order.map(s => Math.ceil(meter.measureText(s).width));
    const starts = []; let w = 0;
    for (const v of widths) { starts.push(w); w += v + GAP; }
    const row = {
      y: PITCH / 2 + 4 + rows.length * PITCH, order, widths, starts, w, ink: null,
      off: rnd() * w,
      speed: 6 + rnd() * 12,          // px per second
      alpha: 0.07 + rnd() * 0.11,     // resting strength: dim, so the image shows through
    };
    rnd();                            // a draw kept from the removed pointer effects, so every later row's seeded order, drift and strength stay the same
    rows.push(row);
  }

  // One row's text drawn once into an offscreen strip in one colour, items separated by the atlas mark.
  function strip(r, colour) {
    const c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = Math.ceil(r.w * dpr); c.height = Math.ceil(PITCH * dpr);
    g.scale(dpr, dpr); setFont(g);
    g.fillStyle = colour; g.strokeStyle = colour; g.textBaseline = 'middle'; g.lineWidth = 1.2;
    let x = 0;
    r.order.forEach((s, i) => {
      g.fillText(s, x, PITCH / 2);
      x += r.widths[i];
      const mx = x + (GAP - MARK) / 2, my = PITCH / 2 - MARK / 2, a = 2.2;   // the mark: four corner brackets and a dot
      g.beginPath();
      g.moveTo(mx, my + a); g.lineTo(mx, my); g.lineTo(mx + a, my);
      g.moveTo(mx + MARK - a, my); g.lineTo(mx + MARK, my); g.lineTo(mx + MARK, my + a);
      g.moveTo(mx + MARK, my + MARK - a); g.lineTo(mx + MARK, my + MARK); g.lineTo(mx + MARK - a, my + MARK);
      g.moveTo(mx + a, my + MARK); g.lineTo(mx, my + MARK); g.lineTo(mx, my + MARK - a);
      g.stroke(); g.fillRect(mx + MARK / 2 - 1, my + MARK / 2 - 1, 2, 2);
      x += GAP;
    });
    return c;
  }

  function build() {
    const r = panel.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height);
    const d = Math.min(window.devicePixelRatio || 1, 2);
    if (d !== dpr) { dpr = d; for (const row of rows) row.ink = null; }   // strips are drawn at the screen's density
    canvas.width = Math.ceil(W * dpr); canvas.height = Math.ceil(H * dpr);
    while (PITCH / 2 + 4 + rows.length * PITCH < H) addRow();
    const p = photo && photo.getBoundingClientRect();
    coverTop = p && p.height ? p.top - r.top : Infinity; coverLeft = p ? p.left - r.left : 0;
  }

  const shiftOf = (r, t) => -(r.off + r.speed * (reduce.matches ? 0 : t));   // the row's drift, unwrapped

  function draw(now) {
    const t = (now - t0) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const r of rows) {
      if (r.y >= H) break;
      const top = r.y - PITCH / 2;
      const end = top >= coverTop ? coverLeft : W;       // behind the photo, only what lies left of it
      if (end <= 0) continue;
      if (!r.ink) r.ink = strip(r, INK);
      ctx.globalAlpha = r.alpha;
      for (let xx = shiftOf(r, t) % r.w; xx < end; xx += r.w) ctx.drawImage(r.ink, xx, top, r.w, PITCH);
    }
    ctx.globalAlpha = 1;
  }
  const frame = () => { if (ready) draw(performance.now()); };

  function loop(now) {
    raf = 0;
    if (!onScreen || document.hidden || reduce.matches) return;
    if (now - last >= 33) { last = now; draw(now); }
    raf = requestAnimationFrame(loop);
  }
  function start() { if (ready && !raf && !reduce.matches) raf = requestAnimationFrame(loop); }

  document.addEventListener('visibilitychange', start);
  new IntersectionObserver(es => { onScreen = es[0].isIntersecting; start(); }).observe(panel);
  const ro = new ResizeObserver(() => { if (ready) { build(); frame(); } });
  ro.observe(panel); if (photo) ro.observe(photo);
  reduce.addEventListener('change', () => { frame(); start(); });

  // The rows are measured in Geist Mono, so nothing is laid out before the font is in.
  document.fonts.load(FONT).finally(() => { ready = true; build(); frame(); start(); });
})();
