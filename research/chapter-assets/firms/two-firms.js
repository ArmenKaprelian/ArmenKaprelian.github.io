/* The film's two firms in the Research charts. The form the author approved on 4 December 2026 (items A14 to A18).

   The rule. A firm is one small disc in its own tone: Aeroflot the list red, the dental practice the ink. Solid with
   a statement for that year, hollow with none, absent where the chart does not count the firm. A chart's own cells
   (the dot flow's square, the recovery grid's square) keep their shape and take the tone. The firm's name stands at
   its mark, once per figure, tied to the mark by a hairline in the firm's tone (the thread). ", among n" follows the
   name where the chart's data, its page, or the pass's file holds n.

   By chart:
     size, state-related firms   a disc at every year on the firm's group line, the name with ", among n" on a
                                 hairline at the firm's last disc (the ownership panel carries the names)
     dot flow                    the square in the firm's tone, a thread up between the columns, the name with
                                 ", among n" above the pile. The name travels with the square
     scatter                     a disc at the centre of the industry's circle, the name on a hairline, and the record
                                 of thirteen discs (2013 to 2025) under the hairline
     recovery grid               the square in the firm's tone, a thread down between the squares, the name with
                                 ", among n" and the record on a plate under the rows of medians. In a year the firm
                                 has its own statement with a sales figure, the disc and the name stand after the label
                                 of the first row of medians, the group it is counted in (Aeroflot in 2023 and 2024)
     firms followed, industries  the disc and the name after the row's label
     national sales              one line, the two names each behind its disc, just above the start of the opening-
                                 year bar of all other firms

   Where room is short the form gives way in this order: the record, then ", among n", then "dental practice" for
   "a Moscow dental practice". A mark never stands without a name: where a name finds no room in a plot, one line
   directly under the plot carries each firm's disc and name, and where even that line has no room the chart shows
   neither. A plot or a stage narrower than 520 px (the scatter and the dot flow on a phone) always takes that line,
   so that nothing moves between its states. On the two charts by year, where the years stand closer than 18 px,
   one disc at the selected year takes the place of a disc at every year, and the name carries the record if it fits.

   What a name may move. Nothing, with one exception: after a row's label in firms followed the name is in the
   line, widens the labels' column, and may take up to a quarter of the bars' track (no row gains a line). In the
   table of industries the name is set out of its cell's flow, so that no column moves. Above the bar of national
   sales and inside the drawings it takes no room. The line under a plot adds its own height.

   The year charts, industry scatter and dot flow supply their frame directly. The other charts
   keep their own controls and notify the layer through those controls' rendered states. */
