(function () {
  'use strict';
  const D = window.CH3, K = window.Sketch, T = K.theme;
  const host = document.getElementById('stage'), canvas = host.querySelector('canvas'), tile = K.tile(document.getElementById('tile'), host);
  const $ = id => document.getElementById(id);
  const YEARS = { w2021: ['2021', '2024'], w2015: ['2015', '2018'] }, FLOOR = D.floor || 3, THMAX = 9 * Math.PI / 180;
  // How a combined line that one larger line joined is shown. true: as the larger line, "with one or two firms from another
  // line", in that line's own form. false: named from all its members, as a plain line. ?hosted and ?hosted=0 choose by hand.
  const HOSTED = true;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, ease = Motion.ease.inOutCubic;
  // Colour (round 4, the author's note that the two oranges sat too close). The hue says lost or gained, the site's amber and
  // cyan, and the shade says whose sales: the lighter for firms with foreign or joint ownership, the deeper for all other firms.
  // The deeper loss tone was the last step of the site's amber ramp, 0.12 of lightness under the amber. Round 4 took it two steps
  // further down the same ramp (0.21 under). Round 5, on his reply ("a bit more contrast between (internally) both pairs of
  // colors"), takes it to 0.25 under the amber, and sets the deeper gain tone at the ramp's third step, 0.23 under the pale one
  // (it was the fourth, 0.15 under). ?colour=who is the other reading he raised: the hue
  // says whose sales on both pans (amber for the first group, cyan for all other firms), and the pan alone says lost or gained.
  const DEEPLOSS = T.fallDeep || '#D05827', DEEPGAIN = T.rise3 || '#50B5AA';
  const TONE = { f: [T.fall1, T.rise6], o: [DEEPLOSS, DEEPGAIN] };      // for each group: lost, gained

  const LAYERS = [
    { k: 'lostF', pan: 0, tone: TONE.f[0], who: 'f', v: r => Math.max(r.Lo, 0), name: 'Lost by firms with foreign or joint ownership' },
    { k: 'lostO', pan: 0, tone: TONE.o[0], who: 'o', v: r => Math.max(-r.Oo, 0), name: 'Lost by all other firms' },
    { k: 'holF', pan: 0, tone: TONE.f[0], who: 'f', hollow: true, v: r => r.Lz - r.Lo, name: 'No %y statement, firms with foreign or joint ownership' },
    { k: 'holO', pan: 0, tone: TONE.o[0], who: 'o', hollow: true, v: r => r.Oo - r.Oz, name: 'No %y statement, all other firms' },
    { k: 'gainO', pan: 1, tone: TONE.o[1], who: 'o', v: r => Math.max(r.Oo, 0), name: 'Gained by all other firms' },
    { k: 'gainF', pan: 1, tone: TONE.f[1], who: 'f', v: r => Math.max(-r.Lo, 0), name: 'Gained by firms with foreign or joint ownership' }];
  function prep(w) {
    const rows = D.industries[w], by = {}; rows.forEach(r => { by[r.c] = r; });
    const layers = LAYERS.map(L => { const items = []; let total = 0; for (const r of rows) { const v = L.v(r) / 1000; if (v > 1e-7) { items.push({ c: r.c, v }); total += v; } } items.sort((a, b) => b.v - a.v); return Object.assign({}, L, { items, total }); });
    const sum = k => layers.find(l => l.k === k).total;
    const own = { f: new Set(), o: new Set() };                // industries whose no-statement line is a line of its own in the list
    for (const r of rows) { const led = D.ledger[w][r.c] || {}; if ((led.f || []).some(q => q[0] === 'd')) own.f.add(r.c); if ((led.o || []).some(q => q[0] === 'g')) own.o.add(r.c); }
    return { rows, by, layers, own, ucache: {}, lost: sum('lostF') + sum('lostO'), hollow: sum('holF') + sum('holO'), gained: sum('gainO') + sum('gainF') };
  }
  const SETS = { w2021: prep('w2021'), w2015: prep('w2015') };
  // Weighed by industries: where the first group has a net loss with the hollow sales kept at share k, and whether other firms gained more.
  function unitAt(S, k) {
    const key = Math.round(clamp(k, 0, 1) * 100); if (S.ucache[key]) return S.ucache[key];
    const f = 1 - key / 100, pos = [];
    for (const r of S.rows) { const L = r.Lo + f * (r.Lz - r.Lo), O = r.Oo - f * (r.Oo - r.Oz); if (L > 0) pos.push({ c: r.c, r, L, O }); }
    pos.sort((a, b) => b.L - a.L);
    const loss = pos.filter(q => q.O <= q.L); loss.sort((a, b) => (a.O < 0) - (b.O < 0) || b.L - a.L);      // from the plate up: other firms gained, but less. Then: other firms lost sales too
    return (S.ucache[key] = { gain: pos.filter(q => q.O > q.L), loss, also: loss.filter(q => q.O < 0).length });
  }
  const levelAt = S => 1 - (S.gained - S.lost) / S.hollow;      // the kept share at which the two piles weigh the same
  const MAXTRN = Math.max(...Object.values(SETS).map(S => Math.max(S.lost + S.hollow, S.gained)));

  // ---- one industry, line by line: who the firms were, and what each line adds to or takes from the industry's recorded sales
  // Each line: its letter in the data, its name, how its value is read (a change, an entry, opening sales that are gone, or
  // hollow: opening sales with no closing statement), and its name inside the name of a combined line.
  const LINES = y => ({ f: [['a', 'Still recorded as foreign or joint', 'd', 'still recorded as foreign or joint'], ['b', 'Recorded as private by ' + y[1], 'd', 'recorded as private by ' + y[1]], ['x', 'Other recorded ownership', 'd', 'other recorded ownership'],
      ['c', 'Dissolved', 's', 'dissolved'], ['d', 'Still registered, no ' + y[1] + ' statement', 'h', 'still registered with no ' + y[1] + ' statement']],
    o: [['e', 'Privately owned, statements in both years', 'd', 'privately owned with statements in both years'], ['f', 'Privately owned, dissolved', 's', 'privately owned and dissolved'], ['g', 'Privately owned, no ' + y[1] + ' statement', 'h', 'privately owned with no ' + y[1] + ' statement'],
      ['h', 'State-related and other', 'd', 'state-related and other'], ['i', 'Founded after ' + y[0], 'e', 'founded after ' + y[0]], ['j', 'Founded earlier, no ' + y[0] + ' statement', 'e', 'founded earlier with no ' + y[0] + ' statement']] });
  const WHO = y => ({ f: 'Firms with foreign or joint ownership in ' + y[0], o: 'All other firms' });
  const WHY = { joined: 'A line that would stand for one or two firms is shown together with another line.', group: 'A group with one or two firms in this industry is shown as one line.' };
  const lcache = {};
  function ledgerOf(w, code, keep = 0) {
    const ledger = ledgerBase(w, code);
    if (!ledger) return null;
    if (ledger.current && ledger.current.keep === keep) return ledger.current;
    const rows = ledger.rows.map(r => {
      const v = r.v + keep * r.increase;
      return { ...r, v, tone: TONE[r.who][v < 0 ? 0 : 1] };
    });
    const rank = r => (r.hollow ? 2 : 0) + (r.who === 'o' ? 1 : 0);
    const lost = rows.filter(r => r.v < 0).sort((a, b) => rank(a) - rank(b));
    const gained = rows.filter(r => r.v > 0).sort((a, b) => (a.who === 'f') - (b.who === 'f'));
    const loss = lost.reduce((sum, r) => sum - r.v, 0), gain = gained.reduce((sum, r) => sum + r.v, 0);
    return (ledger.current = { keep, rows, lost, gained, loss, gain, maxWeight: ledger.maxWeight, why: ledger.why });
  }
  function ledgerBase(w, code) {
    const key = w + ':' + code; if (lcache[key]) return lcache[key];
    const led = D.ledger[w][code]; if (!led) return null;
    const y = YEARS[w], rows = [];
    for (const who of ['f', 'o']) {
      const def = {}, part = []; LINES(y)[who].forEach((q, i) => { def[q[0]] = { name: q[1], kind: q[2], join: q[3], i }; });
      for (const r of led[who] || []) {
        if (r[0] !== 'p') {                                    // a line of its own: three or more firms
          const q = def[r[0]], s = r[2], e = r[3];
          part.push({ k: r[0], who, name: q.name, v: q.kind === 'd' ? e - s : q.kind === 'e' ? e : -s,
            increase: q.kind === 'h' ? s : (r[4] || 0), n: r[1], s, e, kind: q.kind, hollow: q.kind === 'h', at: q.i }); continue;
        }
        const n = r[1], v = r[2], members = r[3], whole = !!r[4], host = HOSTED && r[5] && !whole ? def[r[5]] : null;      // the combined line
        part.push({ k: 'p' + who, who, v, increase: r[6] || 0, n, pooled: true, whole, few: n < FLOOR, members, kind: host ? host.kind : 'p', hollow: !!host && host.kind === 'h', at: host ? host.i + 0.5 : 99,
          name: whole ? 'All of these firms' : host ? host.name + ', with one or two firms from another line' : K.joinNames(members.split('').map(m => def[m].join)), bar: whole ? WHO(y)[who] : null });
      }
      part.sort((a, b) => a.at - b.at); for (const r of part) rows.push(r);
    }
    // Every line's change is nondecreasing with the rider. These endpoints bound
    // the two pans even when a mixed line crosses from a loss to a gain.
    const largestLoss = rows.reduce((sum, r) => sum + Math.max(0, -r.v), 0);
    const largestGain = rows.reduce((sum, r) => sum + Math.max(0, r.v + r.increase), 0);
    const why = [rows.some(r => r.pooled && !r.few) ? WHY.joined : '', rows.some(r => r.few) ? WHY.group : ''].filter(Boolean).join(' ');
    return (lcache[key] = { rows, why, maxWeight: Math.max(largestLoss, largestGain, 1e-9) });
  }
  const firmsOf = r => (r.few ? 'one or two firms' : K.n0.format(r.n) + (r.n === 1 ? ' firm' : ' firms'));
  const netPercent = (ledger, industry) => 100 * (ledger.gain - ledger.loss) / industry.base;

  const state = { keep: 0, revealed: false, used: false, mode: 'r', period: 'w2021', sel: null };
  const ruleOf = k => (k >= 0.5 ? 'o' : 'z');
  const tilt = new K.Anim(0), lift = new K.Anim(0), mode = new K.Anim(0), era = new K.Anim(0), focus = new K.Anim(0);
  let G = null;                                              // the geometry of the scale for the canvas as it is
  let shown = null;                                          // the industry that stands alone on the scale, or is leaving it

  // ---- squarified treemap: rectangles of the given areas that fill a band, the largest first
  function squarify(items, W, H) {
    const total = items.reduce((s, i) => s + i.v, 0), out = []; if (total <= 0 || W <= 0 || H <= 0) return out;
    const k = (W * H) / total; let x = 0, y = 0, w = W, h = H, row = [], sum = 0;
    const worst = (s, lo, hi, side) => Math.max((side * side * hi) / (s * s), (s * s) / (side * side * lo));
    const flush = () => {
      if (!row.length) return;
      if (w >= h) { const sw = sum / h; let yy = y; for (const it of row) { const hh = it.a / sw; out.push({ c: it.c, v: it.v, x, y: yy, w: sw, h: hh }); yy += hh; } x += sw; w -= sw; }
      else { const sh = sum / w; let xx = x; for (const it of row) { const ww = it.a / sh; out.push({ c: it.c, v: it.v, x: xx, y, w: ww, h: sh }); xx += ww; } y += sh; h -= sh; }
      row = []; sum = 0;
    };
    for (const it of items) {
      const a = it.v * k, side = Math.min(w, h);
      if (row.length && worst(sum + a, a, row[0].a, side) > worst(sum, row[row.length - 1].a, row[0].a, side)) flush();
      row.push({ c: it.c, v: it.v, a }); sum += a;
    }
    flush(); return out;
  }
  function resize(st) {
    const W = st.W, H = st.H, narrow = W < 760, m = narrow ? 8 : 24;
    const Pw = Math.round(narrow ? 0.4 * W : W >= 1300 ? 0.34 * W : 0.32 * W), gap = W - 2 * Pw - 2 * m, b = gap / 2 + Pw / 2, ground = H - 40, q = narrow ? 26 : 46;
    const dip = Math.ceil(b * Math.sin(THMAX)), fy = ground - q - dip - 10;          // the lower beam's heavy end stays above the ground at the steepest tilt
    const rod = Math.max(22, Math.ceil((Pw / 2 + 6) * Math.sin(THMAX)) + 18);        // a post long enough that the rider on the upper beam clears the plate above it at the steepest tilt
    const plate = fy - rod, maxH = Math.min(plate - (narrow ? 100 : 116) - dip, 0.72 * H), rho = (Pw * maxH) / MAXTRN;     // room above the tallest pile for the rise of a pan and for its total, a figure with two lines under it. rho: px squared for a trillion rubles
    G = { W, H, narrow, m, Pw, gap, ground, fy, q, rod, top: narrow ? 86 : 108, b, plate, rho, maxH, cx: W / 2, r0: narrow ? 14 : 30, r1: narrow ? 34 : 36, piles: {}, units: {}, rider: null,
      cap: narrow ? 10.5 : W >= 1300 ? 12.5 : 11.5, amt: narrow ? 12 : W >= 1300 ? 15 : 13.5, note: W >= 1300 ? 12 : 10.5 };      // the lettering around the piles: captions, their amounts, and the two lines along the bottom
    G.capLh = Math.round(G.cap * 1.25);
    // The line under a headline figure is larger than the other captions (the author's note of 2 December on a-1440-hero.png): the
    // largest size, up to 16 px, at which "trillion rubles of sales gained" stays on one line across the pile, so that the larger
    // lettering adds no line.
    G.cap2 = narrow ? 11 : clamp(Math.floor(2 * Pw / 21.2) / 2, G.cap, W >= 1300 ? 16 : 15); G.cap2Lh = Math.round(G.cap2 * 1.3);
    for (const w of ['w2021', 'w2015']) {
      const S = SETS[w]; let y0 = [0, 0]; const piles = [];
      for (const L of S.layers) { const h = (L.total * rho) / Pw; piles.push({ L, y0: y0[L.pan], h, rects: squarify(L.items, Pw, h) }); y0[L.pan] += h; }
      G.piles[w] = piles;
      const n = Math.max(...[0, 1].map(k => Math.max(unitAt(S, k).gain.length, unitAt(S, k).loss.length))), s = clamp(Math.floor(Math.sqrt((Pw * maxH * 0.62) / n)), 8, 40), cols = Math.max(1, Math.floor(Pw / s));
      G.units[w] = { s, cols };
    }
    K.touch();
  }
  const angle = r => THMAX * Math.sign(r) * Math.pow(Math.min(1, Math.abs(r) / 0.6), 0.6);
  function weights(s) {                                      // what stands on each pan in a state: [lost, gained]
    const S = SETS[s.period], one = s.sel ? ledgerOf(s.period, s.sel, s.keep) : null;
    if (one) return [one.loss, one.gain];
    if (s.mode === 'i') { const u = unitAt(S, s.keep); return [u.loss.length, u.gain.length]; }
    return [S.lost + (1 - s.keep) * S.hollow, S.gained];
  }
  const tiltOf = s => { const [a, b] = weights(s); return a + b > 0 ? angle((b - a) / (b + a)) : 0; };
  function retilt(d) { tilt.set(tiltOf(state), d == null ? 1.2 : d); }
  function heights(w, byUnit, k) {                           // how tall each pile stands at its full size, lost then gained
    const S = SETS[w];
    if (byUnit) { const U = G.units[w], u = unitAt(S, k); return [Math.ceil(u.loss.length / U.cols) * U.s, Math.ceil(u.gain.length / U.cols) * U.s]; }
    return [((S.lost + S.hollow) * G.rho) / G.Pw, (S.gained * G.rho) / G.Pw];
  }
  const oneUnit = I => ((G.narrow ? 0.64 : 0.72) * G.maxH) / I.maxWeight;

  // ---- drawing
  function seg(ctx, x0, y0, x1, y1) { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); }
  function wrap(ctx, str, max, size, weight, caps) { const out = []; let line = ''; for (const w of String(str).split(' ')) { const t = line ? line + ' ' + w : w; if (line && K.width(ctx, t, size, weight, caps) > max) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
  // Two lines of like length where a string takes two: the break that leaves the lines nearest in width. A greedy wrap leaves
  // one word alone on the second line ("...ownership in / 2021"), which reads badly under a centred block.
  function wrapEven(ctx, str, max, size, weight, caps) {
    const greedy = wrap(ctx, str, max, size, weight, caps); if (greedy.length !== 2) return greedy;
    const words = String(str).split(' '); let best = greedy, gap = Infinity;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), wa = K.width(ctx, a, size, weight, caps), wb = K.width(ctx, b, size, weight, caps);
      if (wa <= max && wb <= max && Math.abs(wa - wb) < gap) { gap = Math.abs(wa - wb); best = [a, b]; }
    }
    return best;
  }
  // A line whose key word stands in its own colour (the author's note of 2 December: LOST in the amber and GAINED in the cyan,
  // bold). Tokens are [words, colour, weight]. They wrap to a width, and a line is set from x: centred on it, or to one side.
  const tokW = new Map();
  function tokWidth(ctx, t, size, weight) { const k = weight + '|' + size + '|' + t; let v = tokW.get(k); if (v == null) { if (tokW.size > 4000) tokW.clear(); v = K.width(ctx, t, size, weight, true); tokW.set(k, v); } return v; }
  function tokenLines(ctx, tokens, max, size) {
    const sp = tokWidth(ctx, ' ', size, 500), lines = []; let line = [], lw = 0;
    for (const [t, color, weight] of tokens) {
      const ww = tokWidth(ctx, t, size, weight || 500);
      if (line.length && lw + sp + ww > max) { lines.push(line); line = []; lw = 0; }
      lw += (line.length ? sp : 0) + ww; line.push([t, color, weight || 500, ww]);
    }
    if (line.length) lines.push(line); return lines;
  }
  function tokenLine(ctx, line, x, y, size, alpha, align) {
    const sp = tokWidth(ctx, ' ', size, 500), total = line.reduce((s, t) => s + t[3], 0) + sp * (line.length - 1); let cx = align === 'left' ? x : align === 'right' ? x - total : x - (total - 0.08 * size) / 2;      // centred by its ink: the last letter's spacing does not count
    for (const [t, color, weight, ww] of line) { K.text(ctx, t, cx, y, { size, weight, caps: true, color, alpha }); cx += ww + sp; }
  }
  const muted = str => String(str).split(' ').map(wd => [wd, T.muted, 500]);
  // What stands under a headline figure: a line that says what the figure is, with its key word in the figure's colour, then a
  // quieter line where there is one. On a narrow window they share three lines if they fit. Otherwise the total and the
  // assumption each get two lines. Each row: [the line, its size, the step down to it
  // from the row above].
  function capRows(ctx, head, tail, comma) {
    if (G.narrow) {
      const key = head[head.length - 1], all = tail ? head.slice(0, -1).concat([[key[0] + (comma ? ',' : ''), key[1], key[2]]], muted(tail)) : head;
      const sizes = [11, 10.5, 10, 9.5];
      for (const sz of sizes) {
        const lines = tokenLines(ctx, all, G.Pw, sz);
        if (lines.length <= 3) return lines.map(t => [t, sz, Math.round(sz * 1.3)]);
      }
      for (const sz of sizes) {
        const lines = tokenLines(ctx, head, G.Pw, sz).concat(tokenLines(ctx, muted(tail), G.Pw, sz));
        if (lines.length <= 4 || sz === 9.5) return lines.map(t => [t, sz, Math.round(sz * 1.3)]);
      }
    }
    const rows = tokenLines(ctx, head, G.Pw, G.cap2).map(t => [t, G.cap2, G.cap2Lh]);
    if (tail) for (const t of tokenLines(ctx, muted(tail), G.Pw, G.cap)) rows.push([t, G.cap, G.capLh + 2]);
    return rows;
  }
  function total(ctx, num, size, tone, rows, x, pileTop, floor, alpha) {      // floor: the highest the figure's baseline may stand
    const below = rows.slice(1).reduce((s, q) => s + q[2], 0), step = rows[0][2] + 5, yc = Math.max(floor + step, pileTop - 12 - below);
    ctx.globalAlpha = alpha; Motion.text(ctx, num, x, yc - step, { size, weight: 700, color: tone, align: 'center', stripe: { gap: 1 } }); ctx.globalAlpha = 1;
    let y = yc; rows.forEach((q, j) => { if (j) y += q[2]; tokenLine(ctx, q[0], x, y, q[1], alpha); });
  }
  function pans(th) {                                        // where the two plates are for a tilt, left then right
    const dx = G.b * Math.cos(th), dy = G.b * Math.sin(th);
    return [{ x: G.cx - dx, y: G.fy - dy - G.rod }, { x: G.cx + dx, y: G.fy + dy - G.rod }];
  }
  // The scale itself. Two beams and two posts make the parallelogram of a Roberval balance, which is why the plates stay level.
  function scale(ctx, th, k) {
    const b = G.b, q = G.q, cx = G.cx, fy = G.fy, ex = b * Math.cos(th), ey = b * Math.sin(th);
    ctx.lineJoin = 'miter'; ctx.setLineDash([5, 5]); ctx.strokeStyle = T.dim; ctx.lineWidth = 1; seg(ctx, cx - b - 26, fy + 0.5, cx + b + 26, fy + 0.5); ctx.setLineDash([]);      // a level beam: a ruble gained for each ruble lost
    ctx.strokeStyle = T.dim; ctx.lineWidth = 1.5;                                                        // the stand
    // 8 December 2026: the parts a balance has. seat: where the pillar's lines begin, under the cap. Lp: the pointer's length, to its tip inside the index plate.
    const seat = 21, foot = G.ground - 7, Lp = foot - 18 - fy, hw = Math.ceil(Lp * Math.sin(THMAX)) + 8;
    seg(ctx, cx - 5, fy + seat, cx - 5, foot); seg(ctx, cx + 5, fy + seat, cx + 5, foot); ctx.strokeRect(cx - 44, foot, 88, 7); seg(ctx, cx - 120, G.ground, cx + 120, G.ground);
    // The knife-edge the upper beam rests on, on a cap wider than itself (on the bare pillar it read as an arrow). Then the index plate on the
    // front of the pillar: a tick every three degrees, the middle one for a level beam.
    ctx.fillStyle = T.stage; ctx.beginPath(); ctx.moveTo(cx, fy + 5.5); ctx.lineTo(cx + 7, fy + 16.5); ctx.lineTo(cx - 7, fy + 16.5); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillRect(cx - 12, fy + 16.5, 24, 4.5); ctx.strokeRect(cx - 12, fy + 16.5, 24, 4.5);
    ctx.lineWidth = 1; ctx.fillRect(cx - hw, foot - 22, 2 * hw, 18); ctx.strokeRect(cx - hw + 0.5, foot - 21.5, 2 * hw - 1, 17);
    const each = Lp * Math.sin(Math.PI / 60) >= 4 ? 1 : 3;
    for (let i = -3; i <= 3; i += each) { const x = Math.round(cx - Lp * Math.sin(i * Math.PI / 60)) + 0.5; seg(ctx, x, foot - 5, x, foot - (i ? 9 : 12)); }
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = T.muted; ctx.lineWidth = 1.5; seg(ctx, cx - ex, fy + q - ey, cx + ex, fy + q + ey);      // the lower beam
    for (const s of [-1, 1]) { const x = cx + s * ex, yu = fy + s * ey; seg(ctx, x, yu - G.rod, x, yu + q); if (!G.narrow) { seg(ctx, x, yu - G.rod + 16, x - 16, yu - G.rod + 1); seg(ctx, x, yu - G.rod + 16, x + 16, yu - G.rod + 1); } }      // with the two struts of the bracket under each plate   // the posts
    ctx.save(); ctx.translate(cx, fy); ctx.rotate(th);                                                   // the upper beam: a rule, graduated on the lost side
    ctx.strokeStyle = T.muted; ctx.fillStyle = T.muted; ctx.lineWidth = 1; seg(ctx, 0.5, seat, 0.5, Lp - 6); ctx.beginPath(); ctx.moveTo(-3, Lp - 7); ctx.lineTo(4, Lp - 7); ctx.lineTo(0.5, Lp); ctx.closePath(); ctx.fill();      // the pointer, fixed to the beam: it hangs in front of the pillar and stands on the middle tick when the beam is level
    ctx.fillStyle = T.stage; ctx.strokeStyle = T.ink; ctx.lineWidth = 1.5; ctx.fillRect(-b, -4.5, 2 * b, 9); ctx.strokeRect(-b, -4.5, 2 * b, 9);
    const x0 = -b + G.r0, x1 = -G.r1; ctx.strokeStyle = T.muted; ctx.lineWidth = 1;
    for (let i = 0; i <= 10; i++) { const x = Math.round(x0 + (x1 - x0) * i / 10) + 0.5; seg(ctx, x, -4.5, x, i % 5 ? -9 : -13); }
    const xr = x0 + (x1 - x0) * k;                                                                       // where the control hangs. It is drawn below, outside the beam's turn
    if (!G.narrow) { if (xr - x0 > 26) K.text(ctx, '0', x0, -18, { size: 11, color: T.dim, align: 'center' }); if (x1 - xr > 34) K.text(ctx, '100%', x1, -18, { size: 11, color: T.dim, align: 'center' }); }
    ctx.restore();
    ctx.fillStyle = T.stage; ctx.strokeStyle = T.ink; ctx.lineWidth = 1.5;                               // the lower beam's pivot and the four joints (the upper beam rests on the knife-edge)
    for (const [x, y, s] of [[cx, fy + q, 4], [cx - ex, fy - ey, 3.5], [cx + ex, fy + ey, 3.5], [cx - ex, fy + q - ey, 3.5], [cx + ex, fy + q + ey, 3.5]]) { ctx.fillRect(x - s, y - s, 2 * s, 2 * s); ctx.strokeRect(x - s, y - s, 2 * s, 2 * s); }
    for (const p of pans(th)) { ctx.strokeStyle = T.ink; ctx.lineWidth = 2; const l = p.x - G.Pw / 2 - 6, r = p.x + G.Pw / 2 + 6; ctx.beginPath(); ctx.moveTo(l, p.y - 4); ctx.lineTo(l, p.y + 1); ctx.lineTo(r, p.y + 1); ctx.lineTo(r, p.y - 4); ctx.stroke(); }      // the plates, with a lip at each end
    const rx = cx + xr * Math.cos(th), ry = fy + xr * Math.sin(th), sc = G.narrow ? 0.6 : 1; G.rider = { x: rx, y: ry + Math.round(5 + 15 * sc), x0, x1 };      // the pointer takes hold of the anvil's body
    anvil(ctx, Math.round(rx), Math.round(ry), sc);                                                      // fuchsia, because it is the control. It hangs plumb at every tilt
    // The rider's label stands on a flat ground of the stage's colour, so that at no tilt the dashed level line runs through it.
    // On a narrow window the two beams are close, and the label stands under the lower one.
    const drag = !state.used && !G.narrow, lab = drag ? 'Drag' : Math.round(100 * k) + '%', ls = drag ? 11.5 : G.narrow ? 11 : 13.5, lw = K.width(ctx, lab, ls, 700, drag), ly = ry + q + (G.narrow ? 15 : 21);
    ctx.fillStyle = T.stage; ctx.fillRect(Math.round(rx - lw / 2) - 4, Math.round(ly - ls) - 1, Math.ceil(lw) + 8, Math.round(ls) + 6);
    K.text(ctx, lab, rx, ly, { size: ls, weight: 700, caps: drag, color: drag ? T.cursor : T.ink, align: 'center' });
  }
  // What a block says about itself, in one order everywhere: its four-digit code, its name, its amount. A block takes as much of
  // that as it has room for (the author's notes of 2 December: variable sizes, and no spare room left on the table).
  //   a block with room for its whole name: the name at the largest of eleven sizes at which it fits, 34 px down to 9.5, the amount
  //     under it (on one line, or the figure over its unit in a narrow block), and the code above it where a line is left over
  //   a block too small for its whole name: the code, then the name where it can still be read (cut once, after a whole word,
  //     with most of the name kept), then the figure. Where no such cut fits, the code and the figure
  //   a low, wide block: the code, and the name beside it where it can be read on that line
  //   a small block: the code alone. No lettering is under 9.5 px, and a block too small for a 9.5 px code is left to the pointer's card
  // Words are measured once for each size, and a block's lettering is worked out once for each size of block, so a frame of a
  // moving scale measures nothing again.
  const SIZES = [34, 28, 24, 22, 19, 16.5, 14.5, 13, 11.5, 10.5, 9.5], wordW = new Map(), laid = new Map();      // a large block may go above 22 px (the author's rule)
  function widthOf(ctx, word, fs) { const k = fs + '|' + word; let v = wordW.get(k); if (v == null) { v = K.width(ctx, word, fs, 700, true); wordW.set(k, v); } return v; }
  function wrapWords(ctx, words, max, fs) {                   // the lines of a name at one size, or null where a word is wider than the block
    const sp = widthOf(ctx, ' ', fs), lines = []; let line = '', lw = 0;
    for (const wd of words) { const ww = widthOf(ctx, wd, fs); if (ww > max) return null; if (line && lw + sp + ww > max) { lines.push(line); line = wd; lw = ww; } else { lw = line ? lw + sp + ww : ww; line = line ? line + ' ' + wd : wd; } }
    if (line) lines.push(line); return lines;
  }
  // A name too long for its room is cut in one place, after a whole word, and only where most of it stays: at least two words
  // and 55% of its letters, never ending on a joining word or a number, and never without a word of its last clause (the words after its
  // last comma are what tell "Privately owned, dissolved" from "Privately owned, no 2024 statement"). Where no such cut fits,
  // the name is left out. A fragment that cannot be read is clutter (the author's order of priority for lettering, 2 December).
  // A line that took in one or two firms from another line may stand under its own name alone: the card under the pointer and
  // the list say the rest. Returns the lines, or null.
  const JOIN = new Set(['and', 'of', 'in', 'with', 'for', 'the', 'via', 'by', 'or', 'to', 'on', 'from', 'other', 'excluding', 'except', 'not', 'a', 'an', 'at', 'no', 'n.e.c.', 'still', 'registered']);      // the last two: "still registered" never stands without "no 2024 statement"
  const TOOK = ', with one or two firms from another line';
  function cutWords(ctx, name, max, fs, n) {
    const str = String(name), took = str.indexOf(TOOK);
    if (took > 0) { const own = wrapWords(ctx, (str.slice(0, took) + '\u2026').split(' '), max, fs); return own && own.length <= n ? own : null; }
    const words = str.split(' '), all = words.join('').length, clause = words.reduce((k, wd, i) => (/,$/.test(wd) ? i + 1 : k), 0);      // clause: where the last clause begins
    for (let keep = words.length - 1; keep >= 2; keep--) {
      let ws = words.slice(0, keep);
      while (ws.length && (JOIN.has(ws[ws.length - 1].toLowerCase().replace(/[,;:]+$/, '')) || /^\d+$/.test(ws[ws.length - 1]))) ws = ws.slice(0, -1);      // nor on a year ("...with no 2024")
      if (ws.length < 2 || ws.length <= clause || ws.join('').length < 0.55 * all) return null;
      ws[ws.length - 1] = ws[ws.length - 1].replace(/[,;:]+$/, '') + '\u2026';
      const lines = wrapWords(ctx, ws, max, fs); if (lines && lines.length <= n) return lines;
    }
    return null;
  }
  const plainW = new Map();
  function plain(ctx, t, size, weight) { const k = weight + '|' + size + '|' + t; let v = plainW.get(k); if (v == null) { if (plainW.size > 20000) plainW.clear(); v = K.width(ctx, t, size, weight); plainW.set(k, v); } return v; }
  function amountLines(ctx, amount, max, as) {               // the amount on one line, or its figure over its unit, or the figure alone
    if (!amount) return null;
    if (plain(ctx, amount, as, 500) <= max) return [[amount, as, 500]];
    const i = amount.indexOf(' '), num = i > 0 ? amount.slice(0, i) : amount, unit = i > 0 ? amount.slice(i + 1) : '';
    if (plain(ctx, num, as, 700) > max) return null;
    const us = Math.max(9.5, as * 0.8);                       // no lettering under 9.5 px
    return unit && plain(ctx, unit, us, 500) <= max ? [[num, as, 700], [unit, us, 500]] : [[num, as, 700]];
  }
  function lay(ctx, name, code, amount, w, h0) {
    // A hollow block shrinks as the rider moves. Its lettering is worked out for its height in steps of 6 px (3 px where it is low),
    // so a moving block keeps one lettering for several frames, and the lettering always fits the height it has.
    const h = h0 > 42 ? Math.floor(h0 / 6) * 6 : Math.floor(h0 / 3) * 3, key = name + '|' + Math.round(w) + '|' + h + '|' + (amount || ''); if (laid.has(key)) return laid.get(key);
    const items = [], words = String(name).split(' '); let first = null, best = null, kind = 0;
    for (const fs of SIZES) {
      const lh = Math.round(fs * 1.18), pad = Math.round(clamp(fs * 0.5, 4, 11)), max = w - 2 * pad, room = h - 2 * pad + 3;
      if (max < fs * 3.4 || room < fs) continue;
      const lines = wrapWords(ctx, words, max, fs); if (!lines || lines.length * lh > room + 2) continue;
      const as = Math.max(10.5, fs * 0.9), al = amountLines(ctx, amount, max, as), ah = al ? al.reduce((t, q) => t + Math.round(q[1] * 1.18), 0) + 1 : 0;
      const c = { fs, lh, pad, max, room, lines, al: al && lines.length * lh + ah <= room + 2 ? al : null, ah };
      if (!first) first = c;
      if (!amount || c.al) { best = c; break; }               // the largest size at which the amount fits under the name as well
    }
    if (first && (!best || (best.fs < 11.5 && best.fs < 0.7 * first.fs))) best = first;      // unless that would make the name much smaller: then the name alone
    if (best) {
      const c = best, cs = clamp(c.fs * 0.62, 9.5, 12), used = c.lines.length * c.lh + (c.al ? c.ah : 0), kick = !!code && c.room + 2 >= used + Math.round(cs * 1.35) && plain(ctx, code, cs, 700) <= c.max;
      let y = c.pad;
      if (kick) { items.push({ t: code, x: c.pad, y: y + cs * 0.82, size: cs, weight: 700, a: 0.7 }); y += Math.round(cs * 1.35); }
      c.lines.forEach((t, i) => items.push({ t, x: c.pad, y: y + c.fs * 0.8 + i * c.lh, size: c.fs, weight: 700, caps: true, a: 1 }));
      y += c.lines.length * c.lh;
      if (c.al) for (const [t, size, weight] of c.al) { items.push({ t, x: c.pad, y: y + size * 0.86, size, weight, a: 0.92 }); y += Math.round(size * 1.18); }
      kind = 1;
    } else if (code) {
      const pad = 4, max = w - 2 * pad, cs = Math.round(2 * clamp(Math.min((w - 6) / 3.3, h - 5), 9.5, 11.5)) / 2, cw = plain(ctx, code, cs, 700), fs = 9.5, lh = 11;
      if (cw <= w - 5 && cs + 4 <= h) {
        items.push({ t: code, x: 3, y: cs * 0.8 + 3, size: cs, weight: 700, a: 0.95 }); kind = 2;
        const n = Math.floor((h - (cs + 7) - 2) / lh);
        if (n >= 1 && max >= 44) {                              // under the code: the name where it can be read, then the figure
          const whole = wrapWords(ctx, words, max, fs), lines = whole && whole.length <= n ? whole : cutWords(ctx, name, max, fs, n) || [];
          lines.forEach((t, i) => items.push({ t, x: 3, y: cs + 7 + fs * 0.8 + i * lh, size: fs, weight: 700, caps: true, a: 0.9 }));
          const yb = cs + 7 + lines.length * lh, al = amount && h - yb >= 13 ? amountLines(ctx, amount, max, 10.5) : null;
          if (al) items.push({ t: al[0][0], x: 3, y: yb + 9.5, size: 10.5, weight: al[0][2], a: 0.92 });
          if (lines.length) kind = 3;
        } else if (w - cw - 14 >= 60) {                         // a low, wide block: the name beside the code, where it can be read on that line
          const room = w - cw - 14, whole = wrapWords(ctx, words, room, fs), line = whole && whole.length === 1 ? whole : cutWords(ctx, name, room, fs, 1);
          if (line) { items.push({ t: line[0], x: 3 + cw + 8, y: cs * 0.8 + 3, size: fs, weight: 700, caps: true, a: 0.9 }); kind = 3; }
        }
      }
    }
    for (const q of items) { q.key = q.weight + '|' + q.size + '|' + (q.caps ? 1 : 0); if (q.caps) q.t = String(q.t).toUpperCase(); }
    const out = items.length ? { items, kind } : null;
    if (laid.size > 8000) laid.clear();
    laid.set(key, out); return out;
  }
  // The lettering of a frame is collected by its type setting and drawn after the blocks, so the canvas changes its font a few
  // times in a frame and not once for every line.
  const typed = new Map();
  // Small text on the darker loss blocks needs full contrast, including codes and units.
  const labelAlpha = (layer, q) => layer.tone === DEEPLOSS ? 1 : q.a;
  function blockLabel(ctx, name, amount, x, y, w, h, layer, a, code) {
    if (a < 0.5 || w < 30 || h < 13) return;
    const L = lay(ctx, name, code, amount, w, h); if (!L) return;
    const ink = layer.hollow ? layer.tone : T.stage;
    lettered[L.kind === 2 ? 1 : 0]++;
    for (const q of L.items) { let list = typed.get(q.key); if (!list) typed.set(q.key, (list = [])); list.push(q.t, x + q.x, y + q.y, ink, a * labelAlpha(layer, q)); }
  }
  function letter(ctx) {
    ctx.save(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    for (const [key, list] of typed) {
      const [weight, size, caps] = key.split('|'); ctx.font = weight + ' ' + size + 'px ' + Motion.family; if ('letterSpacing' in ctx) ctx.letterSpacing = (caps === '1' ? 0.08 * +size : 0) + 'px';
      let ink = '', al = -1;
      for (let i = 0; i < list.length; i += 5) { if (list[i + 3] !== ink) ctx.fillStyle = ink = list[i + 3]; if (list[i + 4] !== al) ctx.globalAlpha = al = list[i + 4]; ctx.fillText(list[i], list[i + 1], list[i + 2]); }
    }
    ctx.restore(); typed.clear();
  }
  // A bar, with one industry on the scale, reads by the same rule: its group of firms, the line's name, then its amount and its
  // count of firms. A tall bar stacks the three, with the name at the largest of twelve sizes at which it stands on two lines,
  // 40 px down to 9.5. A low bar has the name on the left and the amount on the right, on one line, and leaves the group to its
  // colour and to the key between the piles. A bar too low for a 9.5 px line is left to the pointer's card.
  const BARS = [40, 34, 30, 26, 22, 19, 16.5, 14.5, 13, 11.5, 10.5, 9.5], barLaid = new Map();
  function layBar(ctx, group, name, amount, firms, w, h0) {
    const h = h0 > 60 ? Math.floor(h0 / 6) * 6 : Math.floor(h0 / 2) * 2, key = name + '|' + amount + '|' + firms + '|' + Math.round(w) + '|' + h; if (barLaid.has(key)) return barLaid.get(key);
    const items = [], pad = w < 220 ? 7 : 11, max = w - 2 * pad, words = String(name).split(' ');
    if (h >= 13.5) {
      const rowSize = clamp(Math.floor(2 * (h - 6)) / 2, 9.5, 15);      // the size the name would have on one line
      for (const fs of BARS) {
        if (fs < Math.max(11.5, 0.8 * rowSize)) break;        // stacked only where the three lines do not cost the name its size
        const lh = Math.round(fs * 1.16), ks = clamp(Math.round(fs) / 2, 9.5, 13), as = Math.max(11.5, Math.round(fs * 1.84) / 2), cs = Math.max(9.5, Math.round(as * 1.24) / 2);
        const lines = wrapWords(ctx, words, max, fs); if (!lines || lines.length > 2) continue;
        const body = 8 + lines.length * lh + Math.round(as * 1.22) + 7, fw = plain(ctx, amount, as, 700) + 10 + plain(ctx, firms, cs, 500), both = fw <= max;
        if (plain(ctx, amount, as, 700) > max || body > h) continue;
        const kick = K.width(ctx, group, ks, 500, true) <= max && body + Math.round(ks * 1.4) <= h;      // the group stands above the name where a line is left for it
        let y = 8;
        if (kick) { items.push({ t: group, x: pad, y: y + ks * 0.82, size: ks, weight: 500, caps: true, a: 0.78 }); y += Math.round(ks * 1.4); }
        lines.forEach((t, i) => items.push({ t, x: pad, y: y + fs * 0.8 + i * lh, size: fs, weight: 700, caps: true, a: 1 })); y += lines.length * lh;
        items.push({ t: amount, x: pad, y: y + as * 0.88, size: as, weight: 700, a: 1 });
        if (both) items.push({ t: firms, x: pad + plain(ctx, amount, as, 700) + 10, y: y + as * 0.88, size: cs, weight: 500, a: 0.85 });
        break;
      }
      if (!items.length) {                                    // a low bar: one line, the name on the left and the amount on the right
        const sizeOf = f => f + (f >= 12 ? 1.5 : 0.5), nameAt = (t, f) => items.push({ t, x: pad, y: h / 2 + f * 0.36, size: f, weight: 700, caps: true, a: 1 });
        const amountAt = (as, f) => items.push({ t: amount, x: w - pad, y: h / 2 + f * 0.36, size: as, weight: 700, a: 1, right: true });
        for (let f = rowSize; f >= 9.5; f -= 0.5) {           // the name steps down to 9.5 px and the amount's size follows it, until both stand on the line
          const as = sizeOf(f), room = max - plain(ctx, amount, as, 700) - 14;
          if (room >= 40 && K.width(ctx, name, f, 700, true) <= room) { nameAt(name, f); amountAt(as, f); break; }
        }
        if (!items.length) {                                  // not both at 9.5 px. The name comes before the figure: the whole name alone, then a name cut after a whole word, then the amount alone
          const as = sizeOf(9.5), room = max - plain(ctx, amount, as, 700) - 14, cut = room >= 40 ? cutWords(ctx, name, room, 9.5, 1) : null;
          if (K.width(ctx, name, 9.5, 700, true) <= max) nameAt(name, 9.5);
          else if (cut) { nameAt(cut[0], 9.5); amountAt(as, 9.5); }
          else { const alone = cutWords(ctx, name, max, 9.5, 1), a0 = sizeOf(rowSize); if (alone) nameAt(alone[0], 9.5); else if (plain(ctx, amount, a0, 700) <= max) amountAt(a0, rowSize); }
        }
      }
    }
    if (barLaid.size > 4000) barLaid.clear();
    barLaid.set(key, items); return items;
  }
  function barLabel(ctx, group, name, amount, firms, x, y, w, h, layer, a) {
    const ink = layer.hollow ? layer.tone : T.stage;
    for (const q of layBar(ctx, group, name, amount, firms, w, h)) K.text(ctx, q.t, x + q.x, y + q.y, { size: q.size, weight: q.weight, caps: !!q.caps, color: ink, align: q.right ? 'right' : 'left', alpha: a * labelAlpha(layer, q) });
  }
  let boxes = [], lettered = [0, 0];                         // what is under the pointer: every drawn block. And how many blocks carry a name, and how many a code
  function piles(ctx, w, P, alpha, liftU) {
    if (alpha <= 0.003) return;
    const f = 1 - liftU, drop = [0, 0], solid = [0, 0], hol = [0, 0];
    for (const p of G.piles[w]) {
      const L = p.L, pl = P[L.pan], left = pl.x - G.Pw / 2, sc = L.hollow ? f : 1, bandH = p.h * sc, topY = pl.y - (p.y0 - drop[L.pan]) - bandH;
      if (L.hollow) { drop[L.pan] += p.h * liftU; hol[L.pan] += p.h; } else solid[L.pan] += p.h;
      if (sc < 0.01) continue;
      for (const r of p.rects) {
        const x = left + r.x, y = topY + r.y * sc, h = r.h * sc, g = r.w >= 5 && h >= 5 ? 1 : 0;
        if (L.hollow) {
          ctx.globalAlpha = alpha * 0.05; ctx.fillStyle = L.tone; ctx.fillRect(x + g / 2, y + g / 2, r.w - g, h - g);
          if (r.w >= 4 && h >= 4) { ctx.globalAlpha = alpha * 0.95; ctx.strokeStyle = L.tone; ctx.lineWidth = 1.25; ctx.strokeRect(x + g / 2 + 0.6, y + g / 2 + 0.6, r.w - g - 1.2, h - g - 1.2); }
          else { ctx.globalAlpha = alpha * 0.32; ctx.fillRect(x, y, r.w, Math.max(0.5, h)); }
        } else { ctx.globalAlpha = alpha; ctx.fillStyle = L.tone; ctx.fillRect(x + g / 2, y + g / 2, r.w - g, h - g); }
        ctx.globalAlpha = 1;
        blockLabel(ctx, K.title(r.c), L.hollow && !SETS[w].own[L.who].has(r.c) ? '' : K.n2.format(r.v * sc) + ' trillion', x, y, r.w, h, L, alpha, r.c);      // a no-statement line that is not a line of its own prints no amount
        if (alpha > 0.5 && h >= 1) boxes.push({ x, y, w: r.w, h, c: r.c, L, v: r.v, win: w });
      }
    }
    if (liftU > 0.004 && hol[0] > 2) {                        // the hollow blocks at their full size, as an outline
      const pl = P[0], x = pl.x - G.Pw / 2, y1 = pl.y - solid[0];
      ctx.globalAlpha = alpha * 0.5 * Math.min(1, liftU * 4); ctx.strokeStyle = TONE.o[0]; ctx.lineWidth = 1; ctx.setLineDash([5, 4]); ctx.strokeRect(x + 0.5, y1 - hol[0] + 0.5, G.Pw - 1, hol[0] - 1); ctx.setLineDash([]);
    }
    ctx.globalAlpha = 1;
    letter(ctx);
  }
  function units(ctx, w, P, alpha, liftU) {                  // every industry one equal block
    if (alpha <= 0.003) return;
    const U = G.units[w], S = SETS[w], s = U.s, u = unitAt(S, liftU);
    [[u.loss, 0], [u.gain, 1]].forEach(([list, pan]) => {
      const pl = P[pan], left = pl.x - (U.cols * s) / 2;
      list.forEach((q, i) => {
        const x = left + (i % U.cols) * s, y = pl.y - (Math.floor(i / U.cols) + 1) * s;
        ctx.globalAlpha = alpha; ctx.fillStyle = pan ? T.rise : (q.O < 0 ? DEEPLOSS : T.fall1); ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
        if (alpha > 0.5) boxes.push({ x, y, w: s, h: s, c: q.c, unit: true, pan, lost: q.L, other: q.O, win: w });
      });
    });
    ctx.globalAlpha = 1;
  }
  // The labels beside the piles: what each layer is and what it holds. They stand in the space between the piles.
  function layerNames(ctx, w, P, alpha, liftU) {
    if (alpha <= 0.01 || G.narrow) return;
    const y1 = YEARS[w][1], half = G.gap / 2 - 22;
    for (const pan of [0, 1]) {
      let prev = Infinity, drop = 0;
      const layers = G.piles[w].filter(q => q.L.pan === pan && q.h >= 1);
      for (const p of layers) {
        const L = p.L, left = pan === 0, x = P[pan].x + (left ? 1 : -1) * (G.Pw / 2 + 12), sc = L.hollow ? 1 - liftU : 1, mid = P[pan].y - (p.y0 - drop) - (p.h * sc) / 2, a = alpha * (L.hollow ? lerp(1, 0.55, liftU) : 1);
        if (L.hollow) drop += p.h * liftU;
        const lines = wrap(ctx, L.name.replace('%y', y1), half, G.cap, 500, true), hgt = lines.length * G.capLh + G.amt + 5;
        let y = Math.min(mid - hgt / 2 + 9, prev - hgt - 6);
        if (p === layers[layers.length - 1]) y = Math.min(Math.max(y, mid - (p.h * sc) / 2 + Math.round(G.cap * 0.9)), prev - hgt - 6);      // the name of a pile's top layer starts at the pile's top edge or below it, so it never shares a line with the larger caption over the pile
        prev = y;
        ctx.globalAlpha = a; ctx.strokeStyle = L.tone; ctx.lineWidth = 1.5; ctx.setLineDash(L.hollow ? [4, 3] : []); seg(ctx, x - (left ? 9 : -9), mid, x - (left ? 2 : -2), mid); ctx.setLineDash([]);
        lines.forEach((s, i) => K.text(ctx, s, x, y + G.capLh * i, { size: G.cap, caps: true, color: T.muted, align: left ? 'left' : 'right', alpha: a }));
        const amount = L.hollow && liftU > 0.004
          ? '₽' + K.n1.format(p.L.total * (1-liftU)) + ' of ' + K.n1.format(p.L.total) + ' trillion'
          : '₽' + K.n1.format(p.L.total) + ' trillion';
        const amountWidth = K.width(ctx, amount, G.amt, 700, false);
        const amountSize = Math.max(9.5, Math.min(G.amt, G.amt * half / amountWidth));
        K.text(ctx, amount, x, y + G.capLh * lines.length + 3, { size: amountSize, weight: 700, color: L.tone, align: left ? 'left' : 'right', alpha: a });
      }
    }
    ctx.globalAlpha = 1;
  }
  function unitNames(ctx, w, P, alpha, liftU) {              // weighed by industries: the two kinds of industry on the lost pan
    if (alpha <= 0.01 || G.narrow) return;
    const U = G.units[w], u = unitAt(SETS[w], liftU), x = P[0].x + (U.cols * U.s) / 2 + 14, half = Math.max(120, P[1].x - P[0].x - U.cols * U.s - 44), n2 = u.also, n1 = u.loss.length - n2, hOf = n => (n / U.cols) * U.s;
    let prev = Infinity;
    for (const [n, y0, tone, name] of [[n1, 0, T.fall1, 'All other firms gained, but less than these firms lost'], [n2, hOf(n1), DEEPLOSS, 'All other firms lost sales too']]) {
      if (!n) continue;
      const mid = P[0].y - y0 - hOf(n) / 2, lines = wrap(ctx, name, half, G.cap, 500, true), hgt = lines.length * G.capLh + G.amt + 5, y = Math.min(mid - hgt / 2 + 9, prev - hgt - 6); prev = y;
      ctx.globalAlpha = alpha; ctx.strokeStyle = tone; ctx.lineWidth = 1.5; seg(ctx, x - 9, mid, x - 2, mid); ctx.globalAlpha = 1;
      lines.forEach((s, i) => K.text(ctx, s, x, y + G.capLh * i, { size: G.cap, caps: true, color: T.muted, alpha }));
      K.text(ctx, K.n0.format(n) + ' ' + (n === 1 ? 'industry' : 'industries'), x, y + G.capLh * lines.length + 3, { size: G.amt, weight: 700, color: tone, alpha });
    }
  }
  // One industry alone on the scale: each line of its record is a bar across the pan, with its name and amount on it.
  function industry(ctx, I, code, w, P, grow) {
    const unit = oneUnit(I) * ease(grow), a = Math.min(1, grow * 1.6);
    for (const [list, pan] of [[I.lost, 0], [I.gained, 1]]) {
      const pl = P[pan], x = pl.x - G.Pw / 2; let y = pl.y;
      for (const r of list) {
        const h = Math.abs(r.v) * unit; if (h < 0.25) continue;
        const top = y - h, hh = Math.max(h, 1.5), g = hh >= 5 ? 1 : 0;
        if (r.hollow) {
          ctx.globalAlpha = a * 0.06; ctx.fillStyle = r.tone; ctx.fillRect(x, top + g / 2, G.Pw, hh - g);
          ctx.globalAlpha = a; ctx.strokeStyle = r.tone; ctx.lineWidth = 1.5; if (hh >= 4) ctx.strokeRect(x + 0.75, top + g / 2 + 0.75, G.Pw - 1.5, hh - g - 1.5); else { ctx.globalAlpha = a * 0.4; ctx.fillRect(x, top, G.Pw, hh); }
        } else { ctx.globalAlpha = a; ctx.fillStyle = r.tone; ctx.fillRect(x, top + g / 2, G.Pw, hh - g); }
        ctx.globalAlpha = 1;
        if (grow > 0.6) barLabel(ctx, WHO(YEARS[w])[r.who], r.bar || r.name, K.rub(r.v, true), firmsOf(r), x, top, G.Pw, hh, r, a);
        if (grow > 0.6) boxes.push({ x, y: top - (hh < 8 ? (8 - hh) / 2 : 0), w: G.Pw, h: Math.max(hh, 8), band: r, c: code, win: w });
        y -= h;
      }
    }
  }
  // The words between the piles when one industry stands alone, in the order of every lettered box: its class, its name, its
  // figure. Then a key of two rows. Round 4 set them as one block on one left edge. Round 5 sets the block on the stage's centre
  // axis, the axis of the button above it and of the scale's pivot (the author's note of 3 December on a-one-joined.png): the
  // class and each line of the name are centred, the figure with the two short lines beside it is centred as one unit, and the
  // key is one group, left-aligned inside itself and centred as a whole. The lines stay short. (Round 3 centred long lines one
  // by one, which he marked "loose and dense".) Nothing in the block is cut: the class takes a second line before it loses a
  // word, and so does a row of the key. On a narrow window the block stays on the left edge above the piles.
  // Returns the y under the name, which the totals on a narrow window keep clear of.
  function centre(ctx, I, code, w, a) {
    if (a <= 0.01) return 0;
    const y = YEARS[w], r = SETS[w].by[code], mid = !G.narrow, wid = mid ? Math.min(G.gap - 64, 430) : G.W - 24, align = mid ? 'center' : 'left';
    const ax = size => (mid ? G.cx + 0.04 * size : 12);      // tracked capitals carry their spacing after the last letter too: a centred line is set half of it to the right, so that its ink stands on the axis
    let yy = mid ? 72 : 60, cs = 12, cls = null;               // its class: the code and its division, whole, on one line or two
    for (const sz of [12, 11, 10.5]) { cs = sz; cls = (mid ? wrapEven : wrap)(ctx, code + ' · ' + K.division(r.d), wid, sz, 500, true); if (cls.length <= 2) break; }
    const clh = Math.round(cs * 1.35);
    cls.forEach((t, i) => K.text(ctx, t, ax(cs), yy + clh * i, { size: cs, caps: true, color: T.muted, align, alpha: a }));
    yy += clh * (cls.length - 1) + 7;
    const title = K.title(code), words = title.split(' '); let ts = 0, lines = null;      // its name: the largest size at which it stands whole on two lines, and a third line at the smallest size before a word is lost
    for (const sz of mid ? [26, 22, 19, 16.5, 14.5, 13, 12] : [16.5, 14.5, 13, 12]) { ts = sz; lines = wrapWords(ctx, words, wid, sz); if (lines && lines.length <= 2) break; }
    if (!lines || lines.length > 3) { const all = wrap(ctx, title, wid, ts, 700, true); lines = cutWords(ctx, title, wid, ts, 3) || all.slice(0, 2).concat([K.fit(ctx, all.slice(2).join(' '), wid, ts, 700, true)]); }
    const lh = Math.round(ts * 1.16);
    lines.forEach((t, i) => K.text(ctx, t, ax(ts), yy + ts * 0.86 + i * lh, { size: ts, weight: 700, caps: true, color: T.cursor, align, alpha: a }));
    yy += lines.length * lh + 12;
    if (!mid) return yy - 12;
    const N = netPercent(I, r), num = K.pts(N, true) + '%', l1 = 'net recorded change', l2 = 'of its ' + y[0] + ' sales';
    const sw = Math.max(K.width(ctx, l1, 12, 500, true), K.width(ctx, l2, 12, 500, true)); let ns = 42;
    for (const sz of [42, 36, 30]) { ns = sz; if (K.width(ctx, num, sz, 700) + 16 + sw <= wid + 24) break; }
    const nw = K.width(ctx, num, ns, 700), fx = Math.round(G.cx - (nw + 16 + sw) / 2);
    ctx.globalAlpha = a; Motion.text(ctx, num, fx, yy + 32, { size: ns, weight: 700, color: N >= 0 ? T.rise : T.fall, stripe: { gap: 1 } }); ctx.globalAlpha = 1;
    K.text(ctx, l1, fx + nw + 16, yy + 14, { size: 12, caps: true, color: T.muted, alpha: a });
    K.text(ctx, l2, fx + nw + 16, yy + 30, { size: 12, caps: true, color: T.muted, alpha: a });
    yy += 62;
    const keys = [[TONE.f[0], TONE.f[1], wrapEven(ctx, 'Foreign or joint ownership in ' + y[0], wid - 36, 12, 500, true)], [TONE.o[0], TONE.o[1], wrapEven(ctx, WHO(y).o, wid - 36, 12, 500, true)]];      // which tone is which group, on both pans
    const kw = 36 + Math.max(...keys.map(q => Math.max(...q[2].map(t => K.width(ctx, t, 12, 500, true))))), kx = Math.round(G.cx - kw / 2);
    for (const [t1, t2, rows] of keys) {
      ctx.globalAlpha = a; ctx.fillStyle = t1; ctx.fillRect(kx, yy - 10, 12, 12); ctx.fillStyle = t2; ctx.fillRect(kx + 14, yy - 10, 12, 12); ctx.globalAlpha = 1;
      rows.forEach((t, i) => K.text(ctx, t, kx + 36, yy + 15 * i, { size: 12, caps: true, color: T.muted, alpha: a }));
      yy += 19 + 15 * (rows.length - 1);
    }
    return yy;
  }
  const bigNum = v => (v >= 1000 ? [K.n2.format(v / 1000), 'trillion'] : v >= 10 ? [K.n0.format(v), 'billion'] : v >= 1 ? [K.n1.format(v), 'billion'] : [K.n0.format(v * 1000), 'million']);

  function draw(st) {
    if (!G) return;
    const ctx = st.ctx, th = tilt.get(), P = pans(th), e = era.get(), mo = mode.get(), li = lift.get(), fo = focus.get(), w = e > 0.5 ? 'w2015' : 'w2021', [y0, y1] = YEARS[w];
    const S = SETS[w], code = state.sel || (fo > 0.001 ? shown : null), one = code && S.by[code] ? ledgerOf(w, code, li) : null, over = one ? 1 - clamp(fo / 0.45, 0, 1) : 1, grow = one ? clamp((fo - 0.3) / 0.7, 0, 1) : 0, byUnit = mo > 0.5;
    boxes = []; lettered = [0, 0];
    scale(ctx, th, li);
    for (const [ww, ew] of [['w2021', 1 - e], ['w2015', e]]) { piles(ctx, ww, P, ew * (1 - mo) * over, li); units(ctx, ww, P, ew * mo * over, li); }
    if (one && grow > 0) industry(ctx, one, code, w, P, grow);
    // what each pile comes to, standing on it
    const big = G.narrow ? 26 : 42, uu = unitAt(S, li), keyTone = i => (i ? T.rise : T.fall);      // with ?colour=who the hue says whose sales, so the key word is bold and stays in the ink
    const hollowWords = 'no ' + y1 + ' statement: ' + Math.round(100 * (1 - li)) + '% assumed lost';
    if (over > 0.01) {
      const tot = byUnit ? [uu.loss.length, uu.gain.length] : [S.lost + S.hollow * (1 - li), S.gained];
      const cap = ['industries where all other firms gained less than firms with foreign or joint ownership lost', 'industries where all other firms gained more than firms with foreign or joint ownership lost'];
      const hr = [heights('w2021', false, li), heights('w2015', false, li)], hu = [heights('w2021', true, li), heights('w2015', true, li)];
      [0, 1].forEach(i => {
        const num = byUnit ? K.n0.format(tot[i]) : '₽' + K.n1.format(tot[i]), pile = lerp(lerp(hr[0][i], hr[1][i], e), lerp(hu[0][i], hu[1][i], e), mo);
        // Weighed by industries, each caption holds both words and is three lines long already, so it stays as it was.
        const rows = byUnit ? wrap(ctx, cap[i], G.Pw, G.cap, 500, true).slice(0, 3).map(t => [[[t, T.muted, 500, tokWidth(ctx, t, G.cap, 500)]], G.cap, G.capLh])
          : capRows(ctx, muted('trillion rubles of sales').concat([[i ? 'gained' : 'lost', keyTone(i), 700]]), i ? '' : hollowWords, true);
        total(ctx, num, big, keyTone(i), rows, P[i].x, P[i].y - pile, G.narrow ? 32 : 42, over);
      });
    }
    const cbot = one ? centre(ctx, one, code, w, grow) : 0;      // the words between the piles. On a narrow window they stand above the piles, and the totals keep clear of them
    if (one && grow > 0.01) {
      const u1 = oneUnit(one) * ease(grow), tot = [one.loss, one.gain], full = tot.map(v => v * u1);
      [0, 1].forEach(i => {
        const [num, word] = bigNum(tot[i]);
        total(ctx, '₽' + num, G.narrow ? 22 : 38, keyTone(i), capRows(ctx, muted(word + ' rubles').concat([[i ? 'gained' : 'lost', keyTone(i), 700]]), 'in this industry', false), P[i].x, P[i].y - full[i], G.narrow ? Math.max(150, cbot + 26) : 42, grow);
      });
    }
    // which pan is heavier, and by how much. It stands by the foot of the scale, clear of everything that moves.
    const wt = one && fo > 0.5 ? [one.loss, one.gain] : byUnit ? [uu.loss.length, uu.gain.length] : [S.lost + S.hollow * (1 - li), S.gained], diff = wt[1] - wt[0];
    if (!tilt.moving || state.dragging) {
      const near = Math.abs(diff) < 0.004 * (wt[0] + wt[1]), unitWord = one && fo > 0.5;
      const amount = '₽' + (unitWord ? K.rub(Math.abs(diff)) + ' rubles' : K.n1.format(Math.abs(diff)) + ' trillion rubles');
      const line = byUnit && !unitWord ? (diff === 0 ? 'As many industries on each side' : K.n0.format(Math.abs(diff)) + (Math.abs(diff) === 1 ? ' more industry' : ' more industries') + ' on the ' + (diff > 0 ? 'gained' : 'lost') + ' side')
        : near ? 'Level, to within ' + amount : (diff < 0 ? 'Losses' : 'Gains') + ' heavier by ' + amount;
      // "Losses" or "Gains" at the head of the line stands in the colour of its pan, as LOST and GAINED do under the figures.
      const lead = near || (byUnit && !unitWord) ? '' : diff < 0 ? 'Losses' : 'Gains';
      const say = (x, y, size, align) => { if (!lead) return K.text(ctx, line, x, y, { size, weight: 700, caps: true, color: T.ink, align }); tokenLine(ctx, tokenLines(ctx, [[lead, keyTone(diff < 0 ? 0 : 1), 700], [line.slice(lead.length + 1), T.ink, 700]], Infinity, size)[0], x, y, size, 1, align); };
      if (G.narrow) say(G.cx, G.ground + 14, 11, 'center');
      else { const right = th <= 0, x = G.cx + (right ? 58 : -58), align = right ? 'left' : 'right';      // the lighter side, where the lower beam rises away
        say(x, G.ground - 29, 14, align);
        // Round 6: on a canvas under about 1,050 px wide the line under it ran past the edge (found by the lettering check at 1,280 by 720).
        // It is now set at the largest size that fits its side, 11.5 px at most and 9.5 px at least.
        const under = byUnit && !unitWord ? 'The dashed line is level, as many industries on each side' : 'The dashed line is level, a ruble gained for each ruble lost', room = (right ? G.W - x : x) - 6, wide = K.width(ctx, under, 11.5, 500, true);
        K.text(ctx, under, x, G.ground - 11, { size: wide <= room ? 11.5 : Math.max(9.5, Math.floor(10 * 11.5 * room / wide) / 10), caps: true, color: T.dim, align }); }
    }
    if (over > 0.01) { if (!byUnit) layerNames(ctx, w, P, (1 - mo) * over, li); else unitNames(ctx, w, P, mo * over, li); }
    const short = S.rows.length + ' industries · ' + y0 + ' to ' + y1, full = short + ' · firms with no ' + y1 + ' statement ' + (li >= 0.996 ? 'left out' : li <= 0.004 ? 'adding nothing to the closing total' : 'taken to have kept ' + Math.round(100 * li) + '% of their ' + y0 + ' sales');
    const note = G.narrow ? '' : K.width(ctx, full, G.note, 500, true) <= G.W - 32 ? full : short, hint = one ? 'Point at a bar for its firms and sales.' : 'Point at a block for its industry. Click it to weigh that industry alone.';
    if (note) K.text(ctx, note, 16, G.H - 12, { size: G.note, caps: true, color: T.dim });
    if (!G.narrow && K.width(ctx, note, G.note, 500, true) + K.width(ctx, hint, G.note, 500, true) + 64 <= G.W) K.text(ctx, hint, G.W - 16, G.H - 12, { size: G.note, caps: true, color: T.dim, align: 'right' });
  }
  const st = K.stage(canvas, draw, resize);
  // The first frame can use fallback metrics. Both the widths and the lines
  // chosen from them need recomputing, even when the canvas hasn't resized.
  document.fonts.addEventListener('loadingdone', () => {
    tokW.clear();
    wordW.clear();
    plainW.clear();
    laid.clear();
    barLaid.clear();
    st.touch();
  });

  // ---- the cards
  const TIMES = ['', '', 'twice', 'three times', 'four times', 'five times', 'six times', 'seven times', 'eight times', 'nine times', 'ten times'];
  // The typecraft part approved on 3 December 2026 (the default since round 6, ?craft= switches it off): the list's amounts as a ledger column on a wide card.
  // One unit for the whole list, said once at the right end of the card's title bar, and every amount with its decimal point under
  // the one above. The unit is billions where the list's largest line reaches 100 billion and millions below that. In billions an
  // amount has no decimal from 100 up, one below 100, and two below 1. Every character of the typeface is as wide as every other,
  // so spaces are enough to line the points up. A narrow card keeps the amounts in words, beside the count of firms.
  const LEDGER = true;
  const ledgerUnit = I => (Math.max(...I.rows.map(r => Math.abs(r.v))) >= 100 ? 'billion' : 'million');
  const ledgerDec = (v, unit) => { const a = Math.abs(v); return unit === 'million' ? 0 : a >= 99.95 ? 0 : a >= 0.995 ? 1 : 2; };
  function ledgerAmt(v, unit, most) {                            // most: the most decimals any amount of the list has
    const a = Math.abs(v) * (unit === 'million' ? 1000 : 1), d = ledgerDec(v, unit), t = a.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    return (v < 0 ? '\u2212' : '+') + t + '\u00A0'.repeat(d === 0 ? (most ? most + 1 : 0) : most - d);
  }
  // The tooltip and the ledger use the same recorded amounts. Pooled lines disclose no endpoints.
  function recordedSales(r, y0, y1) {
    if (r.pooled) return '';
    const sales = (year, value) => year + ' sales <span class="sale-amount">' + K.rub(value) + '</span>';
    if (r.kind === 'e') return sales(y1, r.e);
    const opening = sales(y0, r.s);
    return r.kind === 'd' ? opening + '<br>' + sales(y1, r.e) : opening + ', none recorded in ' + y1;
  }
  function renderLedger(I, y, code) {
    const root = $('o-lines'), key = y[0] + ':' + code;
    if (root.dataset.ledger !== key) {
      let h = '<div class="led' + (LEDGER ? ' ledger' : '') + '">';
      for (const who of ['f', 'o']) {
        const rows = I.rows.filter(r => r.who === who); if (!rows.length) continue;
        h += '<span class="g">' + WHO(y)[who] + '</span>';
        for (const r of rows) {
          const name = r.name + ' <small>' + firmsOf(r) + '</small>';
          const sales = recordedSales(r, y[0], y[1]);
          const label = sales ? '<details class="n"><summary>' + name + '</summary><div class="endpoints">Recorded sales in 2021 rubles<br>' + sales + '</div></details>' : '<span class="n">' + name + '</span>';
          h += '<i' + (r.hollow ? ' class="h"' : '') + '></i>' + label + '<span class="f">' + firmsOf(r) + '</span><span class="v"></span>';
        }
      }
      root.innerHTML = h + '</div>';
      root.dataset.ledger = key;
    }
    // Only the change and its color vary with the slider. Keep each native disclosure and its focus.
    const values = root.querySelectorAll('.led > .v'), icons = root.querySelectorAll('.led > i');
    const unit = ledgerUnit(I), most = Math.max(0, ...I.rows.map(r => ledgerDec(r.v, unit)));
    I.rows.forEach((r, i) => {
      icons[i].style[r.hollow ? 'color' : 'backgroundColor'] = r.tone;
      values[i].className = 'v ' + (r.v < 0 ? 'lo' : 'hi');
      values[i].innerHTML = LEDGER ? '<span class="vl">' + ledgerAmt(r.v, unit, most) + '</span><span class="vw">' + K.rub(r.v, true) + '</span>' : K.rub(r.v, true);
    });
  }
  // The Window control shows the years. Only the sales change varies in the caption.
  $('back').setAttribute('aria-describedby', 'o-name');
  $('result').setAttribute('role', 'status');
  let captionPeriod;
  function sync() {
    const S = SETS[state.period], [y0, y1] = YEARS[state.period], k = state.keep, rule = ruleOf(k), u = unitAt(S, k), lv = levelAt(S), n = D.national[state.period];
    if (captionPeriod !== state.period) {
      captionPeriod = state.period;
      const change = K.n1.format(Math.abs(n.fj_change_pct)) + '%';
      const down = n.fj_change_pct < 0;
      $('finding').textContent = `Recorded sales ${down ? 'fell' : 'rose'} ${change} at firms with foreign or joint ownership.`;
    }
    // The author's wording of 3 December 2026 (marks file, part 16). The zero belongs to the total, not to the record.
    $('q0').textContent = 'Some firms are still registered but have no ' + y1 + ' statement. Hollow blocks show their ' + y0 + ' sales. They add nothing to the ' + y1 + ' total. What they sold that year is unknown.';
    const ratio = Math.round(S.gained / S.lost), times = TIMES[ratio] || K.n0.format(ratio) + ' times';
    $('q1').innerHTML = (lv > 0 ? 'With those sales counted as lost, losses outweigh gains. ' : 'Even with those sales counted as lost, gains outweigh losses in this window. ') + 'With those firms left out, gains are about ' + times + ' the losses. <b>Drag the anvil or the slider to set the share of those sales you assume the firms maintained.</b>';
    $('keep').value = Math.round(100 * k); $('kv').textContent = Math.round(100 * k) + '%';
    $('result').hidden = !state.revealed;
    const result = lv > 0 && lv < 1 ? 'The scale is level at ' + Math.round(100 * lv) + '%. That is the share of their ' + y0 + ' sales those firms would need to have kept for recorded gains to equal recorded losses.'
      : 'In this period, gains exceed losses at every slider setting.';
    if (state.revealed && $('result').textContent !== result) $('result').textContent = result;
    $('rz').setAttribute('aria-pressed', k <= 0.004); $('ro').setAttribute('aria-pressed', k >= 0.996);
    $('mr').setAttribute('aria-pressed', state.mode === 'r'); $('mi').setAttribute('aria-pressed', state.mode === 'i');
    $('w1').setAttribute('aria-pressed', state.period === 'w2021'); $('w0').setAttribute('aria-pressed', state.period === 'w2015');
    $('weigh-note').innerHTML = state.mode === 'r' ? 'Each block represents an industry. Its area shows the amount gained or lost in rubles.'
      : 'Each industry counts once. These firms lost sales in ' + (u.gain.length + u.loss.length) + ' industries. In ' + u.gain.length + ' of them, other firms gained more than was lost.';
    const sl = D.slopes[state.period][rule === 'z' ? 'full' : 'unfiled'];
    const intro = 'Across ' + S.rows.length + ' industries, larger losses at firms with foreign or joint ownership were not matched by larger gains at other firms. ';
    const interval = ' <span class="ci">95% CI ' + sl.ci_s + '</span>';
    let inference;
    if (document.documentElement.hasAttribute('data-chart-inference')) {
      const basis = k > 0 && k < 1 ? 'The slope at the ' + (rule === 'z' ? '0%' : '100%') + ' endpoint' : 'The slope';
      const zero = sl.lo <= 0 && sl.hi >= 0 ? 'does not differ significantly from zero' : 'differs significantly from zero';
      const full = sl.hi < 1 ? 'is significantly below' : sl.lo > 1 ? 'is significantly above' : 'does not differ significantly from';
      inference = basis + ' (' + sl.est_s + ') ' + full + ' one-for-one replacement and ' + zero + ' at the 5% level.';
    } else {
      const open = sl.lo < 0 && sl.hi > 0;
      inference = 'Slope ' + sl.est_s + (rule === 'o' ? ', with firms that have no statement left out' : '') + ', ' + (open ? 'not ' : '') + 'statistically significant at the 5% level.';
    }
    $('slope').innerHTML = intro + inference + interval;
    $('printed').innerHTML = 'Across all industries, these firms’ recorded sales ' + (n.fj_change < 0 ? 'fell' : 'rose') + ' by ' + K.n1.format(Math.abs(n.fj_change)) + ' trillion rubles and all other firms’ rose by ' + K.n1.format(n.other_change) + ' (Table 3.5).';
    const one = state.sel && S.by[state.sel] ? ledgerOf(state.period, state.sel, k) : null;
    $('back').hidden = !one; $('back').textContent = 'All ' + S.rows.length + ' industries'; $('one').hidden = !one; $('read').hidden = !!one;
    if (one) {
      const r = S.by[state.sel], N = netPercent(one, r);
      $('o-name').textContent = K.title(state.sel); $('o-code').textContent = state.sel + ' · ' + K.division(r.d) + ' · ' + y0 + ' sales ' + K.rub(r.base) + ' rubles';
      renderLedger(one, [y0, y1], state.sel); if (LEDGER && $('o-unit')) { $('o-unit').hidden = false; $('o-unit').textContent = ledgerUnit(one) + ' rubles'; }
      $('o-why').hidden = !one.why; $('o-why').textContent = one.why;      // said only while a combined line is on screen
      $('o-net').innerHTML = 'Each bar on the scale is one line of this list. Together they come to ' + K.pts(N, true) + '% of the industry’s ' + y0 + ' sales, with firms that have no ' + y1 + ' statement ' + (k >= 0.996 ? 'left out' : k <= 0.004 ? 'adding nothing to the closing total' : 'taken to have kept ' + Math.round(100 * k) + '%') + '.';
    }
  }
  // The rider is moved by hand, so the scale answers at once. The two buttons at the slider's ends travel there.
  function setKeep(k, d) {
    const S = SETS[state.period], lv = levelAt(S), was = state.keep; k = clamp(k, 0, 1);
    if (!state.revealed && (lv <= 0 || (was < lv) !== (k < lv) || k >= lv)) state.revealed = k > 0 || lv <= 0;
    state.keep = k; if (k !== was) state.used = true;
    if (d) { lift.set(k, d); retilt(d); } else { lift.jump(k); tilt.jump(tiltOf(state)); }
    sync();
  }
  function setMode(m) { if (state.mode === m) return; state.mode = m; mode.set(m === 'i' ? 1 : 0, 0.6); retilt(); sync(); }
  function setPeriod(p) { if (state.period === p) return; state.period = p; era.set(p === 'w2015' ? 1 : 0, 0.6); if (state.sel && !(SETS[p].by[state.sel] && ledgerOf(p, state.sel))) { state.sel = null; focus.jump(0); } if (levelAt(SETS[p]) <= 0) state.revealed = true; find.rebuild(); retilt(); sync(); }
  function select(code) {
    const ok = code && SETS[state.period].by[code] && ledgerOf(state.period, code);
    if (ok) { state.sel = code; shown = code; focus.jump(0); focus.set(1, 0.9); retilt(0.9); }
    else if (state.sel) { state.sel = null; focus.set(0, 0.6); retilt(0.6); find.clear(); }      // the industry stays drawn while it shrinks back
    tile.hide(); sync(); K.touch();
  }
  const close = () => {
    const returnToFind = $('back').matches(':focus-visible') || $('o-lines').contains(document.activeElement);
    if (state.sel) select(null);
    if (returnToFind) find.box().restore();
  };
  $('keep').addEventListener('input', e => setKeep(+e.target.value / 100));
  $('rz').addEventListener('click', () => setKeep(0, 0.9)); $('ro').addEventListener('click', () => setKeep(1, 0.9));
  $('mr').addEventListener('click', () => setMode('r')); $('mi').addEventListener('click', () => setMode('i'));
  $('w1').addEventListener('click', () => setPeriod('w2021')); $('w0').addEventListener('click', () => setPeriod('w2015'));
  $('back').addEventListener('click', close);
  addEventListener('keydown', e => { if (e.key === 'Escape' && state.sel && document.activeElement !== $('findinput')) close(); });
  // the search by name, in the Atlas's form: every industry of the window, by name
  const find = (() => {
    let box = null;
    const items = () => SETS[state.period].rows.map(r => ({ id: r.c, name: K.title(r.c), meta: r.c + ' · ' + K.division(r.d) })).sort((a, b) => a.name.localeCompare(b.name));
    const make = () => {
      const old = $('findinput'), input = old.cloneNode(false), oldList = $('findlist'), list = oldList.cloneNode(false);
      old.replaceWith(input); oldList.replaceWith(list);
      box = K.combo({ input, list, items: items(), onPick: id => select(id), empty: 'No industry by that name' });
    };
    make(); return { rebuild: make, clear: () => box.clear(), box: () => box };
  })();

  // ---- the pointer: the rider is dragged along the beam, a block answers with its industry
  const local = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const at = (x, y) => { for (let i = boxes.length - 1; i >= 0; i--) { const b = boxes[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b; } return null; };
  // 8 December 2026: the control on the beam is a small anvil, the form the author picked. It is the control's fuchsia on the stage's ground, in outline, as the
  // blocks it stands for are hollow. A hanger crosses the beam and the anvil hangs plumb under it by a ring on its face, between the two beams. x, y: its place on
  // the beam's centre line. s: 1, or less on a narrow window. The face, the foot, and the foot's sides stand on whole pixels at s = 1, so that their lines are sharp.
  function anvil(ctx, x, y, s) {
    const t = y + 5, X_ = a => x + a * s, Y_ = b => t + b * s;
    ctx.save(); ctx.strokeStyle = T.cursor; ctx.fillStyle = T.stage; ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    ctx.lineWidth = 3; seg(ctx, x, y - 8, x, Y_(1.5));                                                   // the hanger, across the beam
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, Y_(4.2), 2.7 * s, 0, 2 * Math.PI); ctx.fill(); ctx.stroke();      // the ring
    ctx.beginPath(); ctx.moveTo(X_(13), Y_(8)); ctx.lineTo(X_(-5), Y_(8));                               // the face, from the heel to the horn
    ctx.quadraticCurveTo(X_(-11), Y_(8.3), X_(-16.5), Y_(10.8)); ctx.quadraticCurveTo(X_(-11), Y_(14.8), X_(-5), Y_(15));      // the horn, to its tip and back under it
    ctx.bezierCurveTo(X_(-3.4), Y_(17.4), X_(-3.6), Y_(19), X_(-4.2), Y_(20.4)); ctx.quadraticCurveTo(X_(-5.4), Y_(23), X_(-10), Y_(24));      // the waist, and out to the foot
    ctx.lineTo(X_(-10), Y_(27)); ctx.lineTo(X_(10), Y_(27)); ctx.lineTo(X_(10), Y_(24));
    ctx.quadraticCurveTo(X_(5.4), Y_(23), X_(4.2), Y_(20.4)); ctx.bezierCurveTo(X_(3.6), Y_(19), X_(3.8), Y_(17), X_(6.5), Y_(15));
    ctx.lineTo(X_(13), Y_(14)); ctx.closePath(); ctx.fill(); ctx.stroke();                               // under the heel
    ctx.restore();
  }
  const onRider = (x, y) => G && G.rider && Math.hypot(x - G.rider.x, y - G.rider.y) <= 24;
  function onBeam(x, y) {                                    // the kept share under a point of the graduated arm, or null
    if (!G || !G.rider) return null;
    const th = tilt.get(), dx = x - G.cx, dy = y - G.fy, along = dx * Math.cos(th) + dy * Math.sin(th), off = -dx * Math.sin(th) + dy * Math.cos(th);
    return Math.abs(off) <= 14 && along >= G.rider.x0 - 10 && along <= G.rider.x1 + 10 ? clamp((along - G.rider.x0) / (G.rider.x1 - G.rider.x0), 0, 1) : null;
  }
  function dragTo(x, y) { const th = tilt.get(), along = (x - G.cx) * Math.cos(th) + (y - G.fy) * Math.sin(th); setKeep(Math.round(100 * clamp((along - G.rider.x0) / (G.rider.x1 - G.rider.x0), 0, 1)) / 100); }
  canvas.addEventListener('pointerdown', e => { const [x, y] = local(e); if (onRider(x, y)) { state.dragging = true; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} e.preventDefault(); tile.hide(); } });
  canvas.addEventListener('pointermove', e => {
    const [x, y] = local(e);
    if (state.dragging) return dragTo(x, y);
    if (onRider(x, y) || onBeam(x, y) != null) { canvas.style.cursor = 'ew-resize'; return tile.hide(); }
    const b = at(x, y); canvas.style.cursor = b && !b.band ? 'pointer' : ''; if (!b || tilt.moving) return tile.hide();
    const y1 = YEARS[b.win][1], y0 = YEARS[b.win][0], r = SETS[b.win].by[b.c];
    if (b.band) {
      const q = b.band, sales = recordedSales(q, y0, y1);
      const measure = q.increase && state.keep > 0 ? 'Change at this setting' : 'Recorded change';
      return tile.show('<b>' + (q.bar || q.name) + '</b>' + (q.bar ? '' : '<span class="code">' + WHO([y0, y1])[q.who] + '</span><br>') + firmsOf(q) + (sales ? '<br>' + sales : '') + '<br>' + measure + ' <span class="f">' + K.rub(q.v, true) + '</span>'
        + (q.pooled ? '<br><span class="code">' + (q.few ? WHY.group : WHY.joined) + '</span>' : ''), x, y);
    }
    const apart = !(b.L && b.L.hollow) || SETS[b.win].own[b.L.who].has(b.c);      // a no-statement line that is not a line of its own in the industry's list shows no amount
    const what = b.unit ? 'Firms with foreign or joint ownership lost <span class="f">' + K.rub(b.lost) + '</span> rubles. All other firms ' + (b.other < 0 ? 'lost <span class="f">' + K.rub(-b.other) : 'gained <span class="f">' + K.rub(b.other)) + '</span>.'
      : b.L.name.replace('%y', y1) + ' <span class="f">' + (apart ? K.rub(b.v * 1000) + ' rubles' : 'amount not shown') + '</span>' + (apart ? '' : '<br><span class="code">Not a line of its own in this industry’s list</span>');
    tile.show('<b>' + K.title(b.c) + '</b><span class="code">' + b.c + ' · ' + K.division(r.d) + '</span><br>' + what + '<br><span class="code">Click to weigh this industry alone</span>', x, y);
  });
  const drop = e => { if (state.dragging) { state.dragging = false; try { canvas.releasePointerCapture(e.pointerId); } catch (_) {} K.touch(); } };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('pointerleave', () => tile.hide());
  canvas.addEventListener('click', e => {
    const [x, y] = local(e); if (onRider(x, y)) return;
    const kb = onBeam(x, y); if (kb != null) return setKeep(Math.round(100 * kb) / 100, 0.5);
    const b = at(x, y); if (b && !b.band) select(b.c); else if (!b && state.sel) close();
  });

  // ---- a capture, or a link, may set the state
  function set(o) {
    if (o.rule) o.keep = o.rule === 'o' ? 1 : 0;
    if (o.keep != null) { state.keep = clamp(+o.keep, 0, 1); state.revealed = state.keep > 0; state.used = state.keep > 0; lift.jump(state.keep); }
    if (o.mode) { state.mode = o.mode; mode.jump(o.mode === 'i' ? 1 : 0); }
    if (o.period) { state.period = o.period; era.jump(o.period === 'w2015' ? 1 : 0); find.rebuild(); }
    if ('sel' in o) { state.sel = o.sel && SETS[state.period].by[o.sel] && ledgerOf(state.period, o.sel) ? o.sel : null; shown = state.sel; focus.jump(state.sel ? 1 : 0); }
    tilt.jump(tiltOf(state)); sync(); K.touch(); return true;
  }
  // Preview the control once at rest. A reader who starts using the exhibit owns the scale immediately.
  function scheduleNudge() {
    const listeners = new AbortController();
    let moving = false;
    let timer = setTimeout(() => {
      moving = true;
      lift.set(0.12, 0.5);
      tilt.set(tiltOf({ ...state, keep: 0.12 }), 0.5);
      timer = setTimeout(() => {
        lift.set(state.keep, 0.6);
        retilt(0.6);
        timer = setTimeout(() => listeners.abort(), 600);
      }, 580);
    }, 2100);
    function cancel() {
      clearTimeout(timer);
      listeners.abort();
      if (moving) {
        lift.jump(state.keep);
        tilt.jump(tiltOf(state));
      }
    }
    for (const event of ['pointerdown', 'keydown', 'click', 'input', 'wheel']) {
      addEventListener(event, cancel, { capture: true, passive: true, signal: listeners.signal });
    }
  }
  K.expose({ set, keep: setKeep, mode: setMode, period: setPeriod, select, find: () => find.box(), rider: () => G && G.rider, beamAt: (x, y) => onBeam(x, y), level: () => levelAt(SETS[state.period]), state: () => Object.assign({ lettered: lettered.slice(), round3: boxes.filter(b => !b.band && b.w >= 84 && b.h >= 22).length, tilt: +(tilt.get() * 180 / Math.PI).toFixed(2), boxes: boxes.length, rho: G && Math.round(G.rho) }, state),
    biggest: n => G.piles[state.period].map(p => [p.L.k, p.rects.slice(0, n || 3).map(r => r.c)]),
    // for a capture: where the bars of an opened industry are, and where one industry's block of a layer is
    bars: () => boxes.filter(b => b.band).map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h, pooled: !!b.band.pooled, name: b.band.name })),
    blockOf: (code, layer) => { const b = boxes.find(q => q.L && q.L.k === layer && q.c === code); return b ? { x: b.x, y: b.y, w: b.w, h: b.h } : null; } });
  const q = K.Q, init = {};
  for (const k of ['rule', 'keep', 'mode', 'period', 'sel']) if (q.has(k)) init[k] = q.get(k);
  sync();
  requestAnimationFrame(() => {
    st.render();
    if (Object.keys(init).length) set(init);
    else if (K.FROZEN || K.REDUCED) set({});
    else { retilt(1.5); scheduleNudge(); }
  });
})();
