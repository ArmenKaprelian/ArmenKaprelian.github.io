(function () {
  'use strict';
  if (!window.__errors) { window.__errors = []; addEventListener('error', e => window.__errors.push(String(e.message) + ' @' + String(e.filename || '').split('/').pop() + ':' + e.lineno)); }
  
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches || window.Edition?.reduced(), FROZEN = false;
  const YEARS = { w2021: ['2021', '2024'], w2015: ['2015', '2018'] };
  const ORDER = ['fj', 'private', 'other', 'nostatement', 'dissolved'], NS = 3, GONE = 4;      // top to bottom, as the page's status chart lists them
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), soft = t => t * t * (3 - 2 * t), linear = t => t;
  const n1 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const END = 4.3;                                             // choreography time for all four opening stages
  const RUN = document.documentElement.hasAttribute('data-research-legibility') ? END / 2 : END;
  const SLOT = 3;                                              // round 7: the empty place in the closing column stands this far under the closing total's frame, so the two lines do not run together
  const DIM = 0.22;                                            // what is not the pair in focus keeps about a fifth of its strength (a half until round 5: the author asked for a stronger difference)
  const NAMES = y => ({ fj: ['Still foreign or joint', 'Foreign or joint'], private: ['Recorded as privately owned', 'Recorded as private'], other: ['Other recorded ownership', 'Other ownership'],
    nostatement: ['Still registered, no ' + y[1] + ' statement', 'No ' + y[1] + ' statement'], dissolved: ['Dissolved', 'Dissolved'] });
  const REST_FILL = 0.5, REST_TEXT = 0.78;  // At rest, emphasize firms without a closing statement.
  const MARK = '<svg class="tmark" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 8V2h6M16 2h6v6M22 16v6h-6M8 22H2v-6"/><circle cx="12" cy="12" r="3.6"/></svg>';      // the site's mark: four corner brackets and a dot

  const CSS = `
  .nothing-to-declare .nothing-to-declare-canvas { position: relative; width: 100%; margin: 28px 0 0; }
  .nothing-to-declare .nothing-to-declare-canvas canvas { display: block; width: 100%; height: 100%; }
  .nothing-to-declare .nothing-to-declare-canvas.act canvas { cursor: pointer; }
  .nothing-to-declare .ctl { margin-top: 16px; }
  .nothing-to-declare .twin { display: flex; flex: 0 1 auto; min-width: 0; }
  .nothing-to-declare .twin .btn + .btn { margin-left: -3px; }
  .nothing-to-declare .tplay { margin-left: auto; }
  /* The four stages: a list of buttons. The bullet is the site's mark. A line in focus is at full strength and the others at
     a little over half. A held stage has the mark's dot. */
  .nothing-to-declare-read .t-lead, .ed section.finding .nothing-to-declare-read p.t-lead { margin: 0 0 14px; color: var(--ink); font-weight: 500; }
  .nothing-to-declare-read .tstages { list-style: none; margin: 0; padding: 0; }
  .nothing-to-declare-read .tstage { display: grid; grid-template-columns: 18px minmax(0, 1fr); column-gap: 13px; row-gap: 3px; width: 100%; margin: 0; padding: 9px 0 10px; border: 0; border-radius: 0; background: none; font: inherit; text-align: left; color: var(--muted); cursor: pointer; -webkit-tap-highlight-color: transparent; transition: opacity .22s linear; }
  .nothing-to-declare-read .tstage .tmark { grid-row: 1 / span 2; width: 18px; height: 18px; margin-top: 1px; }
  .nothing-to-declare-read .tmark path { fill: none; stroke: var(--dim); stroke-width: 3.2; stroke-linecap: round; stroke-linejoin: round; transition: stroke .22s linear; }
  .nothing-to-declare-read .tmark circle { fill: var(--cursor); opacity: 0; transition: opacity .22s linear; }
  .nothing-to-declare-read .tstage b { font-size: 13px; font-weight: 500; letter-spacing: .08em; text-transform: uppercase; color: var(--cursor); }
  .nothing-to-declare-read .tstage span { grid-column: 2; font-size: 15px; line-height: 1.5; color: var(--ink); text-wrap: pretty; }
  .nothing-to-declare-read .tstage.dim { opacity: .28; }
  .nothing-to-declare-read .tstage.lit .tmark path, .nothing-to-declare-read .tstage.cur .tmark path { stroke: var(--cursor); }
  .nothing-to-declare-read .tstage.cur .tmark circle { opacity: 1; }
  .nothing-to-declare-read .tstage:focus-visible { outline: 2px solid var(--cursor-live); outline-offset: 3px; }
  .nothing-to-declare-read .tstage:focus-visible .tmark path { stroke: var(--cursor-live); }
  @media (hover: hover) { .nothing-to-declare-read .tstage:hover b { color: var(--cursor-live); } .nothing-to-declare-read .tstage:hover .tmark path { stroke: var(--cursor-live); } }
  .nothing-to-declare-read .ref { margin-top: 12px; }
  .nothing-to-declare-read .ref a { white-space: nowrap; }
  /* The note under the drawing also carries the readout of a pipe pointed at. Two lines are kept for it, so pointing never
     moves the page. */
  .ed figure.nothing-to-declare p.labnote, .nothing-to-declare p.labnote { max-width: none; min-height: 3.1em; }
  .ed figure.nothing-to-declare p.labnote.on, .nothing-to-declare p.labnote.on { color: var(--ink); }      /* a readout stands at full strength */
  .nothing-to-declare p.labnote b.vnote { font-weight: inherit; color: var(--ink); }      /* round 7: so does the sentence a click on the valve brings */
  /* ?type=alt. The claim, as a block of display type across the exhibit: the site's green frame for a panel that reads, its
     striped display style, and one word in the colour of the firms the record cannot see. */
  .nothing-to-declare-claim { grid-column: 1 / -1; margin: 0; border: 3px solid var(--context, #9CC466); background: var(--panel, #091023); }
  .nothing-to-declare-claim b { display: block; padding: 4px 12px 3px; font-size: 12px; line-height: 18px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: var(--context, #9CC466); background: var(--bar, #020307); }
  .ed section.finding .nothing-to-declare-claim p, .nothing-to-declare-claim p { margin: 0; max-width: none; padding: 0 clamp(14px, 1.8cqi, 30px); color: var(--ink); text-wrap: balance; }
  .ed section.finding .nothing-to-declare-claim p.c1, .nothing-to-declare-claim p.c1 { padding-top: clamp(12px, 1.4cqi, 22px); font-size: 30px; line-height: 1.14; font-weight: 700; }
  .ed section.finding .nothing-to-declare-claim p.c2, .nothing-to-declare-claim p.c2 { padding-top: clamp(6px, .7cqi, 12px); padding-bottom: clamp(12px, 1.4cqi, 22px); font-size: clamp(15px, 1.35cqi, 21px); line-height: 1.4; font-weight: 500; color: var(--muted); }
  .nothing-to-declare-claim p.c2 span { display: inline-block; }      /* each sentence is a unit: a break falls between the sentences before it falls inside one */
  .nothing-to-declare-claim p em { font-style: normal; color: var(--fall, #F39523); }
  .nothing-to-declare-alt .nothing-to-declare-read .t-lead { display: none; }
  /* ---- the typecraft trials of 3 December (craft=...) */
  .nothing-to-declare-claim p.c2 strong { font-weight: 700; color: var(--context, #9CC466); }
  .nothing-to-declare-claim p.c1.stacked { text-wrap: nowrap; }
  .nothing-to-declare-claim p.c1.stacked .ln { display: block; white-space: nowrap; }
  /* The 18 characters occupy 16.2 em in Geist Mono, including .3 em of tracking per character.
     Keep the chapter's display size where possible and fit the heading to the reading column elsewhere. */
  .nothing-to-declare-head { container-type: inline-size; font-size: clamp(26px, 2.5cqi, 34px); margin: 0 0 16px; }
  .nothing-to-declare-head .th-title { display: block; font-size: min(1em, calc((100cqi - 1px) / 16.2)); line-height: 1; font-weight: 700; letter-spacing: .3em; text-transform: uppercase; color: var(--ink); white-space: nowrap;
    -webkit-mask-image: repeating-linear-gradient(to bottom, #000 0 2px, rgba(0, 0, 0, .5) 2px 3px); mask-image: repeating-linear-gradient(to bottom, #000 0 2px, rgba(0, 0, 0, .5) 2px 3px); }
  /* The account as a schematic in type, in the table of numbers. */
  .tplan-wrap { container-type: inline-size; margin: 0 0 14px; }
  pre.tplan { margin: 0; font: 400 clamp(9.5px, calc(100cqi / 41), 19px)/1.3 var(--mono, 'Geist Mono', monospace); color: var(--ink); white-space: pre; overflow: hidden; }
  pre.tplan.narrow { display: none; font-size: clamp(9.5px, calc(100cqi / 33.6), 15px); }
  @container (max-width: 560px) { pre.tplan.wide { display: none; } pre.tplan.narrow { display: block; } }
  pre.tplan .q { color: var(--dim); } pre.tplan .a { color: var(--fall, #F39523); } pre.tplan .g { color: var(--slate, #6B7482); } pre.tplan .f { color: var(--accent, #79CDBF); } pre.tplan .p { color: var(--accent-strong, #C7F8E7); } pre.tplan b { font-weight: 700; }
  /* 8 December 2026: the exhibit's name is a line of its own between WHAT IT MEANS and the drawing. It is 46 px at most and never wider than the
     drawing's column, so that in the two-column layout it runs from the drawing's left edge to its right edge. */
  .nothing-to-declare-line { grid-column: 1 / -1; display: grid; grid-template-columns: subgrid; margin: 30px 0 18px; }
  .nothing-to-declare-line > .nothing-to-declare-head { grid-column: 1; min-width: 0; margin: 0; font-size: 46px; }
  .nothing-to-declare-line .th-title { font-size: min(1em, calc((100cqi - 1px) / 15.9)); margin-right: -.3em; }      /* 15.9: the 18 characters without the tracking after the last one */
  /* Room above and below the name: 1.5rem plus the layout's gap above, 1.75rem below. From 74rem the layout is a grid and its row gap is part of
     that room. From 62rem to 74rem it is one column with no gap (marks-reader.css), so the margins hold all of it. Found by the audit of
     8 December at 1,280 by 720, where the first form left the name resting on the drawing's caption. */
  @container edition (min-width: 62rem) { .nothing-to-declare-line { margin: calc(1.5rem + clamp(1.5rem, 3cqi, 3rem)) 0 1.75rem; } }
  @container edition (min-width: 74rem) { .nothing-to-declare-line { margin: 1.5rem 0 calc(1.75rem - clamp(1.5rem, 3cqi, 3rem)); } }`;

  // One window's account, in trillion 2021 rubles and in shares of the opening total.
  function account(D, w) {
    const by = {}; D.status[w].rows.forEach(r => { by[r.key] = r; });
    const n = D.national[w], open = n.fj_open, close = n.fj_close, ns = by.nostatement.open;
    return { open, close, ns, remainder: D.status[w].closing_remainder, lanes: ORDER.map(k => ({ key: k, open: by[k].open, close: by[k].close, share: by[k].share, kept: 100 * by[k].close / open })),
      fall: 100 * (1 - close / open), nsShare: by.nostatement.share, nsOfFall: close < open ? ns / (open - close) : 0, rest: 100 * (close / (open - ns) - 1), carry: 100 * ((close + ns) / open - 1), carried: close + ns, ofAll: 100 * open / (n.fj_open + n.other_open) };
  }

  const ALL = ['head', 'stack', 'nums', 'plan', 'zero'];      // round 8: 'course', the word along the pipe, is gone

  function mount(layout, D) {
    const NUM = t => '<strong>' + t + '</strong>';
    layout.classList.add('nothing-to-declare-headed', 'nothing-to-declare-alt');
    if (!document.getElementById('nothing-to-declare-css')) { const st = document.createElement('style'); st.id = 'nothing-to-declare-css'; st.textContent = CSS; document.head.appendChild(st); }
    const HEAD = '<div class="nothing-to-declare-line"><div class="nothing-to-declare-head"><span class="th-title">Nothing to Declare</span></div></div>';
    layout.innerHTML = '<div class="nothing-to-declare-claim"><b>What it means</b><p class="c1">Appraising the drop by <em>reported</em> sales alone may overstate it.</p><p class="c2"><span>Still-registered firms without a statement three years later accounted for ' + NUM('17.0%') + ' of 2021 sales, up from ' + NUM('7.5%') + ' in 2015.</span> <span>Counting their unknown 2024 sales as zero explains about half the ' + NUM('34.7%') + ' decline.</span></p></div>' + HEAD + `
      <figure class="fig nothing-to-declare" data-fig="nothing-to-declare">
        <div class="yearline"><span class="label"></span></div>
        <div class="nothing-to-declare-canvas"><canvas role="img"></canvas></div>
        <p class="labnote"></p>
        <div class="ctl"><span class="label">Window</span>
          <div class="twin" role="radiogroup" aria-label="Window"><button type="button" class="btn" role="radio" data-w="w2021" aria-checked="true">2021 to 2024</button><button type="button" class="btn" role="radio" data-w="w2015" aria-checked="false">2015 to 2018</button></div>
          <button type="button" class="btn tplay" aria-label="Play the four stages from the start">Play</button>
        </div>
      </figure>
      <div class="interpretation nothing-to-declare-read">
        <p class="t-lead">Appraising the drop by reported sales alone may overstate it.</p>
        <ol class="tstages">${[1, 2, 3, 4].map(k => '<li><button type="button" class="tstage" data-stage="' + k + '" aria-pressed="false">' + MARK + '<b></b><span></span></button></li>').join('')}</ol>
        <p class="ref">In the dissertation: <a class="cornered" href="/research/dissertation.pdf#page=149">Section 3.5.2</a>, Section 3.5.6, Table 3.5, Figure 3.7</p>
      </div>`;
    {  // Fit the claim to the available width.
      const cb = layout.querySelector('.nothing-to-declare-claim'), c1 = cb.querySelector('.c1'), n = c1.textContent.length; let last = 0;
      // Where one line would be under 26 px, the sentence is cut into lines of near-equal length (the fewest at which the
      // size reaches 24 px, four at most, and never with one line much shorter than the rest), every line is set at the size at which the longest fills the measure, and a line that is a
      // letter or two short is spaced out to the same width. The words keep their order and nothing is hyphenated.
      const WORDS = [...c1.childNodes].flatMap(nd => nd.textContent.split(' ').filter(Boolean).map(t => ({ t, em: nd.nodeName === 'EM' }))), ONE = c1.innerHTML;
      const len = ws => ws.reduce((a, q) => a + q.t.length, 0) + ws.length - 1;
      const cut = (ws, k) => {                                    // the split into k lines with the shortest longest line
        let best = null; const go = (i, left, acc) => { if (left === 1) { const lines = acc.concat([ws.slice(i)]), ns = lines.map(len), L = Math.max(...ns), m = Math.min(...ns); if (!best || L < best.L || (L === best.L && m > best.m)) best = { lines, L, m }; return; } for (let j = i + 1; j <= ws.length - (left - 1); j++) go(j, left - 1, acc.concat([ws.slice(i, j)])); };
        go(0, k, []); return best; };
      const fitClaim = () => { const w = cb.clientWidth; if (!w || w === last) return; last = w; const cs = getComputedStyle(c1), room = w - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2, one = Math.floor(10 * room / (0.6 * n)) / 10;
        if (one >= 26) { if (c1.classList.contains('stacked')) { c1.classList.remove('stacked'); c1.innerHTML = ONE; } c1.style.fontSize = clamp(one, 22, 48) + 'px'; return; }
        let pick = null; for (let k = 2; k <= 4; k++) { const q = cut(WORDS, k); q.s = Math.min(44, Math.floor(10 * room / (0.6 * q.L)) / 10); if (!pick || q.m >= 0.7 * q.L) pick = q; if (q.s >= 24 && q.m >= 0.7 * q.L) break; }      // a split with one short line is passed over
        c1.classList.add('stacked'); c1.style.fontSize = pick.s + 'px';
        c1.innerHTML = pick.lines.map(ws => { const m = len(ws), extra = (room - 0.6 * pick.s * m) / m; return '<span class="ln"' + (extra > 0.05 && extra <= 0.09 * pick.s ? ' style="letter-spacing:' + extra.toFixed(2) + 'px"' : '') + '>' + ws.map(q => (q.em ? '<em>' + q.t + '</em>' : q.t)).join(' ') + '</span>'; }).join(''); };
      new ResizeObserver(() => requestAnimationFrame(fitClaim)).observe(layout); fitClaim();
    }
    const fig = layout.querySelector('figure'), box = fig.querySelector('.nothing-to-declare-canvas'), canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
    const items = [...layout.querySelectorAll('.tstage')], css = getComputedStyle(fig), tok = (n, d) => (css.getPropertyValue(n).trim() || d);
    const T = { stage: tok('--stage', '#03060E'), ink: tok('--ink', '#ECEEF1'), muted: tok('--muted', '#B4C0D0'), dim: tok('--dim', '#7D889C'), flow: tok('--accent', '#79CDBF'), pale: tok('--accent-strong', '#C7F8E7'),
      deep: tok('--accent-deep', '#1C8383'), gone: tok('--slate', '#6B7482'), warn: tok('--fall', '#F39523'), cursor: tok('--cursor', '#DB78B1'), live: tok('--cursor-live', '#EB9AC6'), font: css.fontFamily || 'monospace' };
    const TONE = [T.flow, T.pale, T.deep, T.flow, T.flow];        // colour by year: one colour for the opening year, and at the seam each pipe takes the page's status colour
    const HUE = [T.flow, T.pale, T.deep, T.warn, T.gone];         // colour by group: a pipe keeps one colour from the block on. Cyan steps for the groups with a closing statement, the site's amber and slate for those without
    const GHOST = 0.2;                                            // colour by group: the part of a pipe that the closing record no longer shows keeps a fifth of its colour
    const ACC = { w2021: account(D, 'w2021'), w2015: account(D, 'w2015') };
    const both = f => Math.max(f(ACC.w2021), f(ACC.w2015));
    const OMAX = both(a => a.open), CMAX = both(a => Math.max(a.open, a.close + a.ns)), OVER = both(a => Math.max(0, a.lanes[0].close - a.lanes[0].open));
    const keepClosingLabels = document.documentElement.dataset.edition === 'synthesis';
    const state = { period: 'w2021', pin: 0, hover: 0, lane: -1, valve: false, orangeHover: false, colour: 'group' };

    // ---- a clock, and the values that move on it: the opening run, the window, the level (0 opening, 1 closing), and the focus on each stage
    const clock = { t: 0 }; let dirty = true, W = 0, H = 0, S = 0, raf = 0, G = {}, said = '', lastDrawing = null;
    const scale = () => (devicePixelRatio || 1) * (box.currentCSSZoom || 1);      // device pixels to one of the canvas's own: the screen's ratio times the page's zoom, so the drawing stays sharp when the page is enlarged
    const mark = () => { dirty = true; if (!raf) raf = requestAnimationFrame(frame); };      // a change asks for a frame. No frame is asked for while the drawing is still
    try {                                         // the page's own font file again, as a second family with stylistic set 9 (the plain zero) switched on
      let src = ''; for (const sh of document.styleSheets) { let rules; try { rules = sh.cssRules; } catch (e) { continue; } for (const r of rules) if (r.type === 5 && /Geist Mono/.test(r.style.getPropertyValue('font-family'))) src = r.style.getPropertyValue('src').replace(/url\((['"]?)([^'")]+)\1\)/g, (m, q, u) => 'url("' + (/^data:/.test(u) ? u : new URL(u, sh.href || location.href).href) + '")'); }
      if (src) { const ff = new FontFace('Geist Mono Plain Zero', src, { weight: '100 900', featureSettings: '"ss09"' }); document.fonts.add(ff); ff.load().then(() => { ZF = "'Geist Mono Plain Zero', " + T.font; mark(); if (FROZEN) draw(); }); }
    } catch (e) { /* the slashed zero stays */ }
    const mk = v => ({ from: v, to: v, t0: 0, d: 0, f: ease });
    const val = a => (a.d <= 0 || clock.t >= a.t0 + a.d ? a.to : lerp(a.from, a.to, a.f((clock.t - a.t0) / a.d)));
    const go = (a, to, d, f) => { if (a.to === to && !(a.d > 0 && clock.t < a.t0 + a.d)) return; a.from = val(a); a.to = to; a.t0 = clock.t; a.d = REDUCED ? 0 : d; a.f = f || ease; mark(); };
    const moving = a => a.d > 0 && clock.t < a.t0 + a.d;
    const line = mk(END), era = mk(0), level = mk(1), F = [null, mk(0), mk(0), mk(0), mk(0)], OUT = mk(0);  // OUT runs from 0 (closed) to 1 (open).
    const stageAt = p => (p < 0.55 ? 1 : p < 2.0 ? 2 : p < 3.1 ? 3 : 4);      // the stage a moment of the opening run belongs to
    const playing = () => moving(line);
    function stop() { line.from = line.to = END; line.d = 0; }
    function play() {
      state.pin = 0; state.hover = 0; for (let k = 1; k <= 4; k++) { F[k].from = F[k].to = 0; F[k].d = 0; } level.from = level.to = 1; level.d = 0; OUT.from = OUT.to = 0; OUT.d = 0; note();
      if (REDUCED) { stop(); mark(); return list(); }
      line.from = 0; line.to = END; line.t0 = clock.t; line.d = RUN; line.f = linear; mark(); list();
    }
    function apply() {                                           // the held stage and the stage pointed at set the focus and the level
      const shut = state.pin === 4, f = state.hover || (shut ? 0 : state.pin);      // with the valve turned nothing falls back: the drawing shows the other count
      for (let k = 1; k <= 4; k++) go(F[k], f === k ? 1 : 0, 0.26);
      go(level, state.pin === 1 || state.pin === 2 ? 0 : 1, 0.95, soft);
      go(OUT, shut ? 1 : 0, 0.7, soft);
      list(); note();
    }
    function hold(k) { if (playing()) stop(); state.pin = state.pin === k ? 0 : k; apply(); }
    function point(k) { if (state.hover === k || playing()) return; state.hover = k; apply(); }      // the opening run is not cut short by a pointer that happens to lie on the drawing. A click ends it

    // ---- drawing
    const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    function mix(a, b, t) { if (t <= 0) return a; if (t >= 1) return b; const p = hex(a), q = hex(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(',') + ')'; }
    let ZF = '';                                                  // craft=zero: the family that carries the typeface's plain zero, once it has loaded
    function font(size, weight, caps, plain) { ctx.font = (weight || 500) + ' ' + size + 'px ' + (plain && ZF ? ZF : T.font); if ('letterSpacing' in ctx) ctx.letterSpacing = (caps ? 0.08 * size : 0) + 'px'; }
    function width(s, size, weight, caps) { font(size, weight, caps); const w = ctx.measureText(caps ? String(s).toUpperCase() : s).width; if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'; return w; }
    function text(s, x, y, o) {
      o = o || {}; const a = o.alpha == null ? 1 : o.alpha; if (a <= 0.004) return;
      ctx.save(); ctx.globalAlpha = a; font(o.size || 12, o.weight, o.caps, o.plain); ctx.fillStyle = o.color || T.muted; ctx.textAlign = o.align || 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(o.caps ? String(s).toUpperCase() : s, x, y); ctx.restore();
    }
    // Large figures in the site's striped display style: eight bars to the height of a figure, with half-strength hairline gaps.
    function big(s, x, y, size, align, alpha, color) {
      if (alpha <= 0.004) return; text(s, x, y, { size, weight: 700, color: color || T.ink, align, alpha, plain: true });
      const w = width(s, size, 700), x0 = align === 'right' ? x - w : x, cap = 0.715 * size, pitch = cap / 8, dpr = S || 1;
      ctx.save(); ctx.globalAlpha = 0.5 * alpha; ctx.fillStyle = T.stage;
      for (let i = 1; i < 8; i++) ctx.fillRect(x0 - 1, Math.round((y - cap + i * pitch) * dpr) / dpr, w + 2, Math.max(1, Math.round(dpr)) / dpr);
      ctx.restore();
    }
    const rect = (x, y, w, h, color, a) => { if (w <= 0 || h <= 0 || a <= 0.004) return; ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = color; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1; };
    // A band between two places across the drawing: its top edge is a function of x, and its thickness is the same all along.
    function band(x0, x1, top, thick, color, a) {
      if (x1 - x0 <= 0.2 || a <= 0.004 || thick <= 0.02) return;
      const n = Math.max(2, Math.ceil((x1 - x0) / 5)), pts = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); pts.push([x, top(x)]); }
      ctx.save(); ctx.globalAlpha = a;
      if (thick < 2.4) { ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.5, thick); ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1] + thick / 2) : ctx.moveTo(p[0], p[1] + thick / 2))); ctx.stroke(); }
      else { ctx.fillStyle = color; ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); for (let i = n; i >= 0; i--) ctx.lineTo(pts[i][0], pts[i][1] + thick); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    }
    function stroke(pts, color, a, lw, dash) { if (a <= 0.004 || pts.length < 2) return; ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash); ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore(); }
    // 8 December 2026: the valve is a handwheel seen from its face: rim, five spokes, hub. It turns three quarters of a turn, anticlockwise to open, as a handwheel
    // does. It is the site's fuchsia, because the valve is a control, on a ground of the stage's colour. q runs from 0 (shut) to 1 (open).
    function wheel(cx, cy, v, q, al) {
      const col = state.valve ? T.live : T.cursor, r = v / 2 + 2, disc = rr => { ctx.beginPath(); ctx.arc(0, 0, rr, 0, 2 * Math.PI); };
      ctx.save(); ctx.globalAlpha = al; ctx.translate(cx, cy); ctx.strokeStyle = col; ctx.lineWidth = 2.5;
      ctx.fillStyle = T.stage; disc(r); ctx.fill(); disc(r - 1.25); ctx.stroke();
      ctx.rotate(-q * 1.5 * Math.PI); ctx.lineWidth = 2; ctx.beginPath();
      for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / 5; ctx.moveTo(0, 0); ctx.lineTo((r - 2.5) * Math.cos(a), (r - 2.5) * Math.sin(a)); }
      ctx.stroke(); ctx.fillStyle = col; disc(4); ctx.fill();
      ctx.restore();
    }
    const curve = (x0, x1, f) => { const n = Math.max(2, Math.ceil((x1 - x0) / 5)), pts = []; for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); pts.push([x, f(x)]); } return pts; };

    // Where everything stands for a window between the two (e), a level (L) and the canvas's size.
    function geometry(e, L) {
      const u = G.u, v = f => ORDER.map((_, i) => lerp(f(ACC.w2021.lanes[i]), f(ACC.w2015.lanes[i]), e)), open = v(l => l.open), close = v(l => l.close);
      const b = open.map(o => o * u), fill = close.map(c => c * u), yA = [], yB = [], yD = [], th = [];
      const remainder = lerp(ACC.w2021.remainder, ACC.w2015.remainder, e);
      let co = 0, cc = 0;
      for (let i = 0; i < 5; i++) {
        yA[i] = G.yT + co * u; yB[i] = G.yL + co * u + i * G.gap;       // the pipes spread up and down from the block: two gaps above its middle, two below
        yD[i] = G.yT + lerp(co, cc, L) * u;                      // where the pipe meets the closing column
        th[i] = i === NS || i === GONE ? b[i] : lerp(b[i], fill[i], L);
        co += open[i]; cc += i === NS ? open[i] : close[i];
        if (i === 2) cc += remainder;
      }
      const total = co, shown = lerp(total, close[0] + close[1] + close[2] + remainder, L);
      const left = i => x => (x <= G.bw ? yA[i] : x >= G.xF1 ? yB[i] : yA[i] + (yB[i] - yA[i]) * soft((x - G.bw) / G.fan));
      const right = i => x => (x <= G.xF2 ? yB[i] : x >= G.xB2 ? yD[i] : yB[i] + (yD[i] - yB[i]) * soft((x - G.xF2) / G.fan));
      return { open, close, b, fill, yA, yB, yD, th, total, shown, remainder, left, right };
    }

    const vSide = g => clamp(Math.round(g.b[NS] + 8), G.valve, 46);

    function laneLabel(i, names, g) {
      const [full, short] = names[ORDER[i]];
      const room = G.narrow ? G.xF2 - G.xF1 : G.xE - G.xR;
      const name = width(full, G.name, 500, true) <= room ? full : short;
      const kept = i === NS ? '' : i === GONE ? '0%' : n1.format(100 * g.close[i] / g.total) + '%';
      return { name, kept, heavy: i === NS ? 700 : 500 };
    }

    // Only state() requests these measurements. Sample the last frame without redrawing it.
    function inspectDrawing() {
      if (!lastDrawing) return {};
      const { g, key, L, late, xName, focus4, open, close, change } = lastDrawing;
      const { xT, xF1, xF2, xB2, headY } = G;
      const heading = YEARS[key][0] + ' sales';
      const headWidth = width(heading, G.small, 500, true);
      let clear = Infinity;
      for (let x = xT - 9 - headWidth; x <= xT - 9 + 0.01; x += Math.max(1, headWidth / 40)) {
        for (let j = 0; j < ORDER.length; j++) {
          const top = g.left(j)(x), bottom = top + Math.max(g.b[j], 1.5);
          clear = Math.min(clear, Math.max(top - headY, headY - 0.715 * G.small - bottom));
        }
      }
      const info = {
        focus4: +focus4.toFixed(3), open: +open.toFixed(3), close: +close.toFixed(3), change: +change.toFixed(3),
        slot: [Math.round((xB2 + W) / 2), Math.round(g.yD[NS] + g.b[NS] / 2)],
        bend: [Math.round((xF2 + xB2) / 2), Math.round(g.right(NS)((xF2 + xB2) / 2) + g.b[NS] / 2)],
        head: { text: heading, clear: +clear.toFixed(2), at: +headY.toFixed(2) }
      };
      if (G.narrow) return info;
      const names = NAMES(YEARS[key]);
      const edge = {
        level: +L.toFixed(3), head: xT + 10, rest: G.xR, name: +xName.toFixed(2), bendsEnd: xF1,
        share: +(xName - (xT - 9)).toFixed(2), below: 1e9, above: 1e9, figure: 1e9
      };
      for (let i = 0; i < ORDER.length; i++) {
        const { name, kept, heavy } = laneLabel(i, names, g);
        const length = width(name, G.name, 500, true), base = g.yB[i] - 9;
        for (let x = xName; x <= xName + length + 0.01; x += Math.max(1, length / 60)) {
          edge.below = Math.min(edge.below, g.right(i)(x) - base);
          for (let j = 0; j < i; j++) {
            const bottom = g.right(j)(x) + Math.max(g.b[j], 1.5);
            edge.above = Math.min(edge.above, base - 0.715 * G.name - bottom);
          }
        }
        if (late > 0.004 && kept) edge.figure = Math.min(edge.figure, xName - (xT + 10 + width(kept, G.num, heavy)));
      }
      for (const k of ['below', 'above', 'figure']) edge[k] = +edge[k].toFixed(2);
      return { ...info, edge };
    }

    function draw() {
      const e = val(era), key = e > 0.5 ? 'w2015' : 'w2021', [y0, y1] = YEARS[key], cur = ACC[key], run = playing(), p = run ? val(line) : END;
      const d1 = run ? soft(clamp(p / 0.6, 0, 1)) : 1, fr = run ? soft(clamp((p - 0.5) / 1.4, 0, 1)) : 1, L = run ? soft(clamp((p - 2.0) / 1.1, 0, 1)) : val(level);
      const a = [0, val(F[1]), val(F[2]), val(F[3]), val(F[4])];      // 8 December 2026: the opening run no longer ends on the amber pipe alone
      // how strongly a part is drawn: 1 in focus or with no focus, DIM out of focus
      const em0 = (part, i) => { const m2 = part === 'left' ? 1 : part === 'right' ? 1 - L : 0; return 1 - (1 - DIM) * Math.max(a[1] * (part === 'block' ? 0 : 1), a[2] * (1 - m2), a[3] * (part === 'right' ? 0 : 1), a[4] * (i === NS ? 0 : 1)); };
      // Focus restores full contrast. With no selection, dim the other four groups.
      const focus = Math.max(a[1], a[2], a[3], a[4]);
      const rest = (i, letters) => i < 0 || i === NS ? 1 : lerp(letters ? REST_TEXT : REST_FILL, 1, focus);
      const em = (part, i, letters) => em0(part, i) * rest(i, letters);
      // round 8: the whole canvas is cleared in its own pixels. A clear in the drawing's units ended at a fraction of a pixel when the page is
      // enlarged, and the last column could keep what earlier frames drew there. Nothing is drawn outside the drawing's own area.
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(S, 0, 0, S, 0, 0);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
      const g = geometry(e, L), u = G.u, { bw, xF1, xT, xF2, xB2 } = G, front = lerp(bw, W + 1, fr), nm = NAMES([y0, y1]), sL = soft(L);
      const seen = x => clamp((front - x) / 46, 0, 1), late = clamp((L - 0.68) / 0.32, 0, 1), lw = G.narrow ? 1.25 : 1.5;

      const grp = state.colour === 'group', hue = i => (grp ? HUE[i] : T.flow), mark4 = grp ? T.warn : T.flow, q = val(OUT), dashNS = G.narrow ? [5, 4] : [7, 5];
      const xq = lerp(xT, W + 1, q), qa = clamp((xq - xB2) / Math.max(1, W - xB2), 0, 1);      // valve open: the fill runs on from the seam, and the closing total grows as it arrives
      // The opening block uses the same emphasis as its five pipes.
      if (grp) {
        const sorted = run ? soft(clamp((p - 0.55) / 0.55, 0, 1)) : 1;
        if (sorted < 0.004 && a[4] < 0.004 && Math.abs(rest(NS) - rest(0)) < 0.004) {
          rect(0, G.yT, bw - 2, g.total * u * d1, T.flow, em0('block', -1) * rest(0));
        } else {
          for (let i = 0; i < ORDER.length; i++) {
            let alpha = em0('block', -1) * rest(i);
            if (i === NS) alpha = Math.max(alpha, a[4] * sorted);
            rect(0, G.yT + (g.yA[i] - G.yT) * d1, bw - 2, Math.max(g.b[i], 0.6) * d1, mix(T.flow, HUE[i], sorted), alpha);
          }
        }
      }

      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, front, H); ctx.clip();        // the pipes draw on from the block, in the direction of flow
      for (let i = 0; i < 5; i++) {
        const b = Math.max(g.b[i], 0.02), yB = g.yB[i], eL = em('left', i), eR = em('right', i), tone = grp ? HUE[i] : mix(T.flow, TONE[i], L);
        // the opening half: a full pipe from the block to the seam
        band(bw, xT, g.left(i), b, hue(i), eL);
        if (i === GONE) {                                         // dissolved: the pipe draws back to the seam and is closed there
          const xe = lerp(W, xT, sL);
          if (xe > xT + 0.5) { ctx.save(); ctx.beginPath(); ctx.rect(xT, 0, xe - xT, H); ctx.clip(); band(xT, xB2, g.right(i), b, hue(i), eR); rect(xB2 + 2, g.yD[i], W - xB2 - 2, b, hue(i), eR); ctx.restore(); }
          rect(xT - 0.75, yB - 4, 1.5, b + 8, T.ink, 0.7 * L * eR);
          continue;
        }
        if (i === NS) {                                           // no closing statement: the fill fades and the walls go on dashed
          const dash = dashNS, top = g.right(i), bot = x => top(x) + b;
          const faint = grp ? 0.13 : 0.07;
          // The dashed pipe reaches the closing column even when the valve is closed.
          band(xT, xB2, top, b, mark4, (1 - L) * eR); rect(xB2 + 2, g.yD[i], W - xB2 - 2, b, mark4, (1 - L) * eR);
          band(xT, xB2, top, b, mark4, faint * L * eR); rect(xB2 + 2, g.yD[i] + SLOT, W - xB2 - 2, b - SLOT, mark4, faint * L * eR);
          const box = [[xB2 + 2, g.yD[i] + SLOT + 1], [W - 1, g.yD[i] + SLOT + 1], [W - 1, g.yD[i] + b - 1], [xB2 + 2, g.yD[i] + b - 1]];
          stroke(curve(xT + 2, xB2 + 2, x => top(x) + 1 + SLOT * clamp((x - xF2) / (xB2 - xF2), 0, 1)).concat([box[1], box[2]]), mark4, L * eR, lw + 0.5, dash);
          stroke(curve(xT + 2, xB2 + 2, x => bot(x) - 1).concat([box[2]]), mark4, L * eR, lw + 0.5, dash);
          if (q > 0.004) {                                      // valve open: the pipe fills in its colour from the seam on and runs into the closing column at its opening width
            ctx.save(); ctx.beginPath(); ctx.rect(xT, 0, xq - xT, H); ctx.clip();
            band(xT, xB2, top, b, mark4, L * eR); rect(xB2 + 2, g.yD[i], W - xB2 - 2, b, mark4, L * eR);
            ctx.restore();
          }
          continue;
        }
        // a pipe with a closing statement: the fill steps to the closing level and takes the status's colour
        const t = Math.max(g.th[i], 0.02);
        band(xT, xB2, g.right(i), t, tone, eR); rect(xB2 + 2, g.yD[i], W - xB2 - 2, t, tone, eR);
        if (b - t > 1.2 && grp) rect(xT, yB + t, xF2 - xT, b - t, HUE[i], GHOST * L * eR);
        else if (b - t > 1.2) { stroke([[xT, yB + b - lw / 2], [xF2, yB + b - lw / 2], [xF2, yB + t]], T.flow, 0.8 * L * eR, lw); rect(xT, yB + t, xF2 - xT, b - t, T.flow, 0.05 * L * eR); }      // by year: the pipe's wall keeps the opening width, and the empty part is what is no longer recorded
        else if (t - b > 1.2) stroke([[xT + 2, yB + b], [xF2, yB + b]], T.stage, 0.55 * L * eR, lw);      // closing sales above the opening level: the opening width shows as a line inside the fill
      }
      // One tick per pipe, except where the valve marks the start of the closing record.
      for (let i = 0; i < GONE; i++) {
        if (i !== NS) rect(xT - 0.75, g.yB[i] - 4, 1.5, Math.max(g.b[i], 1.5) + 8, T.ink, 0.7 * L * em('right', i));
      }
      {
        const v = vSide(g), cx = xT, cy = g.yB[NS] + g.b[NS] / 2, al = clamp(L * 2 - 0.6, 0, 1) * Math.max(em('right', NS), 0.6);
        if (al > 0.004) wheel(cx, cy, v, q, al);
      }
      ctx.restore();

      // The frame grows with the amount added by the valve.
      { const fh = (g.shown + qa * g.open[NS]) * u;
        if (front >= W) stroke([[xB2 + 2.75, G.yT + 0.75], [W - 0.75, G.yT + 0.75], [W - 0.75, G.yT + fh - 0.75], [xB2 + 2.75, G.yT + fh - 0.75], [xB2 + 2.75, G.yT + 0.75]], grp ? T.dim : T.flow, (grp ? 0.9 : 0.6) * L * em('right', -1), lw); }
      // Mark the remaining gap down to the opening total.
      if (front >= W) { const y0 = G.yT + (g.shown + g.open[NS]) * u + 2.75, y1 = G.yT + g.total * u - 0.75; if (y1 - y0 > 3) stroke([[xB2 + 2.75, y0], [W - 0.75, y0], [W - 0.75, y1], [xB2 + 2.75, y1], [xB2 + 2.75, y0]], T.dim, 0.9 * L * em('right', -1), lw); }

      // ---- lettering: two totals, and for each pipe its name, its share of the opening sales and what the closing record shows
      const eB = em('block', -1), eC = em('right', -1), aR = clamp(L * 3, 0, 1) * (front >= W ? 1 : 0);
      const tb = G.trunk ? G.yT - 8 : G.bigY, ty = G.trunk ? tb - Math.round(0.715 * G.bigT) - 8 : G.years;
      const yc = G.trunk ? G.yT + g.total * u + 8 + Math.round(0.72 * (G.small + 3)) : G.unitY;
      const closingText = keepClosingLabels && state.orangeHover ? 1 : eC;
      const totalText = lerp(closingText, 1, q);
      // As the closing shares appear, move the names to the right to make room.
      const xName = lerp(xT + 10, G.xR, soft(clamp(L / 0.68, 0, 1)));
      lastDrawing = { g, key, L, late, xName, focus4: a[4], open: eB, close: totalText, change: totalText };
      text(y0, 0, ty, { size: G.small, caps: true, alpha: clamp(d1 * 2, 0, 1) * eB });
      big('₽' + n1.format(g.total * d1), 0, tb, G.bigT, 'left', clamp(d1 * 2, 0, 1) * eB);
      text(y1, W, ty, { size: G.small, caps: true, align: 'right', alpha: aR * closingText });
      text(y0 + ' sales', xT - 9, G.headY, { size: G.small, caps: true, align: 'right', alpha: seen(xT - 60) * em('left', NS) });
      text(G.narrow ? y1 + ' record' : 'three years later', xT + 10, G.headY, {
        size: G.small, caps: true, alpha: (G.narrow ? late : Math.max(late, seen(G.xR + 40))) * em('right', NS)
      });
      big('₽' + n1.format(g.shown + qa * g.open[NS]), W, tb, G.bigT, 'right', aR * totalText, mix(T.ink, mark4, qa));
      { const tot = 100 * ((g.close[0] + g.close[1] + g.close[2] + g.remainder + qa * g.open[NS]) / g.total - 1); text((tot < 0 ? '\u2212' : '+') + n1.format(Math.abs(tot)) + '%', W, yc, { size: G.small + 3, weight: 700, color: mix(T.ink, mark4, qa), align: 'right', alpha: late * totalText * (front >= W ? 1 : 0) }); }
      if (g.remainder > 0 && front >= W) {
        rect(xB2 + 2, G.yT + u * (g.shown - g.remainder), W - xB2 - 2, g.remainder * u, T.muted, late * lerp(eC, 1, q));
      }
      for (let i = 0; i < 5; i++) {
        const yB = g.yB[i], base = yB - 9, eL = em('left', i, true), eR = em('right', i, true), quiet = i === 2;
        const { name, kept, heavy } = laneLabel(i, nm, g);
        const share = n1.format(lerp(ACC.w2021.lanes[i].share, ACC.w2015.lanes[i].share, e)) + '%';
        const aL = seen(xT - 60);
        text(share, xT - 9, base, { size: G.num, weight: heavy, color: quiet ? T.muted : T.ink, align: 'right', alpha: aL * eL });
        if (G.trunk) text(name, xName, base, { size: G.name, caps: true, color: i === NS ? T.ink : quiet ? T.dim : T.muted, alpha: seen(G.xR + 40) * eR });      // a name is a status in the closing year: it stands on the closing side and takes that side's strength
        else text(name, G.xN, base - G.num - 5, { size: G.name, caps: true, color: quiet ? T.dim : T.muted, alpha: aL * eL });
        text(kept, xT + 10, base, { size: G.num, weight: heavy, color: i === NS ? mark4 : quiet || i === GONE ? T.muted : T.ink, alpha: late * eR });
        if (i === NS && !G.narrow && g.b[i] >= 22) {
          const cx = (xT + xF2) / 2 + vSide(g) / 4, cy = yB + g.b[i] / 2 + 4.5, sz = G.name - 1, room = xF2 - xT - vSide(g) / 2 - 16;
          const now = ['counted at their ' + y0 + ' sales', 'at their ' + y0 + ' sales', 'as in ' + y0].find(t => width(t, sz, 700, true) <= room) || '';
          // valve open: the fill runs over the label. The words for an empty pipe go as the fill reaches them, and the words for the
          // filled pipe come once it has passed, in the ground's colour, as the word on the pipe before the seam is set.
          const gone = clamp((xq - (cx - width('counted as zero', sz, 500, true) / 2 - 8)) / 22, 0, 1), come = clamp((xq - (cx + width(now, sz, 700, true) / 2 + 8)) / 36, 0, 1);
          text('counted as zero', cx, cy, { size: sz, caps: true, color: mark4, align: 'center', alpha: late * eR * (1 - gone) });
          if (come > 0.004) text(now, cx, cy, { size: sz, weight: 700, caps: true, color: T.stage, align: 'center', alpha: late * eR * come });
        }
      }
      ctx.restore();      // the clip of the drawing's area
      const descriptionKey = key + ':' + (state.pin === 4);
      if (said !== descriptionKey) {
        said = descriptionKey;
        const amounts = cur.lanes.map(l => {
          const label = nm[l.key][0] + ', ' + n1.format(l.share) + '% of opening sales';
          if (l.key === 'nostatement') return label + ', no closing statement';
          if (l.key === 'dissolved') return label;
          return label + ', ' + n1.format(l.close * 1000) + ' billion rubles in ' + y1;
        }).join('. ');
        const extra = cur.remainder > 0 ? ' The closing total includes a further ' + Math.round(cur.remainder * 1000) + ' billion rubles.' : '';
        const valve = state.pin === 4 ? ' The open valve counts firms with no closing statement at opening sales, bringing the total to ' + n1.format(cur.carried) + ' trillion.' : '';
        canvas.setAttribute('aria-label', y0 + ' opening sales of ' + n1.format(cur.open) + ' trillion 2021 rubles. '
          + y1 + ' recorded closing sales of ' + n1.format(cur.close) + ' trillion. ' + amounts + '.' + extra + valve);
      }
    }

    // ---- the words beside and under the drawing
    function words() {
      const [y0, y1] = YEARS[state.period], A = ACC[state.period], lower = A.fall >= 0;
      const part = A.ofAll >= 17.5 && A.ofAll < 19.6 ? 'nearly a fifth of' : n1.format(A.ofAll) + '% of';
      const half = A.nsOfFall >= 0.45 && A.nsOfFall <= 0.55;
      const stages = [
        [y0, 'Firms in Russia with foreign or joint ownership sold ' + n1.format(A.open) + ' trillion rubles, ' + part + ' all recorded sales.'],
        ['Three years later', 'The same firms, followed by tax ID. Pipes group them by their status in ' + y1 + '. Each pipe’s width represents the group’s ' + y0 + ' sales.'],
        [y1, 'The ' + y1 + ' record shows ' + n1.format(A.close) + ' trillion, ' + n1.format(Math.abs(A.fall)) + '% ' + (lower ? 'lower' : 'higher') + '. The fill of each pipe shows its group’s recorded sales.' + (A.remainder > 0 ? ' The closing total includes a further ' + Math.round(A.remainder * 1000) + ' billion rubles.' : '')],
        ['Sales at firms without a statement', 'Firms that are still registered and have no ' + y1 + ' statement held ' + n1.format(A.nsShare) + '% of the ' + y0 + ' sales. ' + (half ? 'Counting their ' + y1 + ' sales as zero accounts for about half the recorded decline.' : 'The total counts their ' + y1 + ' sales as zero.')
          + ' Open the valve to count them at their ' + y0 + ' sales. The total is then ' + n1.format(Math.abs(A.carry)) + '% ' + (A.carry < 0 ? 'lower.' : 'higher.')]];
      items.forEach((b, i) => { b.querySelector('b').textContent = stages[i][0]; b.querySelector('span').textContent = stages[i][1]; });
      fig.querySelector('.yearline .label').textContent = 'Sales of firms with foreign or joint ownership in ' + y0 + ', by the firm’s status in ' + y1 + ', trillion 2021 rubles';
      note();
      fig.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-checked', String(b.dataset.w === state.period)));
    }
    // The note under the drawing. Pointing at a pipe replaces it with that pipe's two amounts in rubles.
    const amount = v => (v >= 0.95 ? n1.format(v) + ' trillion' : n1.format(v * 1000) + ' billion');
    function note() {
      const [y0, y1] = YEARS[state.period], A = ACC[state.period], el = fig.querySelector('.labnote'); let s, gloss = '', hot = false;
      if (state.lane >= 0) {
        const l = A.lanes[state.lane], nm = NAMES([y0, y1])[l.key][0];
        s = l.key === 'nostatement' ? nm + ': ' + amount(l.open) + ' rubles in ' + y0 + (state.pin === 4 ? ', counted at the same amount for ' + y1 + ' while the valve is open.' : ', counted as zero in the ' + y1 + ' total.')
          : l.key === 'dissolved' ? nm + ': ' + amount(l.open) + ' rubles in ' + y0 + ', none in ' + y1 + '.'
          : nm + ': ' + amount(l.open) + ' rubles in ' + y0 + ', ' + amount(l.close) + ' in the ' + y1 + ' record.';
      } else {
        s = state.pin === 4 ? 'With the valve open, firms with no ' + y1 + ' statement are counted at their ' + y0 + ' sales. What they sold in ' + y1 + ' is unknown.'
          : 'Percentages are shares of the ' + y0 + ' total. Open the valve to count the firms with no ' + y1 + ' statement at their ' + y0 + ' sales.';
        hot = state.pin === 4;
      }
      if (state.lane === 2 && A.remainder > 0) s += ' The closing total also includes ' + Math.round(A.remainder * 1000) + ' billion rubles outside the three observed closing amounts.';
      const sig = gloss + s + (hot ? '\u0001' : '');
      if (el.dataset.sig !== sig) { el.dataset.sig = sig; el.textContent = gloss; if (hot) { const b = document.createElement('b'); b.className = 'vnote'; b.textContent = s; el.append(b); } else el.append(s); }
      el.classList.toggle('on', state.lane >= 0);
    }
    let shown = '';
    function list() {                                            // which lines are at full strength, which stage is held
      const run = playing(), ps = run ? stageAt(val(line)) : 0, f = state.hover || state.pin, sig = [run, ps, f, state.pin, state.hover].join();
      if (sig === shown) return; shown = sig;
      items.forEach((b, i) => { const k = i + 1, lit = f ? f === k : run ? k <= ps : true; b.classList.toggle('dim', !lit); b.classList.toggle('lit', !!f && lit); b.classList.toggle('cur', state.pin === k || (run && !f && ps === k)); b.setAttribute('aria-pressed', String(state.pin === k)); });
      box.classList.toggle('act', !!state.hover);
    }

    // ---- sizes
    function size(stackNames = false) {
      const w = Math.round(box.clientWidth); if (!w) return;
      const narrow = stackNames || w < 620, mid = !narrow && w < 880, u = clamp(w / 220, 1.9, 4.8);
      const name = narrow ? 11.5 : mid ? 12.5 : 14, num = narrow ? 14 : mid ? 16 : 18, bigS = narrow ? 30 : clamp(Math.round(0.05 * w), 38, 54), small = narrow ? 11.5 : 13;
      // 8 December 2026, on a window that is not narrow: each total stands on its trunk, so a trunk is as long as its total (four characters), and the bends give up half of what the trunks take
      const trunk = !narrow, tw = Math.ceil(width('00.0', bigS, 700));
      const bw0 = narrow ? 26 : clamp(Math.round(0.07 * w), 52, 80), fan0 = narrow ? Math.round(0.19 * w) : clamp(Math.round(0.13 * w), 96, 150);
      const bw = trunk ? Math.max(bw0, tw + 2) : bw0, fan = trunk ? Math.max(Math.round(0.75 * fan0), fan0 - Math.round((bw - bw0) / 2)) : fan0;
      const rows = narrow ? name + 5 + num : num, gap = Math.ceil(rows + 9 + Math.max(12, OVER * u + 8)), years = 12, bigY = years + 9 + Math.round(0.715 * bigS), unitY = bigY + 9 + small + 2;
      const hd = Math.round((narrow ? 1.1 : 0.8) * small);        // round 8: the line of the two heads over the columns at the seam. On a narrow window a pipe's name stands under them, so they keep more room
      const yL = Math.ceil(rows + 14) + hd + (trunk ? 14 : 0), yT = Math.max(yL + 2 * gap, unitY + 14);      // the first pipe's top, with its lettering above it, and the two blocks' top: the blocks stand at the middle of the five pipes, under their totals
      const xF1 = bw + fan, xB2 = w - bw, xF2 = xB2 - fan; let xT = Math.round((xF1 + xF2) / 2), xN = 0, xR = 0, xE = 0;
      if (trunk) {
        // Reserve space for the opening shares after the left bends in both windows.
        const cap = 0.72 * name;
        xN = bw + 1;
        for (const k of ['w2021', 'w2015']) { let co = 0; const A = ACC[k];
          for (let i = 0; i < 5; i++) { const o = A.lanes[i].open, yA = yT + co * u, yB = yL + co * u + i * gap, lo = yB - 9 - cap - 6, hi = yB - 3, pB = i ? A.lanes[i - 1].open * u : 0, yAp = yA - pB, yBp = yB - gap - pB;
            let x = xF1; for (; x > bw; x--) { const t = (x - bw) / fan, top = yA + (yB - yA) * soft(t), above = i ? yAp + (yBp - yAp) * soft(t) + pB : -1e9; if (top < hi || above > lo) break; }
            xN = Math.max(xN, x + 1);
            co += o;
          }
        }
        // The names and closing shares must fit before the right bends in both windows.
        let shareW = 0, keptW = 0; xE = w - xN;
        for (const k of ['w2021', 'w2015']) { const A = ACC[k], yBs = [], yDs = [], ths = []; let co = 0, cc = 0;
          for (let i = 0; i < 5; i++) { const l = A.lanes[i]; yBs[i] = yL + co * u + i * gap; yDs[i] = yT + cc * u; ths[i] = (i === NS || i === GONE ? l.open : l.close) * u;
            co += l.open; cc += i === NS ? l.open : l.close; if (i === 2) cc += A.remainder;
            shareW = Math.max(shareW, width(n1.format(l.share) + '%', num, 700));
            keptW = Math.max(keptW, width(i === NS ? '?' : i === GONE ? '0%' : n1.format(100 * l.close / A.open) + '%', num, 700)); }
          for (let i = 0; i < 4; i++) { const lo = yBs[i] - 9 - cap - 6, hi = yBs[i] - 3; let x = xF2;      // the dissolved pipe ends at the seam
            for (; x < xB2; x++) { const t = (x - xF2) / fan, top = yBs[i] + (yDs[i] - yBs[i]) * soft(t), above = i ? yBs[i - 1] + (yDs[i - 1] - yBs[i - 1]) * soft(t) + ths[i - 1] : -1e9; if (top < hi || above > lo) break; }
            xE = Math.min(xE, x - 1); } }
        xT = Math.ceil(xN + shareW + 9); xR = xT + 10 + Math.ceil(keptW) + 16;
        const fits = k => Object.values(NAMES(YEARS[k])).every(([, short]) => xR + width(short, name, 500, true) <= xE);
        if (!fits('w2021') || !fits('w2015')) return size(true);
      } else {
        // The phone layout puts each name above its shares. Center the five names as a single column.
        const widths = Object.values(NAMES(YEARS.w2021)).map(([full, short]) => {
          const long = width(full, name, 500, true);
          return long <= xF2 - xF1 ? long : width(short, name, 500, true);
        });
        xN = Math.max(tw + 8, Math.round(xT - Math.max(...widths) / 2));
      }
      const h = Math.ceil(Math.max(yL + OMAX * u + 4 * gap, yT + CMAX * u) + 12), sc = scale();
      // with the ruble sign a total is five characters where it was four: it is set at the size at which the five are as wide as the four were
      const bigT = Math.floor(10 * bigS * width('00.0', bigS, 700) / width('₽00.0', bigS, 700)) / 10;
      G = { u, narrow, bw, fan, name, num, big: bigS, bigT, small, gap, years, bigY, unitY, yL, yT, xF1, xN, xT, xF2, xB2, valve: narrow ? 20 : 26, trunk, headY: trunk ? 17 : years, xR, xE };
      if (w !== W || h !== H || sc !== S) { W = w; H = h; S = sc; box.style.height = h + 'px'; canvas.width = Math.ceil(w * sc); canvas.height = Math.ceil(h * sc); dirty = true; }      // round 8: never narrower than the drawing
    }
    // The part of the drawing under a point: 1 the opening block, 2 the pipes before the seam, 3 the closing side, 4 the dashed pipe.
    function region(x, y) {
      if (!W || y < 0 || y > H) return 0;
      const g = geometry(val(era), playing() ? 1 : val(level)), i = NS, rows = G.narrow ? G.name + 5 + G.num + 12 : G.num + 12;
      if (x > G.bw + 0.4 * G.fan) { const top = x < G.xT ? g.left(i)(x) : g.right(i)(x), up = x >= G.xF1 && x <= G.xF2 ? rows : 6; if (y >= top - up && y <= top + g.b[i] + 7) return 4; }
      return x < G.bw + 0.4 * G.fan ? 1 : x < G.xT ? 2 : 3;
    }

    // The pipe under a point, for the readout: 0 to 4, or -1.
    function lane(x, y) {
      if (!W || playing() || y < 0 || y > H) return -1;
      const g = geometry(val(era), val(level));
      for (let i = 0; i < 5; i++) {
        if (x >= G.xT && i === GONE) continue;
        const top = x < G.bw ? g.yA[i] : x < G.xT ? g.left(i)(x) : g.right(i)(x), th = Math.max(g.b[i], 9);
        if (x <= G.xB2 + 2 && y >= top - 3 && y <= top + th + 3) return i;
      }
      return -1;
    }
    const valveBox = () => { const g = geometry(val(era), val(level)); return [G.xT, g.yB[NS] + g.b[NS] / 2, vSide(g)]; };      // its centre and its side
    const onValve = (x, y) => { if (!W) return false; const [cx, cy, v] = valveBox(); return Math.abs(x - cx) <= v / 2 + 4 && Math.abs(y - cy) <= v / 2 + 4; };

    // ---- running
    let last = null;
    function frame(now) {
      raf = 0;
      const live = () => moving(line) || moving(era) || moving(level) || moving(OUT) || F.some(f => f && moving(f));
      if (!FROZEN && live() && last != null) clock.t += Math.min(0.05, (now - last) / 1000);
      last = now; list();
      if (live() || dirty) { size(); draw(); dirty = false; }
      if (live()) raf = requestAnimationFrame(frame); else { last = null; list(); }
    }
    new ResizeObserver(() => mark()).observe(box);      // the next frame measures and draws, so the observer itself changes no size
    const xy = ev => { const r = canvas.getBoundingClientRect(); return [(ev.clientX - r.left) * (W / r.width), (ev.clientY - r.top) * (H / r.height)]; };      // the same mapping at any page zoom
    const at = ev => region(...xy(ev));
    function over(ln, vv, orange) {
      if (ln === state.lane && vv === state.valve && orange === state.orangeHover) return;
      state.lane = ln; state.valve = vv; state.orangeHover = orange;
      note(); mark();
    }
    canvas.addEventListener('pointermove', ev => {
      if (ev.pointerType === 'touch') return;
      const [x, y] = xy(ev), area = region(x, y), ln = lane(x, y);
      point(area);
      // The opening block has a lane. The orange pipe's slot at the closing block has only a region.
      over(ln, onValve(x, y), ln === NS || area === 4);
    });
    canvas.addEventListener('pointerleave', () => { point(0); over(-1, false, false); });
    canvas.addEventListener('click', ev => { const [x, y] = xy(ev); if (onValve(x, y)) return hold(4); const k = region(x, y); if (k) hold(k); });
    items.forEach((b, i) => { const k = i + 1; b.addEventListener('click', () => hold(k)); b.addEventListener('pointerenter', ev => { if (ev.pointerType !== 'touch') point(k); }); b.addEventListener('pointerleave', () => point(0)); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) point(k); }); b.addEventListener('blur', () => point(0)); });
    layout.addEventListener('keydown', ev => { if (ev.key === 'Escape' && state.pin) { state.pin = 0; apply(); } });
    fig.querySelector('.tplay').addEventListener('click', play);
    const setPeriod = pd => { if (state.period === pd) return; state.period = pd; go(era, pd === 'w2015' ? 1 : 0, 0.8); words(); note(); };
    fig.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => setPeriod(b.dataset.w)));
    // the four stages play once, when the drawing has come into view
    if (!REDUCED && !FROZEN) { line.from = line.to = 0; new IntersectionObserver((es, ob) => { if (es.some(en => en.isIntersecting)) { ob.disconnect(); play(); } }, { threshold: 0.45 }).observe(box); }
    size(); words(); list(); mark();
    return { play, hold, point, period: setPeriod, region, lane, valveBox,
      state: () => ({
        period: state.period, colour: state.colour, held: state.pin, pointed: state.hover, level: +val(level).toFixed(3),
        out: +val(OUT).toFixed(3), lane: state.lane, valve: 'open', pipe: 'through', drawn: inspectDrawing(),
        type: 'alt', craft: ALL.slice(), note: fig.querySelector('.labnote').textContent, playing: playing(), at: +val(line).toFixed(3),
        size: [W, H], names: G.xN, layout: 'calm', right: !!G.trunk, namesRight: G.xR, namesEnd: G.xE, longNames: !!G.trunk,
        seam: G.xT, flat: [G.xF1, G.xF2], rub: true, big: [G.big, G.bigT], calm: true,
        rows: (() => { const g = geometry(val(era), val(level)); return g.yB.map((y, i) => [Math.round(y * 100) / 100, Math.round(g.b[i] * 100) / 100, Math.round(g.close[i] * G.u * 100) / 100]); })()
      }),
      set(o) {                                                    // for captures: a state set at once, without a move
        if (o.period) { state.period = o.period; era.from = era.to = o.period === 'w2015' ? 1 : 0; era.d = 0; words(); }
        if (o.colour) state.colour = o.colour === 'year' ? 'year' : 'group';
        if (o.held != null) { stop(); state.pin = +o.held; } if (o.pointed != null) state.hover = +o.pointed;
        if (o.lane != null) state.lane = +o.lane;
        const shut = state.pin === 4, f = state.hover || (shut ? 0 : state.pin); for (let k = 1; k <= 4; k++) { F[k].from = F[k].to = f === k ? 1 : 0; F[k].d = 0; } level.from = level.to = state.pin === 1 || state.pin === 2 ? 0 : 1; level.d = 0; OUT.from = OUT.to = shut ? 1 : 0; OUT.d = 0;
        shown = ''; list(); note(); mark(); return true;
      },
      at(sec) { state.pin = 0; state.hover = 0; OUT.from = OUT.to = 0; OUT.d = 0; line.from = 0; line.to = END; line.t0 = clock.t - sec * RUN / END; line.d = RUN; line.f = linear; shown = ''; list(); mark(); return sec; },
      advance(sec) { clock.t += sec; shown = ''; mark(); return clock.t; } };
  }

  // craft=plan. The account as a schematic in type: the typeface has the box-drawing characters, a dashed one among them, and every
  // character is as wide as every other, so the pipes join from line to line and the amounts stand in columns. It reads as text and
  // copies as text. Amounts in trillion 2021 rubles, as in the table under it.
  function plan(D) {
    const sp = n => ' '.repeat(Math.max(0, n)), right = (t, n) => sp(n - t.length) + t, amt = v => right(v > 0 && v < .1 ? v.toFixed(3) : n1.format(v), 4);
    const NM = { wide: { fj: 'still foreign or joint', private: 'recorded as privately owned', other: 'other recorded ownership', dissolved: 'dissolved' }, narrow: { fj: 'foreign or joint', private: 'recorded as private', other: 'other ownership', dissolved: 'dissolved' } };
    const cls = { fj: 'f', private: 'p', other: 'f', nostatement: 'a', dissolved: 'g' };
    const form = kind => {
      const run = kind === 'wide' ? 5 : 2; let out = '';
      for (const w of ['w2021', 'w2015']) {
        const A = account(D, w), [y0, y1] = YEARS[w], nm = k => (k === 'nostatement' ? 'no ' + y1 + ' statement' : NM[kind][k]), NW = Math.max(...A.lanes.map(l => nm(l.key).length));
        const col = 9 + NW + 2 + 4 + 1 + run + 1;                  // where the closing amounts begin
        out += '<span class="q">' + y0 + sp(col - 4) + y1 + '</span>\n';
        A.lanes.forEach((l, i) => {
          const c = cls[l.key], ns = l.key === 'nostatement', gone = l.key === 'dissolved', pipe = (ns ? '┅' : '═');
          const lead = i === 0 ? '<b>' + amt(A.open) + '</b> <span class="' + c + '">═╦═</span> ' : sp(6) + '<span class="' + c + '">' + (i === A.lanes.length - 1 ? '╚' : '╠') + pipe + '</span> ';
          const tail = ns ? '<span class="a">counted as zero</span>' : gone ? '<span class="g">none</span>'
            : amt(l.close) + ' <span class="' + c + '">═' + (i === 0 ? '╗' : i === 2 ? '╝' : '╬═') + '</span>' + (i === 1 ? ' <b>' + n1.format(A.close) + '</b>' : '');
          out += lead + nm(l.key) + sp(NW - nm(l.key).length) + '  ' + amt(l.open) + ' <span class="' + c + '">' + pipe.repeat(run) + '</span> ' + tail + '\n';
        });
        if (A.remainder > 0) out += '<span class="q">' + y1 + ' total includes ' + Math.round(A.remainder * 1000) + ' billion more.</span>\n';
        out += '\n';
      }
      return '<pre class="tplan ' + kind + '"' + (kind === 'wide' ? ' role="img" aria-label="The same amounts as the table below, drawn as pipes in type."' : ' aria-hidden="true"') + '>' + out.replace(/\n+$/, '') + '</pre>';
    };
    return '<div class="tplan-wrap">' + form('wide') + form('narrow') + '</div>';
  }

  // The table under the exhibit, in the page's own form.
  function numbers(D, o) {
    const cell = v => '<td>' + v + '</td>', names = { fj: 'Still recorded as foreign or joint', private: 'Recorded as privately owned', other: 'Other recorded ownership', nostatement: 'Still registered, no end-year statement', dissolved: 'Dissolved, no end-year statement' };
    let body = '';
    for (const w of ['w2021', 'w2015']) {
      const A = account(D, w), win = YEARS[w].join(' to ');
      for (const l of A.lanes) body += '<tr>' + cell(names[l.key]) + cell(win) + cell(n1.format(l.share) + '%') + cell(n1.format(l.open)) + cell(l.key === 'other' ? n1.format(l.close * 1000) + ' billion' : l.key === 'nostatement' ? '—' : l.close ? n1.format(l.close) : '0') + cell(l.key === 'nostatement' ? 'no statement' : n1.format(l.kept) + '%') + '</tr>';
      if (A.remainder > 0) body += '<tr>' + cell('Other sales included in the closing total') + cell(win) + cell('—') + cell('—') + cell(Math.round(A.remainder * 1000) + ' billion') + cell(n1.format(100 * A.remainder / A.open) + '%') + '</tr>';
      body += '<tr>' + cell('All firms of the group') + cell(win) + cell('100%') + cell(n1.format(A.open)) + cell(n1.format(A.close)) + cell(n1.format(100 * A.close / A.open) + '%') + '</tr>';
    }
    return '<details class="nums"><summary>Numbers</summary>' + ((o && o.plan != null ? o.plan : true) ? plan(D) : '') + '<p class="tcap">Sales of firms with foreign or joint ownership at the start, by status three years later. Trillion 2021 rubles except where billions are shown</p><div class="tablewrap"><table class="t2"><thead><tr><th>Status three years later</th><th>Window</th><th>Share of opening sales</th><th>Opening year</th><th>Three years later</th><th>Three years later, share of opening sales</th></tr></thead><tbody>' + body
      + '</tbody></table></div><p class="ref">A firm without a statement adds nothing to a year’s total. The closing amounts in the three ownership groups are recorded sales at firms with sales at both dates. The 2024 total includes a further 83 billion rubles.</p></details>';
  }
  window.NothingToDeclare = { mount, numbers, account, plan };
})();