(function () {
  'use strict';
  if (!document.documentElement.hasAttribute('data-two-firms')) return;
  var E = window.Edition;
  var dataUrl = new URL('two-firms.json', document.currentScript.src);
  var D, dataPromise, jobs = [];
  var TONE = { a: '#E31A1C', b: '#ECEEF1' }, STAGE = '#03060E';
  var NAME = { a: 'Aeroflot', b: 'dental practice' };                      // beside a mark
  var FIRST = { a: 'Aeroflot', b: 'a Moscow dental practice' };            // at the first named mark on a page
  var SUBJECT = { a: 'Aeroflot', b: 'The dental practice' };               // at the head of a sentence
  var ORDER = ['a', 'b'], SIDE = { a: -1, b: 1 };                           // on a year chart Aeroflot stands left of the year, the dental practice right
  var NARROW = 520;      // a plot or a stage narrower than this (the dot flow's own narrow layout begins here) names the firms in a line under it

  // ---- the data --------------------------------------------------------------------------------------------------
  function yi(y) { return D.years.indexOf(+y); }
  function has(f, y) { var i = yi(y); return i < 0 || f.statement[i] == null ? null : f.statement[i] === 1; }      // true, false, or null where the firm is not counted
  function at(list, y) { var i = yi(y); return i < 0 || !list ? null : list[i]; }
  function statement(yes, y) { return (yes ? 'a' : 'no') + ' statement for ' + y; }
  function count(v) { return v == null || v === '' ? null : typeof v === 'number' ? v.toLocaleString('en-US') : String(v); }
  function lower(s) { return s.charAt(0).toLowerCase() + s.slice(1); }

  // ---- reading a chart's state -------------------------------------------------------------------------------------
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function checked(fig, set) { var b = fig.querySelector('[role=radio][data-set="' + set + '"][aria-checked="true"]'); return b ? b.dataset.v : null; }
  function tall(n) { return Math.round(n.getBoundingClientRect().height * 2); }
  function whenReady(fig, fn) {
    if (fig.dataset.ready === '1') return fn();
    var mo = new MutationObserver(function () { if (fig.dataset.ready === '1') { mo.disconnect(); fn(); } });
    mo.observe(fig, { attributes: true, attributeFilter: ['data-ready'] });
  }
  // A job is one chart's marks: update() reads the chart's state again.
  function watch(job, root, texts) {
    function mine(t) { t = t && t.nodeType === 1 ? t : t && t.parentNode; return !t || !!t.closest('.tf2, .tf2-layer, .tf2-flow, .tf2-rec, .tf2-sr, .tf2-say'); }
    var mo = new MutationObserver(function (list) { for (var i = 0; i < list.length; i++) if (!mine(list[i].target)) { job.update(); return; } });      // its own changes are not a reason to draw again
    mo.observe(root, { subtree: true, attributes: true, attributeFilter: ['aria-checked', 'aria-pressed', 'hidden'] });
    (texts || []).forEach(function (n) { if (n) mo.observe(n, { childList: true, characterData: true, subtree: true }); });
    var ro = null, frame = 0;
    if ('ResizeObserver' in window) {
      ro = new ResizeObserver(function () { cancelAnimationFrame(frame); frame = requestAnimationFrame(function () { job.update(); }); });
      ro.observe(root);
    }
    jobs.push(job);
    job.update();
  }
  // What a screen reader hears for a drawing: one line under the figure, not shown.
  function heard(fig) { var p = fig.querySelector('.tf2-sr'); if (!p) { p = el('p', 'tf2-sr'); fig.appendChild(p); } return p; }

  // ---- a disc and a name in running text: after a row's label, above a bar, in the line under a plot ----------------
  function tag(k) {
    var t = el('span', 'tf2 tf2-tag'), m = el('i', 'tf2-m'), n = el('span', 'tf2-n');
    t.dataset.firm = k; t.setAttribute('role', 'img'); m.dataset.firm = k;
    m.setAttribute('aria-hidden', 'true'); n.setAttribute('aria-hidden', 'true');
    t.appendChild(m); t.appendChild(n);
    return t;
  }
  function setTag(t, o) {            // o: solid, name, say
    t.querySelector('.tf2-m').dataset.on = o.solid ? '1' : '0';
    t.querySelector('.tf2-n').textContent = o.name;
    t.title = o.say; t.setAttribute('aria-label', o.say);
  }
  // Tags in a chart of rows are kept only if no row gains a line and the bars keep three quarters of their track.
  // Otherwise the chart shows neither mark nor name.
  function fitTags(tags, guard, track) {
    if (!tags.length) return false;
    tags.forEach(function (t) { t.hidden = true; });
    var h = guard(), w = track ? track.getBoundingClientRect().width : 0;
    tags.forEach(function (t) { t.hidden = false; });
    var fits = guard() === h && (!track || track.getBoundingClientRect().width >= 0.75 * w - 0.5);
    if (!fits) tags.forEach(function (t) { t.hidden = true; });
    return fits;
  }
  // The last resort for a plot whose names find no room inside it: one line directly under the plot with each firm's
  // disc and name (a square where the chart's own marks are squares). It is kept only where it stays on one line.
  // firms: [{ k, solid, say }], or nothing to take it away.
  function under(plot, firms, square) {
    var line = plot.parentNode.querySelector(':scope > .tf2-under');
    if (!firms || !firms.length) { if (line) line.remove(); return false; }
    if (!line) { line = el('div', 'tf2 tf2-under' + (square ? ' tf2-sq' : '')); plot.insertAdjacentElement('afterend', line); }
    while (line.firstChild) line.removeChild(line.firstChild);
    firms.forEach(function (f) { var t = tag(f.k); setTag(t, { solid: f.solid, name: NAME[f.k], say: f.say }); line.appendChild(t); });
    // Lettering of the plot that hangs below it (the counts under the dot flow's piles on a phone) keeps 4 px clear.
    var z = line.currentCSSZoom || 1, foot = plot.getBoundingClientRect().bottom, low = foot;
    [].forEach.call(plot.querySelectorAll('.pile'), function (e) { low = Math.max(low, e.getBoundingClientRect().bottom); });
    line.style.marginTop = (4 + (low - foot) / z).toFixed(1) + 'px';
    if (line.scrollWidth > line.clientWidth + 0.5) { line.remove(); return false; }
    return true;
  }

  // ---- marks and names inside a drawing (SVG) ------------------------------------------------------------------------
  // A disc 7 across, with a rim in the page's ground so that it reads on a line.
  function svgMark(g, x, y, k, solid, across, rim, data) {
    var tone = TONE[k], s = across || 7, r = rim == null ? 1.5 : rim, lw = Math.max(1, s * 0.21), n;
    if (r) E.svg('circle', { cx: x, cy: y, r: s / 2 + r, fill: STAGE }, g);
    n = solid ? E.svg('circle', { cx: x, cy: y, r: s / 2, fill: tone }, g)
      : E.svg('circle', { cx: x, cy: y, r: s / 2 - lw / 2, fill: STAGE, stroke: tone, 'stroke-width': lw }, g);
    n.setAttribute('class', 'tf2-m'); n.setAttribute('data-firm', k); n.setAttribute('data-on', solid ? '1' : '0');
    for (var a in data) n.setAttribute('data-' + a, data[a]);
    return n;
  }
  // The record: thirteen discs, 2013 to 2025, from x at the height cy, on one hairline. Returns its width.
  function svgStrip(g, k, x, cy, u) {
    var st = D.firms[k].statement, sz = 6 * u, gap = 2.5 * u, sg = E.svg('g', { 'class': 'tf2-strip', 'data-firm': k }, g);
    E.svg('line', { x1: x + sz / 2, x2: x + 12 * (sz + gap) + sz / 2, y1: cy, y2: cy, stroke: TONE[k], 'stroke-width': u }, sg);
    st.forEach(function (v, j) { if (v != null) svgMark(sg, x + j * (sz + gap) + sz / 2, cy, k, v === 1, sz, 0, { 'record-year': D.years[j] }); });
    return 13 * sz + 12 * gap;
  }
  // A name: the name, ", among n", and the record, drawn from (0, 0) on the name's base line. The record follows on
  // the same line, or (strip: 'below') stands under the hairline the name sits on, left-aligned with the name. u is the
  // size of a layout pixel in the drawing's units (1 unless the drawing is scaled). plate: a flat rectangle in the
  // page's ground under the name, so that nothing drawn beneath shows through it. Returns the group, its width, its box.
  function svgLabel(parent, k, o) {
    var u = o.unit || 1, g = E.svg('g', { 'class': 'tf2-label', 'data-firm': k }, parent), t = E.svg('text', { 'class': 'tf2-t' }, g);
    E.svg('tspan', { 'class': 'tf2-n' }, t, o.name);
    if (o.of) E.svg('tspan', { 'class': 'tf2-of' }, t, ', among ' + o.of);
    if (u !== 1) t.style.fontSize = (parseFloat(getComputedStyle(t).fontSize) * u) + 'px';
    var fs = parseFloat(getComputedStyle(t).fontSize), w = t.getBBox().width, depth = 0, pad = (o.platePad == null ? 4 : o.platePad) * u;
    if (o.strip === 'below') { w = Math.max(w, svgStrip(g, k, 0, 11 * u, u)); depth = 15.5 * u; }
    else if (o.strip) w = w + 9 * u + svgStrip(g, k, w + 9 * u, -fs * 0.3, u);
    var box = { x0: -pad, y0: -fs * 1.06, x1: w + pad, y1: Math.max(fs * 0.34, depth) };      // the whole of the letters' box, so that a plate hides whatever runs beneath the name
    var plate = o.plate ? g.insertBefore(E.svg('rect', { 'class': 'tf2-plate', x: box.x0, y: box.y0, width: box.x1 - box.x0, height: box.y1 - box.y0, fill: STAGE }), t) : null;
    return { g: g, w: w, fs: fs, H: fs * 1.18, box: box, plate: plate, depth: depth, of: !!o.of, strip: !!o.strip, name: o.name,
      at: function (x, y) { g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')'); } };
  }
  function thread(g, k, d, u) { return E.svg('path', { 'class': 'tf2-thread', 'data-firm': k, d: d, fill: 'none', stroke: TONE[k], 'stroke-width': u || 1 }, g); }

  // ---- geometry ---------------------------------------------------------------------------------------------------
  function grow(b, p) { return { x0: b.x0 - p, y0: b.y0 - p, x1: b.x1 + p, y1: b.y1 + p }; }
  function boxBox(a, b) { return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0; }
  function segBox(s, b) {             // does the segment [x1, y1, x2, y2] enter the box? (Liang and Barsky)
    var t0 = 0, t1 = 1, dx = s[2] - s[0], dy = s[3] - s[1], p = [-dx, dx, -dy, dy], q = [s[0] - b.x0, b.x1 - s[0], s[1] - b.y0, b.y1 - s[1]];
    for (var i = 0; i < 4; i++) {
      if (p[i] === 0) { if (q[i] < 0) return false; continue; }
      var r = q[i] / p[i];
      if (p[i] < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return true;
  }
  function circleBox(c, b, pad) { var x = Math.max(b.x0, Math.min(c[0], b.x1)), y = Math.max(b.y0, Math.min(c[1], b.y1)); return Math.hypot(c[0] - x, c[1] - y) < c[2] + (pad || 0); }

  // ---- charts by year with a line for each group: the size chart and the state-related chart -------------------------
  // cfg: named(plot), hidden(), series(plot) -> [group], value(group, year, plot), group(k, year, plot), n(k, year, plot),
  //      say(k, year, plot)
  function yearChart(fig, cfg) {
    var plots = [].slice.call(fig.querySelectorAll('.plot')), sr = heard(fig);
    function draw(plot) {
      var det = plot.firmFrame;
      if (!det || !det.f) return;
      var f = det.f, g = det.g, year = det.year, svg = plot.querySelector('svg');
      [].forEach.call(g.querySelectorAll('.tf2-layer'), function (n) { n.remove(); });
      [].forEach.call(svg.querySelectorAll('.tf2-names'), function (n) { n.remove(); });
      plot.firmLayout = { under: false, neither: false };
      if (cfg.hidden()) {
        under(plot, null);
        sr.textContent = '';
        return;
      }
      if (!cfg.named(plot) && plots.some(function (p) { return cfg.named(p) && p.firmLayout && p.firmLayout.neither; })) { plot.firmLayout.neither = true; return; }      // no disc where the figure has no name for it
      var layer = E.svg('g', { 'class': 'tf2-layer', 'aria-hidden': 'true', 'pointer-events': 'none' }, g);
      // a disc at every year, or, where the years stand closer than 18 px, one at the selected year
      var mode = f.pitch < 18 ? 'one' : 'all', d = E.clamp(f.pitch * 0.24, 4.5, 10), series = cfg.series(plot);
      var across = E.clamp(f.pitch * 0.24, 5, 7);
      var dSel = Math.max(d, 4.5 + 0.75 + across / 2 + 1.5 + 0.5);      // at the selected year the two stand clear of the chart's own square
      function val(grp, y) { var v = cfg.value(grp, y, plot); return v == null ? null : f.y(v); }
      // where a group's line passes at x, near the year y of the panel p
      function lineY(grp, y, x, p) {
        var y0 = val(grp, y), x0 = f.x(y), i = p.years.indexOf(y), side = x < x0 ? -1 : 1, n = p.years[i + side], yn = n == null ? null : val(grp, n);
        if (yn == null) { n = p.years[i - side]; yn = n == null ? null : val(grp, n); }
        return yn == null ? y0 : y0 + (x - x0) * (yn - y0) / (f.x(n) - x0);
      }
      // every line of the chart, for a name to keep clear of
      var segs = [];
      f.panels.forEach(function (p) {
        series.forEach(function (grp) {
          for (var i = 1; i < p.years.length; i++) { var a = val(grp, p.years[i - 1]), b = val(grp, p.years[i]); if (a != null && b != null) { var s = [f.x(p.years[i - 1]), a, f.x(p.years[i]), b]; s.grp = grp; segs.push(s); } }
        });
      });
      var all = {}, joins = E.svg('g', {}, layer), dots = E.svg('g', {}, layer);
      ORDER.forEach(function (k) {
        var firm = D.firms[k], ms = [];
        f.panels.forEach(function (p, pi) {
          p.years.forEach(function (y) {
            if (mode === 'one' && y !== year) return;
            var grp = cfg.group(k, y, plot), s = has(firm, y);
            if (grp == null || s == null || series.indexOf(grp) < 0 || val(grp, y) == null) return;
            var x = f.x(y) + SIDE[k] * (y === year ? dSel : d);
            ms.push({ k: k, year: y, x: x, y: lineY(grp, y, x, p), solid: s, grp: grp, panel: pi });
          });
        });
        ms.forEach(function (m, i) {       // a hairline where the firm changes group from one year to the next
          var b = ms[i + 1];
          if (b && b.panel === m.panel && b.year === m.year + 1 && b.grp !== m.grp) E.svg('line', { 'class': 'tf2-join', 'data-firm': k, x1: m.x, y1: m.y, x2: b.x, y2: b.y, stroke: TONE[k], 'stroke-width': 1 }, joins);
        });
        ms.forEach(function (m) { svgMark(dots, m.x, m.y, k, m.solid, across, null, { year: m.year, group: m.grp }); });
        all[k] = ms;
      });
      var said = [];
      ORDER.forEach(function (k) { var s = cfg.say(k, year, plot); if (s) said.push(s); });
      if (cfg.named(plot)) sr.textContent = said.join(' ');
      if (!cfg.named(plot)) return;
      // The names, with their hairlines and threads, are drawn above the guide of the selected year (the chart draws it
      // after its data) and below the surface that takes the pointer. The discs on the lines stay with the data.
      var names = E.svg('g', { 'class': 'tf2-layer tf2-names', 'aria-hidden': 'true', 'pointer-events': 'none' });
      svg.insertBefore(names, svg.querySelector('rect.hit'));
      var eras = [].map.call(plot.querySelectorAll('svg text.era'), function (t) { var b = t.getBBox(); return { x0: b.x, y0: b.y, x1: b.x + b.width, y1: b.y + b.height }; });
      var markBoxes = [];
      ORDER.forEach(function (k) { all[k].forEach(function (m) { markBoxes.push({ x0: m.x - 5, y0: m.y - 5, x1: m.x + 5, y1: m.y + 5, m: m }); }); });
      var taken = [], threads = [], grid = [];
      [].forEach.call(plot.querySelectorAll('svg > g:first-of-type > line'), function (l) { var y = +l.getAttribute('y1'); if (y === +l.getAttribute('y2') && grid.indexOf(y) < 0) grid.push(y); });
      function onGrid(box) { for (var i = 0; i < grid.length; i++) if (grid[i] > box.y0 - 1 && grid[i] < box.y1 + 3.5) return true; return false; }      // a grid line through the name's plate, or just under it
      // A name's box is its plate's box. It keeps 6 px from every line, so that the chart's own square at the selected
      // year (9 px across, with a rim) can stand on any line in any year without reaching a name.
      function blocked(box, own) {
        var b6 = grow(box, 6), b4 = grow(box, 4), b2 = grow(box, 2.5), i;
        if (onGrid(box)) return true;
        for (i = 0; i < segs.length; i++) if (segBox(segs[i], b6)) return true;
        for (i = 0; i < markBoxes.length; i++) if (markBoxes[i].m !== own && boxBox(markBoxes[i], b2)) return true;
        for (i = 0; i < taken.length; i++) if (boxBox(taken[i], b2)) return true;
        for (i = 0; i < eras.length; i++) if (boxBox(eras[i], b4)) return true;
        for (i = 0; i < threads.length; i++) if (segBox(threads[i], b2)) return true;
        return false;
      }
      // the nearest free place for a box of w by h to a point, tried from the plot's right edge leftward, row by row
      function inPanel(bx) { return f.panels.some(function (p) { return bx.x0 >= p.x0 - 1 && bx.x1 <= p.x1 + 1; }); }
      function freeSpot(w, h, tgt) {
        var spot = null, x, y, c, bx;
        for (y = f.y1 + 4; y + h <= f.y0 - 4; y += 3) {
          for (x = f.W - f.m.r - 2; x - w >= f.m.l + 4; x -= 6) {
            bx = { x0: x - w, x1: x, y0: y, y1: y + h };
            if (!inPanel(bx) || blocked(bx, null)) continue;
            c = Math.hypot(tgt.x - x, (y - tgt.y) * 1.4);
            if (!spot || c < spot.cost) spot = { cost: c, box: bx };
            break;
          }
        }
        return spot ? spot.box : null;
      }
      function label(k, of, strip) { var lab = svgLabel(names, k, { name: NAME[k], of: of ? count(cfg.n(k, year, plot)) : null, strip: strip, plate: true, platePad: 2.5 }); lab.H = lab.fs * 1.4; return lab; }      // H: the plate's height
      // A flag: a thread straight up (or down) from one of the firm's discs, and the name on a hairline at its end, in
      // the free space nearest the firm's last disc.
      function flag(k, lab, only) {
        var ms = all[k], w = lab.w, H = lab.fs * 1.06 + 5, last = ms[ms.length - 1], best = null;          // H: from the hairline up to the plate's top
        ms.forEach(function (m) {
          [-1, 1].forEach(function (side) {
            var x0 = side < 0 ? m.x - w - 5 : m.x, x1 = side < 0 ? m.x : m.x + w + 5;
            if (x0 < f.m.l + 2 || x1 > f.W - 2) return;
            [-1, 1].forEach(function (dir) {
              if (only && dir !== only) return;
              var eraRow = f.y1 - 5.5, levels = [], ys0;
              for (ys0 = m.y + dir * (dir < 0 ? 13 : 13 + H); dir < 0 ? ys0 - H >= f.y1 + 1.5 : ys0 <= f.y0 - 4; ys0 += dir * 3) levels.push(ys0);
              if (dir < 0) levels.push(eraRow);          // above the plot, on the base line of the era labels
              for (var li = 0; li < levels.length; li++) {
                var ys = levels[li], box = { x0: x0, x1: x1, y0: ys - H, y1: ys + 1.5 }, th = [m.x, m.y + dir * 6, m.x, ys];
                if (ys === eraRow ? blocked({ x0: box.x0, x1: box.x1, y0: box.y0, y1: f.y1 - 6.5 }, m) : blocked(box, m)) continue;
                var hit = false, cross = 0, i;
                for (i = 0; i < taken.length; i++) if (segBox(th, grow(taken[i], 2))) hit = true;
                if (hit) continue;
                for (i = 0; i < segs.length; i++) if (segBox(segs[i], { x0: m.x - 0.5, x1: m.x + 0.5, y0: Math.min(th[1], th[3]), y1: Math.max(th[1], th[3]) })) cross++;
                var cost = 0.6 * Math.abs(ys - m.y) + 55 * cross + 0.8 * Math.abs(m.x - last.x) + (dir > 0 ? 40 : 0) + (side > 0 ? 6 : 0) + (box.y1 < f.y1 ? 8 : 0);
                if (!best || cost < best.cost) best = { cost: cost, m: m, side: side, dir: dir, ys: ys, box: box, th: th };
                break;
              }
            });
          });
        });
        if (!best) return false;
        // No name belongs on a panel heading row. On the desktop size chart, WebKit
        // can also fit the practice above an earlier disc inside the plot in 2023.
        var practiceBelow = k === 'b' && fig.dataset.fig === 'o3' && matchMedia('(min-width: 78rem)').matches;
        if (!only && ((eras.length && best.ys === f.y1 - 5.5) || (practiceBelow && best.dir < 0))) return flag(k, lab, 1);
        var tx = best.side < 0 ? best.m.x - 5 - w : best.m.x + 5, shelfTo = best.side < 0 ? best.m.x - w - 5 : best.m.x + w + 5;
        lab.at(tx, best.ys - 4.5);
        thread(names, k, 'M' + best.m.x.toFixed(1) + ' ' + (best.m.y + best.dir * 5.5).toFixed(1) + 'V' + best.ys.toFixed(1) + 'H' + shelfTo.toFixed(1));      // after the name: its plate ends at the hairline
        taken.push(best.box); threads.push(best.th);
        return true;
      }
      function put(k, lab, box) {          // a name with no thread: its plate fills the box
        lab.at(box.x0, box.y1 - lab.fs * 0.34);
        taken.push(box);
      }
      var hasN = function (k) { return !!count(cfg.n(k, year, plot)); }, loose = [], unnamed = [];
      if (mode === 'all') {
        ORDER.forEach(function (k) {
          if (!all[k].length) return;
          var lab = label(k, true, false);
          if (flag(k, lab)) return;
          lab.g.remove();
          if (hasN(k)) { lab = label(k, false, false); if (flag(k, lab)) return; lab.g.remove(); }      // then without ", among n"
          loose.push(k);
        });
      } else ORDER.forEach(function (k) { loose.push(k); });      // a firm with no disc that year keeps its record
      // Names with no thread (the selected-year form, or a flag that found no room): together as one block where one
      // is free, the nearest to the plot's upper right. Otherwise one by one, each in the fullest form that finds a free
      // place (the record goes first, then ", among n"), and last the row of the era labels.
      if (loose.length) {
        var strip = mode === 'one', tgt = { x: f.W - f.m.r - 2, y: f.y1 + 5 }, labs = {};
        loose.forEach(function (k) { labs[k] = label(k, true, strip); });
        var H1 = labs[loose[0]].H, wide = Math.max.apply(null, loose.map(function (k) { return labs[k].w; }));
        var block = loose.length > 1 ? freeSpot(wide, loose.length * (H1 + 2) - 2, tgt) : null;          // 2 px between the rows' plates
        loose.forEach(function (k, i) {
          var lab = labs[k], marked = all[k].length > 0;
          var box = block ? { x0: block.x1 - lab.w, x1: block.x1, y0: block.y0 + i * (H1 + 2), y1: block.y0 + i * (H1 + 2) + H1 } : freeSpot(lab.w, lab.H, tgt);
          if (!box) {
            [[true, false], [false, false]].some(function (form) {
              if ((form[0] && hasN(k)) === lab.of && form[1] === lab.strip) return false;      // the form already tried
              if (!marked) return false;                                                           // with no disc, a name stands only with its record
              lab.g.remove();
              lab = label(k, form[0] && hasN(k), form[1]);
              box = freeSpot(lab.w, lab.H, tgt);
              return !!box;
            });
          }
          if (!box && marked && !eras.length) {            // the row of the era labels, the name alone, and only in a plot with no panel head: the heads' row is never the last resort
            lab.g.remove(); lab = label(k, false, false);
            var right = f.W - f.m.r - 2 - (taken.length && taken[taken.length - 1].y1 < f.y1 ? taken[taken.length - 1].x1 - taken[taken.length - 1].x0 + 14 : 0);
            box = { x0: right - lab.w, x1: right, y0: f.y1 - 6 - lab.H, y1: f.y1 - 6 };
            var clash = box.x0 < f.m.l;
            for (var e = 0; e < eras.length; e++) if (boxBox(eras[e], grow(box, 4))) clash = true;
            for (e = 0; e < taken.length; e++) if (boxBox(taken[e], grow(box, 3))) clash = true;
            if (clash) box = null;
          }
          if (!box) { lab.g.remove(); if (marked) unnamed.push(k); return; }
          put(k, lab, box);
          if (!block) tgt = { x: tgt.x, y: box.y1 + 2 };
        });
      }
      // A disc never stands without a name: one line under the plot for every firm with a disc, or neither.
      if (unnamed.length) {
        names.remove();
        var line = [];
        ORDER.forEach(function (k) { if (all[k].length) line.push({ k: k, solid: all[k][all[k].length - 1].solid, say: cfg.say(k, year, plot) }); });
        if (under(plot, line)) plot.firmLayout.under = true;
        else {
          layer.remove(); plot.firmLayout.neither = true; sr.textContent = '';
          plots.forEach(function (p) { if (p !== plot && !cfg.named(p)) draw(p); });          // the other panel follows
        }
      } else {
        under(plot, null);
        plots.forEach(function (p) { if (p !== plot && !cfg.named(p) && p.firmLayout && p.firmLayout.neither) draw(p); });
      }
    }
    plots.forEach(function (plot) {
      plot.drawFirmMarks = function () { draw(plot); };
      draw(plot);
    });
    jobs.push({ update: function () { plots.forEach(draw); } });
  }

  function o3(fig, d) {
    yearChart(fig, {
      named: function () { return true; },
      hidden: function () { return checked(fig, 'show') === 'odds'; },
      series: function () { return [1, 2, 3, 4, 5]; },
      value: function (q, y) { var i = d.years.indexOf(y); return i < 0 ? null : d.fifths[q - 1].share[i]; },
      group: function (k, y) { var q = D.firms[k].fifth ? D.firms[k].fifth[y] : null; return q == null ? null : q; },
      n: function (k, y) { var q = D.firms[k].fifth ? D.firms[k].fifth[y] : null, c = D.counts && D.counts.fifth && D.counts.fifth[y]; return q != null && c ? c[q] : null; },
      say: function (k, y) {
        var f = D.firms[k], q = f.fifth ? f.fifth[y] : null, s = has(f, y);
        if (q == null || s == null) return SUBJECT[k] + ' is not in this comparison for ' + y + (has(f, y - 1) === false ? ', which follows firms with a statement the year before.' : '.');
        return SUBJECT[k] + ' is in this fifth for ' + y + ', ranked by its assets the year before, and has ' + statement(s, y) + '.';
      }
    });
  }
  function o5(fig, d) {
    var SETS = { own: ['private', 'foreign_joint', 'state'], legal: ['llc', 'joint_stock', 'unitary'] }, group = {};
    [].forEach.call(fig.querySelectorAll('.key [data-k] .nm'), function (nm) { group[nm.parentNode.dataset.k] = lower(nm.textContent.trim()); });
    function kind(plot) { return plot.closest('.panel').dataset.panel; }
    function pop() { return checked(fig, 'pop') === 'registered' ? 'registered' : 'eligible'; }
    function grp(k, y, plot) { var f = D.firms[k]; return at(pop() === 'registered' ? f.registered : f.eligible, y) === 1 ? at(kind(plot) === 'own' ? f.ownership : f.legal, y) : null; }
    yearChart(fig, {
      named: function (plot) { return kind(plot) === 'own'; },
      hidden: function () { return false; },
      series: function (plot) { return SETS[kind(plot)]; },
      value: function (g, y) { var i = d.years.indexOf(y); return i < 0 || !d.series[g] ? null : d.series[g][pop()].share[i]; },
      group: grp,
      n: function (k, y, plot) { var g = grp(k, y, plot), i = d.years.indexOf(y); return g && i >= 0 && d.series[g] ? d.series[g][pop()].n_s[i] : null; },
      say: function (k, y, plot) {
        var g = grp(k, y, plot), s = has(D.firms[k], y), i = d.years.indexOf(y);
        if (!g || s == null || !d.series[g]) return SUBJECT[k] + ' is not among the firms counted for ' + y + '.';
        return SUBJECT[k] + ' is one of the ' + d.series[g][pop()].n_s[i] + ' ' + (group[g] || 'firms') + ' counted for ' + y + ', and has ' + statement(s, 'that year') + '.';
      }
    });
  }

  // ---- O7, firms followed: the disc and the name after the label of the firm's 2021 fifth and ownership ---------------
  function o7(fig) {
    var ms = [];
    ORDER.forEach(function (k) {
      var w = D.firms[k].followed;
      if (!w || !w.in) return;
      [fig.querySelector('.rc[data-k="Q' + w.fifth + '"]'), fig.querySelector('.rc[data-k="' + w.ownership + '"]')].forEach(function (row) {
        if (!row) return;
        var t = tag(k); row.querySelector('.nm').appendChild(t); ms.push({ t: t, row: row, k: k });
      });
    });
    var charts = [].slice.call(fig.querySelectorAll('.rowchart'));
    watch({ name: 'o7',
      update: function () {
        ms.forEach(function (x) {
          var f = D.firms[x.k], none = [2022, 2023, 2024].every(function (y) { return has(f, y) === false; }), n = x.row.querySelector('.n').textContent;
          setTag(x.t, { solid: !none, name: NAME[x.k], say: SUBJECT[x.k] + ' is one of the ' + n + ' firms in this group. It is ' + (none ? '' : 'not ') + 'among the ' +
            x.row.querySelector('.a').textContent + ' with no statement in any of 2022, 2023, and 2024.' });
        });
        charts.forEach(function (chart) {
          if (!chart.offsetParent) return;
          var mine = ms.filter(function (x) { return chart.contains(x.t); }).map(function (x) { return x.t; });
          fitTags(mine, function () { return tall(chart); }, chart.querySelector('.track'));
        });
      } }, fig);
  }

  // ---- O10, the twenty largest industries: the disc and the name after the firm's industry, if it is among them ------
  function o10(fig, d) {
    var rows = fig.querySelectorAll('tbody tr'), table = fig.querySelector('table'), ts = {};
    ORDER.forEach(function (k) { ts[k] = tag(k); });
    watch({ name: 'o10',
      update: function () {
        var end = +checked(fig, 'end'), shown = [];
        ORDER.forEach(function (k) {
          var f = D.firms[k], div = at(f.divisionByYear, end) || f.division, r = d.code.indexOf(div), s = has(f, end), host = r >= 0 && rows[r] && at(f.eligible, end) === 1 && s != null ? rows[r].cells[0] : null;
          if (!host) { ts[k].remove(); return; }
          if (ts[k].parentNode !== host) host.appendChild(ts[k]);
          var n = D.counts && D.counts.division && k === 'b' ? D.counts.division[end] : null;
          setTag(ts[k], { solid: s, name: NAME[k], say: SUBJECT[k] + ' is one of the ' + (n ? count(n) + ' ' : '') + 'firms in this industry and has ' + statement(s, end) + '.' });
          shown.push(ts[k]);
        });
        // In the table the name takes no room: it is set out of the cell's flow, right after the industry's label, so
        // that no column moves. It is shown only where the cell has that room on the label's own line.
        // The room: the cell's own space between columns (its padding) stays free, or, with the name set closer to the
        // label, 10 px of it.
        function room(t, clear) {
          var cell = t.parentNode, c = cell.getBoundingClientRect(), r = t.getBoundingClientRect(), z = t.currentCSSZoom || 1;
          return r.right <= c.right - clear * z + 0.5 && r.top >= c.top - 0.5 && r.bottom <= c.bottom + 0.5;
        }
        var fits = shown.every(function (t) {
          t.classList.add('tf2-float'); t.classList.remove('tf2-tight'); t.hidden = false;
          if (room(t, parseFloat(getComputedStyle(t.parentNode).paddingRight))) return true;
          t.classList.add('tf2-tight');
          return room(t, 10);
        });
        shown.forEach(function (t) { t.hidden = !fits; });
      } }, fig);
  }

  // ---- A1, national sales: both firms are among all other firms -------------------------------------------------------
  // One line, the two names each behind its disc, set just above the start of the opening-year bar of all other firms,
  // in the free space between that bar and the bar above it. It is positioned from the bar's track, so it adds no line
  // and moves nothing. It is shown only where its lettering keeps 3 px clear of the bar below, of the bar above (with
  // the thin line the chart adds under a bar while the earlier window is held), and of every other piece of lettering
  // in the chart. Otherwise the chart shows neither mark nor name (on a phone, where the rows stand one under another).
  function a1(fig) {
    var chart = fig.querySelector('.rowchart'), rowO = fig.querySelector('.rc[data-k="other_open"]'), rowUp = fig.querySelector('.rc[data-k="fj_close"]');
    if (!rowO || !rowUp) return;
    var y0 = rowO.querySelector('.y0'), over = el('span', 'tf2 tf2-over'), ts = {}, ctx = null, CLEAR = 3;
    ORDER.forEach(function (k) { ts[k] = tag(k); over.appendChild(ts[k]); });
    function ink() {             // the top and the foot of the lettering and the discs, in layout pixels
      var z = over.currentCSSZoom || 1, top = Infinity, foot = -Infinity;
      ctx = ctx || document.createElement('canvas').getContext('2d');
      [].forEach.call(over.querySelectorAll('.tf2-n'), function (n) {
        if (!n.getClientRects().length) return;
        var cs = getComputedStyle(n), r = n.getBoundingClientRect();
        ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        var m = ctx.measureText(n.textContent), base = r.top / z + (r.height / z - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
        top = Math.min(top, base - m.actualBoundingBoxAscent); foot = Math.max(foot, base + m.actualBoundingBoxDescent);
      });
      [].forEach.call(over.querySelectorAll('.tf2-m'), function (d) { var r = d.getBoundingClientRect(); if (r.width) { top = Math.min(top, r.top / z); foot = Math.max(foot, r.bottom / z); } });
      return { top: top, foot: foot };
    }
    function lettering() {       // every other piece of lettering in the chart, as boxes in layout pixels
      var z = over.currentCSSZoom || 1, out = [], w = document.createTreeWalker(chart, NodeFilter.SHOW_TEXT), n, range = document.createRange();
      while ((n = w.nextNode())) {
        if (!n.textContent.trim() || over.contains(n)) continue;
        range.selectNodeContents(n);
        [].forEach.call(range.getClientRects(), function (r) { if (r.width > 0 && r.height > 0) out.push({ x0: r.left / z, x1: r.right / z, y0: r.top / z, y1: r.bottom / z }); });
      }
      return out;
    }
    function update() {
      var track = rowO.querySelector('.track'), bar = track && track.querySelector('.bar'), upTrack = rowUp.querySelector('.track');
      var w = checked(fig, 'w') || 'w2021', start = +(y0 && y0.textContent) || (w === 'w2015' ? 2015 : 2021), shown = [];
      ORDER.forEach(function (k) {
        var f = D.firms[k], s0 = has(f, start);
        ts[k].hidden = !(f.other && f.other[w]) || s0 == null;
        if (ts[k].hidden) return;
        setTag(ts[k], { solid: s0, name: NAME[k], say: SUBJECT[k] + ' is one of these firms and has ' + statement(s0, start) + '.' });
        shown.push(ts[k]);
      });
      if (!shown.length || !bar || !upTrack) { over.remove(); return; }
      if (over.parentNode !== track) track.appendChild(over);
      over.hidden = false; over.style.bottom = '100%';
      var z = over.currentCSSZoom || 1, at = ink(), barTop = bar.getBoundingClientRect().top / z, lift = at.foot - (barTop - CLEAR - 0.5);
      over.style.bottom = 'calc(100% + ' + lift.toFixed(2) + 'px)';
      at = ink();
      var r = over.getBoundingClientRect(), mine = { x0: r.left / z - 2, x1: r.right / z + 2, y0: at.top - CLEAR, y1: at.foot + CLEAR };
      var above = upTrack.getBoundingClientRect().bottom / z + 2;          // the bar above ends 2 px inside its track, and the held window's line reaches 2 px below it
      var fits = at.top - above >= CLEAR && barTop - at.foot >= CLEAR && r.right <= track.getBoundingClientRect().right + 0.5 && !lettering().some(function (b) { return boxBox(b, mine); });
      over.hidden = !fits;
    }
    watch({ name: 'a1', update: update }, fig, [y0]);
    // the chart redraws a bar by emptying its track: the line goes back in
    new MutationObserver(function (list) { for (var i = 0; i < list.length; i++) if ([].some.call(list[i].removedNodes, function (n) { return n === over; })) { update(); return; } }).observe(chart, { childList: true, subtree: true });
  }

  // ---- A2, the industry scatter: the firm's disc at the centre of its industry's circle, its name on a thread ---------
  function a2(fig) {
    var plot = fig.querySelector('.plot'), trace = fig.querySelector('.trace'), hit = trace.querySelector('.hit2'), icd = fig.querySelector('.icd'), sr = heard(fig);
    var say = el('span', 'tf2-say'), last = null, titles = null, layer = null;
    hit.appendChild(say);
    E.data('industries').then(function (d) { titles = d.titles; update(); });
    function where(k, w) { var f = D.firms[k], c = f.industry && f.industry[w]; return c && c.counted && f.other && f.other[w] ? c.code : null; }
    function sentence(k, w, title) {
      var f = D.firms[k], share = f.industryShare && f.industryShare[w], open = w === 'w2015' ? 2015 : 2021;
      return SUBJECT[k] + ' is one of the other firms in ' + (title || 'this industry') + (share ? ', with ' + share.toFixed(1) + '% of the industry\'s ' + open + ' sales' : '') + '.';
    }
    function full(k, w) { var c = where(k, w); return sentence(k, w, c && titles && titles[c] ? lower(titles[c]) + ' (' + c + ')' : null); }
    function unit(svg) { var b = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal; return b.width ? vb.width / b.width : 1; }
    // names: true once the circles are at rest. While they move between the two arrangements the discs ride with them.
    function draw(names) {
      var svg = plot.querySelector('svg');
      if (!last || !svg) return;
      if (!layer || layer.parentNode !== svg) { layer = E.svg('g', { 'class': 'tf2-layer', 'aria-hidden': 'true', 'pointer-events': 'none' }); svg.insertBefore(layer, svg.querySelector('rect.hit')); }
      E.clear(layer);
      var W = svg.viewBox.baseVal.width, H = svg.viewBox.baseVal.height, m = { l: 50, r: 16, t: 14, b: 32 }, taken = [], runs = [], pts = [], state = plot.firmLayout || {};
      plot.firmLayout = { under: !!state.under, neither: !!state.neither };
      ORDER.forEach(function (k) {
        var code = where(k, last.w), i = code ? last.codes.indexOf(code) : -1, p = i >= 0 ? last.pos[i] : null, s = has(D.firms[k], last.w === 'w2015' ? 2018 : 2024);
        if (!p || s == null) return;
        pts.push({ k: k, p: p, code: code, solid: s });
      });
      if (names) {
        // what a name keeps clear of: every circle, the two reference lines, the label along the diagonal, the other name
        var u = unit(svg), sb = svg.getBoundingClientRect(), blocks = [], lines = [], failed = W < NARROW;      // a narrow plot: the line under it in both arrangements, so that nothing moves between them
        [].forEach.call(svg.querySelectorAll('g > text.era'), function (t) { var b = t.getBoundingClientRect(); blocks.push({ x0: (b.left - sb.left) * u, y0: (b.top - sb.top) * u, x1: (b.right - sb.left) * u, y1: (b.bottom - sb.top) * u }); });
        [].forEach.call(svg.querySelectorAll('g > line'), function (l) {
          var a = [+l.getAttribute('x1'), +l.getAttribute('y1'), +l.getAttribute('x2'), +l.getAttribute('y2')];
          if (l.getAttribute('stroke-dasharray') || (a[0] === a[2] && Math.abs(a[3] - a[1]) > 50)) lines.push(a);      // the diagonal and the vertical axis, not the grid
        });
        var dirs = [];
        [35, 20, 50, 65, 80, -20, -35, -50, -65, -80].forEach(function (deg) { var r = deg * Math.PI / 180; dirs.push([-Math.cos(r), -Math.sin(r)], [Math.cos(r), -Math.sin(r)]); });
        pts.forEach(function (o) {
          if (failed) return;
          // the fuller name with the record under its hairline, then without the record, then the short name
          var k = o.k, forms = [[FIRST[k], true], [FIRST[k], false], [NAME[k], false]], done = false;
          forms.forEach(function (form, fi) {
            if (done || (fi && form[0] === forms[fi - 1][0] && form[1] === forms[fi - 1][1])) return;
            var lab = svgLabel(layer, k, { name: form[0], of: null, strip: form[1] ? 'below' : false });
            var w = lab.w, Hh = lab.H, deep = form[1] ? 12 : 1.5, best = null, R, a;
            function free(box) {
              if (box.x0 < m.l + 3 || box.x1 > W - m.r - 2 || box.y0 < m.t + 2 || box.y1 > H - m.b - 3) return false;
              var b3 = grow(box, 3), i;
              for (i = 0; i < last.pos.length; i++) if (circleBox(last.pos[i], box, 2.5)) return false;
              for (i = 0; i < taken.length; i++) if (boxBox(taken[i], b3)) return false;
              for (i = 0; i < runs.length; i++) if (segBox(runs[i], b3)) return false;          // the other name's thread
              for (i = 0; i < blocks.length; i++) if (boxBox(blocks[i], b3)) return false;
              for (i = 0; i < lines.length; i++) if (segBox(lines[i], b3)) return false;
              return true;
            }
            function clear(run) { for (var i = 0; i < taken.length; i++) if (segBox(run, grow(taken[i], 2))) return false; return true; }      // its own thread through no other name
            for (R = 16; R <= 320 && !best; R += 4) {
              for (a = 0; a < dirs.length && !best; a++) {
                var ex = o.p[0] + R * dirs[a][0], ey = o.p[1] + R * dirs[a][1], side = dirs[a][0] < 0 ? -1 : 1;
                var box = { x0: side < 0 ? ex - w - 5 : ex, x1: side < 0 ? ex : ex + w + 5, y0: ey - Hh, y1: ey + deep };
                if (free(box) && clear([o.p[0], o.p[1], ex, ey])) best = { ex: ex, ey: ey, side: side, box: box };
              }
            }
            if (!best) { lab.g.remove(); return; }
            done = true;
            // the thread leaves the disc toward the name's near end, then runs under the name
            var far = best.side < 0 ? best.ex - w - 5 : best.ex + w + 5, dx = best.ex - o.p[0], dy = best.ey - o.p[1], len = Math.hypot(dx, dy) || 1;
            thread(layer, k, 'M' + (o.p[0] + dx / len * 5.5).toFixed(1) + ' ' + (o.p[1] + dy / len * 5.5).toFixed(1) + 'L' + best.ex.toFixed(1) + ' ' + best.ey.toFixed(1) + 'H' + far.toFixed(1));
            lab.at(best.side < 0 ? best.ex - 5 - w : best.ex + 5, best.ey - 4.5);
            layer.appendChild(lab.g);
            taken.push(best.box); runs.push([o.p[0], o.p[1], best.ex, best.ey]);
          });
          if (!done) failed = true;
        });
        // A disc never stands without a name: one line under the plot for both, or neither disc nor name.
        plot.firmLayout.under = false; plot.firmLayout.neither = false;
        if (failed) {
          [].forEach.call(layer.querySelectorAll('.tf2-label, .tf2-thread'), function (n) { n.remove(); });

          if (under(plot, pts.map(function (o) { return { k: o.k, solid: o.solid, say: full(o.k, last.w) }; }))) plot.firmLayout.under = true;
          else plot.firmLayout.neither = true;
        } else under(plot, null);
      }
      if (plot.firmLayout.neither) { E.clear(layer); return; }
      pts.forEach(function (o) { svgMark(layer, o.p[0], o.p[1], o.k, o.solid, null, null, { group: o.code, window: last.w }); });
    }
    plot.drawFirmMarks = function (placement) {
      last = placement;
      // The chart replaces its coordinate array on every placement. Reuse that exact array.
      draw(last.t === 0 || last.t === 1);
    };
    if (plot.firmPlacement) plot.drawFirmMarks(plot.firmPlacement);
    function update() {
      var w = checked(fig, 'w') || 'w2021', code = !hit.hidden && icd ? icd.textContent.trim() : null, told = '', heardNow = [];
      ORDER.forEach(function (k) {
        var c = where(k, w);
        if (!c) return;
        heardNow.push(full(k, w));
        if (code && code === c) told += ' ' + sentence(k, w);
      });
      sr.textContent = plot.firmLayout && plot.firmLayout.neither ? '' : heardNow.join(' ');
      // the sentence joins the chart's own read-out only where the read-out keeps its lines
      say.textContent = '';
      if (told && !(plot.firmLayout && plot.firmLayout.neither)) { var before = tall(trace); say.textContent = told; if (tall(trace) !== before) say.textContent = ''; }
    }
    watch({ name: 'a2', update: update, redraw: function () { draw(true); update(); } }, fig, [icd]);
  }

  // ---- the recovery grid: Aeroflot's square when the missing year is one it has no statement for, and its disc and name
  //      after the label of the first row of medians when the year is one it has its own statement for --------------------
  function recovery(rec) {
    var grid = rec.querySelector('#recovery-squares'), counts = window.SourceCounts || {}, sr = heard(rec.querySelector('.count-section') || rec);
    var losses = rec.querySelector('[data-losses]'), rowTag = {};
    var ROW = ['a'];      // the firms the first row marks. The dental practice is one of that row's firms in all three years (the data pass of 5 December 2026) and is left unmarked here
    var svg = E.svg('svg', { 'class': 'tf2-rec', 'aria-hidden': 'true', viewBox: '0 0 500 200', focusable: 'false' });
    grid.appendChild(svg);
    function place() {             // over the grid's own drawing, whatever its margins
      var base = grid.querySelector('svg:not(.tf2-rec)');
      if (!base) return 1;
      var a = grid.getBoundingClientRect(), b = base.getBoundingClientRect();
      if (!a.width || !a.height) return 1;
      function share(v, of) { return (100 * v / of).toFixed(3) + '%'; }          // shares, so that the pages' zoom does not enter
      svg.style.left = share(b.left - a.left, a.width); svg.style.top = share(b.top - a.top, a.height); svg.style.width = share(b.width, a.width); svg.style.height = share(b.height, a.height);
      return 500 / (b.width / (base.currentCSSZoom || 1));           // drawing units in a layout pixel
    }
    watch({ name: 'recovery',
      update: function () {
        var b = rec.querySelector('button[data-year][aria-pressed="true"]'), y = b ? +b.dataset.year : null, c = counts[y], u = place(), said = [];
        E.clear(svg);
        ORDER.forEach(function (k) {
          var f = D.firms[k], status = f.recovery ? f.recovery[y] : null;
          if (!status || !c) return;
          // the squares that open are the first ones: a firm whose sales the next statement gives stands among them
          var open = Math.round(c.later[1] / c.missing * 1000), i = status === 'later' ? open >> 1 : open + ((1000 - open) >> 1), col = i % 50, row = Math.floor(i / 50);
          var sayIt = SUBJECT[k] + ' has no ' + y + ' statement. ' + (status === 'later' ? 'Its ' + (y + 1) + ' statement gives its ' + y + ' sales.' : 'No later statement gives its ' + y + ' sales.');
          var x = col * 10 + 1, yy = row * 10 + 1;
          // The name on a plate below the rows that open, at the end of a thread that runs down between the squares. The
          // plate covers whole squares: its edges lie in the grid's gutters. The fullest form whose plate stays inside
          // the grid is taken: with the record, then without it, then without ", among n".
          var rows = Math.max(Math.ceil(open / 50), row + 1), gx = x + 8.5, lab = null, cols = 0, c0 = 0, c1 = 0;           // gx: the gutter right of the square
          [[count(c.missing), true], [count(c.missing), false], [null, false]].some(function (form, fi, forms) {
            if (fi && form[0] === forms[fi - 1][0] && form[1] === forms[fi - 1][1]) return false;
            if (lab) lab.g.remove();
            lab = svgLabel(svg, k, { name: NAME[k], of: form[0], strip: form[1], unit: u, plate: true });
            cols = Math.ceil((lab.w + 9 * u) / 10); c1 = col + 1; c0 = c1 - cols;
            if (c0 < 0) { c0 = col + 1; c1 = c0 + cols; }
            return c0 >= 0 && c1 <= 50;
          });
          if (c0 < 0 || c1 > 50) { lab.g.remove(); return; }          // no room for a name: neither the square nor the name
          var sq = E.svg('rect', { 'class': 'tf2-cell', x: x + 0.7, y: yy + 0.7, width: 5.6, height: 5.6, fill: STAGE, stroke: TONE[k], 'stroke-width': 1.4, 'data-firm': k, 'data-tile': i });
          svg.insertBefore(sq, svg.firstChild);
          E.svg('title', {}, sq, sayIt);
          said.push(sayIt);
          var deep = Math.max(2, Math.ceil((lab.fs * 1.5) / 10));
          var px0 = c0 * 10 - 0.5, px1 = c1 * 10 - 0.5, py0 = rows * 10 - 0.5, py1 = (rows + deep) * 10 - 0.5, base = (py0 + py1) / 2 + lab.fs * 0.33;
          var left = c0 < col + 1 ? px1 - 5 * u - lab.w : px0 + 6 * u;
          lab.plate.setAttribute('x', px0 - left); lab.plate.setAttribute('y', py0 - base); lab.plate.setAttribute('width', px1 - px0); lab.plate.setAttribute('height', py1 - py0);
          lab.at(left, base);
          svg.appendChild(lab.g);
          thread(svg, k, 'M' + gx + ' ' + (yy + 3.5) + 'V' + (py1 - 1.5 * u).toFixed(1) + 'H' + (c0 < col + 1 ? px0 + 1.5 * u : px1 - 1.5 * u).toFixed(1), u);
        });
        sr.textContent = said.join(' ');
        // The first row counts the firms with a sales figure from their own statement for the year. A firm that is one of
        // them takes its disc and name after that row's label, as in the other charts of rows. The chart writes its rows
        // again at every year, so the tag is put back each time. It is kept only if no row gains a line.
        var first = losses && losses.querySelector('.sales-row'), label = first && first.firstElementChild, tags = [];
        ROW.forEach(function (k) {
          var f = D.firms[k], same = f.recoverySame && f.recoverySame[y] === true;
          if (rowTag[k]) rowTag[k].remove();
          if (!same || !c || !label || label.textContent.trim() !== y + ' statement') return;
          rowTag[k] = rowTag[k] || tag(k);
          setTag(rowTag[k], { solid: true, name: NAME[k], say: SUBJECT[k] + ' has ' + statement(true, y) + ' and is one of the ' + count(c.same[1]) + ' firms with a sales figure in this group.' });
          rowTag[k].hidden = false;
          label.appendChild(rowTag[k]); tags.push(rowTag[k]);
        });
        fitTags(tags, function () { return tall(losses); });
      } }, rec, [rec.querySelector('[data-reader]')]);
  }

  // ---- O1, the dot flow: the firm's own square takes its tone, and its name follows it, also in flight --------------
  function o1(fig) {
    var api = fig.__api, stage = fig.querySelector('.stage'), trace = fig.querySelector('.trace'), hit = trace.querySelector('.hit'), cells = trace.querySelector('.cells'), yr = fig.querySelector('.flowhead .yr'), sr = heard(fig);
    var list = ORDER.filter(function (k) { return D.firms[k].flow; }).map(function (k) { var f = D.firms[k]; return { k: k, h: f.flow.six + f.flow.last, c: TONE[k] }; });
    if (!api || !api.firms || !list.length) return;
    var over = el('div', 'tf2 tf2-flow'), say = el('span', 'tf2-say'), flags = {};
    over.setAttribute('aria-hidden', 'true');
    stage.appendChild(over); hit.appendChild(say);
    list.forEach(function (x) {
      var f = el('div', 'tf2-ff'), th = el('i', 'tf2-th'), lb = el('span', 'tf2-lb'), n = el('span', 'tf2-n'), of = el('span', 'tf2-of');
      f.dataset.firm = x.k; lb.appendChild(n); lb.appendChild(of); f.appendChild(th); f.appendChild(lb); over.appendChild(f);
      flags[x.k] = { f: f, th: th, lb: lb, n: n, of: of, forms: [] };
    });
    // The forms a name may take, fullest first, each with its width: with ", among n", then without it, then the short
    // name. A form wider than 62% of the stage is not tried.
    function words() {
      var W = stage.clientWidth;
      list.forEach(function (x) {
        var fl = flags[x.k], n = D.firms[x.k].flow.firms_s, tries = [[FIRST[x.k], n], [FIRST[x.k], null]];
        fl.f.hidden = false;          // a hidden name has no width to measure
        if (FIRST[x.k] !== NAME[x.k]) tries.push([NAME[x.k], null]);
        fl.forms = [];
        tries.forEach(function (t, i) {
          fl.n.textContent = t[0]; fl.of.textContent = t[1] ? ', among ' + t[1] : '';
          var w = fl.lb.offsetWidth;
          if (w <= W * 0.62 || i === tries.length - 1) fl.forms.push({ name: t[0], of: t[1] ? ', among ' + t[1] : '', w: w });
        });
        fl.h = fl.lb.offsetHeight; fl.shown = null;
      });
    }
    function topOver(x0, x1, T, det) {       // the top of the tallest pile under x0 to x1, each at the taller of the two years the frame lies between
      var st = det.stats, t0 = Math.floor(T), t1 = Math.min(t0 + 1, st.A.length - 1), top = Infinity;
      ['A', 'N', 'X'].forEach(function (P) {
        var elP = stage.querySelector('.pile[data-pile=' + P + ']'), p0 = parseFloat(elP.style.left) || 0, wd = st.cols[P] * st.cell, n = Math.max(st[P][t0] || 0, st[P][t1] || 0);
        if (x1 < p0 - 1 || x0 > p0 + wd + 1 || !n) return;
        top = Math.min(top, det.base - Math.ceil(n / st.cols[P]) * st.cell);
      });
      return top;
    }
    function frame(det) {
      if (over.hidden) return;
      det.stats = api.stats();
      var W = stage.clientWidth, placed = [], todo = [];
      list.forEach(function (x) {
        var fl = flags[x.k], p = x.at;
        if (!p || x.dot < 0) { fl.f.hidden = true; fl.box = null; return; }
        todo.push({ x: x, fl: fl, p: p, gx: p.x + det.size + (det.cell - det.size) / 2 - 0.5 });
      });
      // The thread furthest right takes the lowest place. A name that would lie across another's thread, or on another
      // name, stands above that name, where its thread no longer runs. Where the stage has no room above, the name
      // goes to the other side of its thread, and then takes its next shorter form.
      todo.sort(function (a, b) { return b.gx - a.gx; });
      function attempt(o, side, w) {
        var fl = o.fl, p = o.p, gx = o.gx, lx = side > 0 ? gx + 5 : gx - 4 - w, i;
        if (lx < 0 || lx + w > W) return null;
        var ly = Math.min(p.y - 12, topOver(Math.min(lx, gx), Math.max(lx + w, gx), det.T, det) - 9);       // the label's foot: above every pile it spans, or above the square in flight
        for (var turn = 0; turn < 4; turn++) {
          var box = { x0: lx - 3, x1: lx + w + 3, y0: ly - fl.h, y1: ly }, moved = false;
          for (i = 0; i < placed.length; i++) {
            var q = placed[i], across = q.gx > box.x0 && q.gx < box.x1 && q.top < box.y1 && q.foot > box.y0;
            if ((boxBox(q.box, box) || across) && q.box.y0 - 3 < ly) { ly = q.box.y0 - 3; moved = true; }
          }
          if (!moved) break;
        }
        if (ly < fl.h + 1) return null;
        var top = ly - fl.h * 0.45;
        for (i = 0; i < placed.length; i++) if (gx > placed[i].box.x0 && gx < placed[i].box.x1 && top < placed[i].box.y1 && p.y > placed[i].box.y0) return null;      // its own thread through a name already placed
        return { lx: lx, ly: ly, top: top, w: w, side: side };
      }
      todo.forEach(function (o) {
        var fl = o.fl, r = null, fi;
        for (fi = 0; fi < fl.forms.length && !r; fi++) {
          var w = fl.forms[fi].w, first = o.gx + 5 + w > W ? -1 : 1;
          r = attempt(o, first, w) || attempt(o, -first, w);
          if (r) r.form = fi;
        }
        if (!r) { fl.f.hidden = true; fl.box = null; return; }
        if (fl.shown !== r.form) { fl.n.textContent = fl.forms[r.form].name; fl.of.textContent = fl.forms[r.form].of; fl.shown = r.form; }
        fl.f.hidden = false; fl.w = r.w;
        var bx = { x0: r.lx - 3, x1: r.lx + r.w + 3, y0: r.ly - fl.h, y1: r.ly };
        placed.push({ box: bx, gx: o.gx, top: r.top, foot: o.p.y });
        fl.th.style.left = o.gx + 'px'; fl.th.style.top = r.top + 'px'; fl.th.style.height = Math.max(0, o.p.y - r.top) + 'px';
        fl.lb.style.left = r.lx + 'px'; fl.lb.style.top = (r.ly - fl.h) + 'px';
        fl.box = bx; fl.gx = o.gx; fl.side = r.side;
      });
    }
    var lastDet = null, toned = true;
    stage.drawFirmMarks = function (detail) { lastDet = detail; frame(detail); };
    api.firms(list);
    list = list.filter(function (x) { return x.dot >= 0; });
    watch({
      update: function () {
        var y = +yr.textContent, read = hit.hidden ? '' : [].map.call(cells.children, function (c) { return c.className; }).join(''), told = '', said = [];
        list.forEach(function (x) {
          var f = D.firms[x.k], s = has(f, y);
          said.push(SUBJECT[x.k] + ' is one of the ' + (f.flow.firms_s ? f.flow.firms_s + ' ' : '') + 'firms with this history, 2019 to 2024' + (s == null ? '.' : ', and has ' + statement(s, y) + '.'));
          if (read && read === f.flow.six) told += ' ' + SUBJECT[x.k] + ' is one of them.';
        });
        // On a stage under 520 px the two names have no room above the piles in every year. The squares keep their
        // tone and one line under the stage names them, the same in every year. If that line has no room either, the
        // squares lose their tone.
        var narrow = stage.clientWidth < NARROW, line = narrow && under(stage, list.map(function (x, i) { return { k: x.k, solid: has(D.firms[x.k], y) !== false, say: said[i] }; }), true);
        if (!narrow) under(stage, null);
        over.hidden = narrow;
        if (narrow && !line) { if (toned) { api.firms([]); toned = false; } sr.textContent = ''; say.textContent = ''; return; }
        if (!toned) { api.firms(list); toned = true; }
        if (!narrow) { words(); if (lastDet) frame(lastDet); }
        sr.textContent = said.join(' ');
        // the sentence joins the chart's own read-out only where the read-out keeps its lines
        say.textContent = '';
        if (told) { var before = tall(trace); say.textContent = told; if (tall(trace) !== before) say.textContent = ''; }
      } }, fig, [yr, cells]);
  }

  // Fetch the two public records once, when one of the eight drawings first needs them.
  function withData(mount) {
    if (!dataPromise) {
      dataPromise = fetch(dataUrl, {mode: 'same-origin'}).then(function (response) {
        if (!response.ok) throw new Error('Could not load the two-firm chart data.');
        return response.json();
      }).then(function (data) { D = data; });
    }
    dataPromise.then(mount).catch(function (error) { console.error(error); });
  }

  function start() {
    E = window.Edition;
    var charts = {o1: o1, o3: o3, o5: o5, o7: o7, o10: o10, a1: a1, a2: a2};
    var extra = {o3: 'size', o5: 'state', o10: 'industry-shares'};
    document.querySelectorAll('figure.fig[data-fig]').forEach(function (fig) {
      var id = fig.dataset.fig;
      if (!charts[id]) return;
      whenReady(fig, function () {
        withData(function () {
          if (extra[id]) return E.data(extra[id]).then(function (data) { charts[id](fig, data); });
          charts[id](fig);
        });
      });
    });
    var rec = document.getElementById('recovery');
    if (rec && window.SourceCounts) {
      var mount = function () { withData(function () { recovery(rec); }); };
      if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
          if (entries.some(function (entry) { return entry.isIntersecting; })) {
            observer.disconnect();
            mount();
          }
        }, {rootMargin: '320px 0px'});
        observer.observe(rec);
      } else mount();
    }
    if (document.fonts) document.fonts.ready.then(function () {
      jobs.forEach(function (job) { job.update(); if (job.redraw) job.redraw(); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
})();
