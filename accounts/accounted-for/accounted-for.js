(function () {
  'use strict';
  const D = window.CH3, K = window.Sketch, T = K.theme;
  const host = document.getElementById('field'), canvas = host.querySelector('canvas'), tile = K.tile(document.getElementById('tile'), host);
  const $ = id => document.getElementById(id);
  const YEARS = { w2021: ['2021', '2024'], w2015: ['2015', '2018'] }, FLOOR = D.floor || 3, NOCLASS = K.NOCLASS || '__UNCLASSIFIED__';
  // How a combined group that one larger status joined is shown. true: as the larger status, "with one or two firms of another
  // status", in that status's own mark. false: a kind of its own, named from all its members. ?hosted and ?hosted=0 choose by hand.
  const HOSTED = true;
  const ORDER = ['a', 'b', 'x', 'c', 'd', 'p', 'u'], KINDS = ['a', 'b', 'x', 'c', 'd', 'p'], SHOWN = ['a', 'b', 'd', 'c', 'x', 'p'];
  // The groups of the field: industries by the share with no closing statement, in the bands of the dissertation's Figure C.2
  // (5, 15, 30 and 50%, the author's decision of 2 December 2026). The edges come with the data file, so the two cannot disagree.
  const EDGES = D.edges || [5, 15, 30, 50], NB = EDGES.length + 1;      // NB groups, and one more place after them for sales the accounts do not place
  const BINS = ['under ' + EDGES[0] + '%'].concat(EDGES.slice(1).map((e, i) => EDGES[i] + ' to ' + e + '%'), [EDGES[EDGES.length - 1] + '% and over']);
  // Over a column the middle groups are ranges with a dash, as Figure C.2 letters its bands, so that a narrow column and a wide one
  // carry the same form of name. The two end groups are in words and fall back to a short form where a column has no room.
  const HEADS = BINS.map((str, i) => (i > 0 && i < EDGES.length ? EDGES[i - 1] + '\u2013' + EDGES[i] + '%' : str));
  const HEADS_S = ['<' + EDGES[0] + '%'].concat(HEADS.slice(1, -1), [EDGES[EDGES.length - 1] + '%+']);
  const TONE = { a: T.rise, b: T.rise6, x: T.deep, c: T.dim, d: T.ink, p: T.zero, u: T.below };
  const WORD = y1 => ({ a: 'Still recorded as foreign or joint', b: 'Recorded as private by ' + y1, c: 'Dissolved, no ' + y1 + ' statement', d: 'Still registered, no ' + y1 + ' statement',
    x: 'Other recorded ownership', p: 'Statuses shown together, where one has fewer than three firms', u: 'Opening sales outside the five statuses' });
  const SHORT = y1 => ({ a: 'still foreign or joint', b: 'recorded as private', c: 'dissolved', d: 'no ' + y1 + ' statement', x: 'other ownership', p: 'shown together', u: 'other sales' });
  // a status inside the name of a combined group
  const JOIN = y1 => ({ a: 'still recorded as foreign or joint', b: 'recorded as private by ' + y1, x: 'other recorded ownership', c: 'dissolved', d: 'still registered with no ' + y1 + ' statement' });
  // What a row of an industry is called. o is the industry as parts() reads it.
  const rowName = (o, k, y1) => (k === 'p' ? (o.whole ? 'Status not shown' : K.joinNames(o.members.split('').map(m => JOIN(y1)[m]))) : WORD(y1)[k] + (o.host === k ? ', with one or two firms of another status' : ''));
  const firmsOf = (o, k, n) => (k === 'p' && o.few ? 'one or two firms' : K.n0.format(n) + (n === 1 ? ' firm' : ' firms'));
  // The one block that is not an industry: firms whose activity code in the record has no four-digit class.
  const NOCLASS_SAYS = 'Firms whose activity code in the record is broader than a four-digit class, or missing. They are not among the 572 industries of Figure 3.5.';
  const NOCLASS_BRIEF = 'An activity code broader than a four-digit class, or none.';
  const divisionOf = d => (d === '__' ? 'A broader activity code in the record, or none' : K.division(d));
  const under = c => (c === NOCLASS ? NOCLASS_SAYS : c + ' · ' + divisionOf(c.slice(0, 2)));      // the line under an industry's name
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
  function wrap(ctx, str, max, size, weight, caps) { const out = []; let line = ''; for (const w of String(str).split(' ')) { const t = line ? line + ' ' + w : w; if (line && K.width(ctx, t, size, weight, caps) > max) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }

  // ---- one industry in one window, as the data file holds it: firms and opening sales by status, with the combined group as "p"
  const pcache = {};
  function parts(w, code) {
    const key = w + ':' + code; if (key in pcache) return pcache[key];
    const p = D.accounts[w][code]; if (!p) return (pcache[key] = null);
    const firms = { p: 0 }, sal = { p: 0 }, o = { firms, sales: sal, members: '', whole: false, joined: '', few: false, host: '' };
    for (const k of 'abxcd') { const v = p[k] || [0, 0]; firms[k] = v[0]; sal[k] = v[1]; }
    if (p.p) {
      o.members = p.p[2]; o.whole = !!p.p[3]; o.joined = p.p[4] || ''; o.few = p.p[0] < FLOOR;
      if (HOSTED && o.joined && !o.whole) { o.host = o.joined; firms[o.host] = p.p[0]; sal[o.host] = p.p[1]; }      // shown as the status that joined, with the one or two firms it took in
      else { firms.p = p.p[0]; sal.p = p.p[1]; }
    }
    o.nf = KINDS.reduce((t, k) => t + firms[k], 0); o.ns = KINDS.reduce((t, k) => t + sal[k], 0);
    // The no-statement share that places the industry: its own row, or the combined group where that status, with three or more
    // firms, is the one that joined it. Where one or two firms hold it, the share is not shown and counts as none.
    o.dk = firms.d > 0 ? 'd' : (o.joined === 'd' && firms.p > 0 ? 'p' : '');
    return (pcache[key] = o);
  }
  // ---- an industry's marks in one unit, and the group it stands in
  function build(w, unit) {
    const out = []; let placed = 0;
    for (const c of Object.keys(D.accounts[w])) {
      const o = parts(w, c); if (!o || !o.nf) continue;
      placed += o.ns;
      const n = {}; let tot = 0;
      for (const k of KINDS) { n[k] = unit === 'firms' ? o.firms[k] : Math.round(o.sales[k]); tot += n[k]; }
      if (!tot) { const top = KINDS.reduce((a, k) => (o.sales[k] > o.sales[a] ? k : a), 'a'); n[top] = 1; tot = 1; }
      const share = !o.dk ? 0 : unit === 'firms' ? 100 * o.firms[o.dk] / o.nf : (o.ns ? 100 * o.sales[o.dk] / o.ns : 0);
      out.push({ c, d: c.slice(0, 2), n, tot, firms: o.firms, sales: o.sales, o, nf: o.nf, ns: o.ns, share, bin: EDGES.reduce((s, e) => s + (share >= e), 0) });
    }
    out.sort((p, q) => p.bin - q.bin || q.tot - p.tot);
    if (unit === 'sales') { const rest = Math.round(D.national[w].fj_open * 1000 - placed); if (rest > 0) out.push({ c: 'unplaced', d: '~', n: { u: rest }, tot: rest, firms: {}, sales: { u: rest }, rest: true, bin: NB }); }
    return out;
  }
  // Blocks stand side by side in strips, 1 px apart. A block that reaches the end of a strip goes on at the start of the next.
  // The smallest blocks share a column, one empty cell apart, so that a few marks do not take a whole column.
  function place(list, rows, p, W, out) {
    let s = 0, x = 0, col = null;
    for (const it of list) {
      if (it.tot <= rows / 2) {
        if (!col || col.s !== s || col.used + 1 + it.tot > rows) { let lead = x === 0 ? 0 : 1; if (x + lead + p - 1 > W) { s++; x = 0; lead = 0; } x += lead; col = { x, used: 0, s }; x += p; }
        const r0 = col.used ? col.used + 1 : 0; if (out) out.push({ it, segs: [{ s, x: col.x, c0: 0, n: 1, r0, rows: it.tot }] }); col.used = r0 + it.tot; continue;
      }
      col = null;
      const cols = Math.ceil(it.tot / rows); let lead = x === 0 ? 0 : 1;
      if (x + lead + p - 1 > W) { s++; x = 0; lead = 0; }
      x += lead; const segs = out ? [] : null; let c0 = 0;
      while (c0 < cols) { const n = Math.max(1, Math.min(cols - c0, Math.floor((W - x + 1) / p))); if (out) segs.push({ s, x, c0, n }); x += n * p; c0 += n; if (c0 < cols) { s++; x = 0; } }
      if (out) out.push({ it, segs });
    }
    return s + 1;
  }
  // The field fills its box. The largest mark that fits is used. Strips are spaced to take the whole height, and what width is
  // left over goes between the groups first, so that the groups read as columns.
  const HEAD = 92, GAPB = 18, GAPS = 8, GAPMAX = 96;      // room above the field for its title and two lines over each column (66 in round 4, before the lettering grew)
  let serial = 0;
  function arrange(list, box) {
    const groups = []; for (let b = 0; b <= NB; b++) { const items = list.filter(it => it.bin === b); if (items.length || b < NB) groups.push({ b, items, mass: items.reduce((s, it) => s + it.tot, 0) }); }
    const total = groups.reduce((s, g) => s + g.mass, 0), binned = groups.filter(g => g.b < NB).reduce((s, g) => s + g.mass, 0), fieldH = box.h - HEAD, minW = 44;
    const ptsA = {}, ptsB = {}, blk = {}, blocks = [], bins = [], heads = []; for (const k of ORDER) { ptsA[k] = []; ptsB[k] = []; blk[k] = []; }
    const share = g => (binned ? 100 * g.mass / binned : 0);
    let p = 2, R = 28, gapS = GAPS, gapB = GAPB, q = 2, height = 0;
    const put = (g, x0, y0, w) => {                            // one group's blocks from its corner. Returns the strips it took
      const placed = [], S = g.items.length ? place(g.items, R, p, w, placed) : 0;
      for (const b of placed) {
        const rects = b.segs.map(s => ({ x: x0 + s.x, y: y0 + s.s * (R * p + gapS) + (s.r0 || 0) * p, w: s.n * p, h: (s.rows || R) * p, c0: s.c0, n: s.n })), idx = {}, j = blocks.length; let i = 0, gi = 0;
        for (const k of ORDER) { idx[k] = [ptsA[k].length / 2, b.it.n[k] || 0]; for (let m = 0; m < (b.it.n[k] || 0); m++, i++) { const c = Math.floor(i / R); while (c >= rects[gi].c0 + rects[gi].n) gi++; ptsA[k].push(rects[gi].x + (c - rects[gi].c0) * p, rects[gi].y + (i % R) * p); blk[k].push(j); } }
        const main = rects.reduce((a, r) => (r.w > a.w ? r : a), rects[0]); blocks.push({ it: b.it, j, x: main.x, y: main.y, w: main.w, h: main.h, rects, idx });
      }
      return S;
    };
    if (box.stacked) {                                         // a narrow window: one group under another, each as wide as the stage
      gapS = 4;
      for (const pp of [4, 3, 2]) { p = pp; R = Math.max(8, Math.round(56 / p)); let y = 48; for (const g of groups) y += 34 + (g.items.length ? place(g.items, R, p, box.w, null) * (R * p + gapS) : 0); if (y <= Math.max(640, 1.3 * box.view)) break; }
      let y = box.y + 44;
      for (const g of groups) { const S = put(g, box.x, y + 22, box.w); bins.push({ b: g.b, x: box.x, y, w: box.w, mass: g.mass, share: share(g) }); y += 22 + S * (R * p + gapS) + 12; }
      height = y;
    } else {
      // When even the smallest marks cannot fit across, use the scrollable layout.
      const avail = box.w - GAPB * (groups.length - 1); let best = null;
      for (const pp of [8, 7, 6, 5, 4, 3, 2]) {
        let fit = null;
        for (let r = Math.round(190 / pp); r >= Math.max(6, Math.round(60 / pp)); r--) {       // strips between 60 and 190 px tall
          const S = Math.max(1, Math.floor((fieldH + GAPS) / (r * pp + GAPS))), over = fieldH - (S * r * pp + (S - 1) * GAPS), waste = Math.max(0, over - 10 * (S - 1));
          if (over < 0 || (fit && waste > fit.waste)) continue;      // keep ties for the width comparison
          // Even with no gaps between blocks, each column holds at most S * r marks across the strips.
          const least = groups.reduce((n, g) => n + Math.max(minW, Math.ceil(g.mass / (S * r)) * pp - 1), 0);
          if (least > avail) continue;
          // the narrowest each group can be and still stand in S strips
          const need = groups.map(g => { if (!g.items.length) return minW; let lo = minW, hi = avail; if (place(g.items, r, pp, hi, null) > S) return Infinity; while (hi - lo > 2) { const m = (lo + hi) / 2; if (place(g.items, r, pp, Math.floor(m), null) <= S) hi = m; else lo = m; } return Math.ceil(hi); });
          const sum = need.reduce((s, v) => s + v, 0);
          if (sum <= avail && (!fit || waste < fit.waste || (waste === fit.waste && sum > fit.sum))) fit = { p: pp, R: r, S, need, sum, over, waste };
        }
        if (fit) { best = fit; break; }
      }
      if (!best) return arrange(list, { ...box, stacked: true });
      p = best.p; R = best.R;
      gapS = GAPS + (best.S > 1 ? clamp(Math.floor(best.over / (best.S - 1)), 0, 10) : 0);
      let spare = avail - best.sum; const more = groups.length > 1 ? Math.min(GAPMAX - GAPB, Math.floor(spare / (groups.length - 1))) : 0;
      gapB = GAPB + more; spare -= more * (groups.length - 1);
      const wsum = groups.reduce((s, g) => s + Math.max(g.mass, 1), 0); let x0 = box.x;
      groups.forEach((g, j) => { const w = Math.floor(best.need[j] + spare * Math.max(g.mass, 1) / wsum); put(g, x0, box.y + HEAD, w); bins.push({ b: g.b, x: x0, y: box.y, w, mass: g.mass, share: share(g) }); x0 += w + gapB; });
    }
    // the other arrangement: one block for each status, the same marks in the same order
    const count = {}; for (const k of ORDER) count[k] = ptsA[k].length / 2;
    const live = ORDER.filter(k => count[k] > 0);
    if (box.stacked) {
      q = p; const cols = Math.max(1, Math.floor(box.w / q)); let y = box.y + 44;
      for (const k of live) { for (let i = 0; i < count[k]; i++) ptsB[k].push(box.x + (i % cols) * q, y + 22 + Math.floor(i / cols) * q); heads.push({ k, x: box.x, y, w: box.w, n: count[k] }); y += 22 + Math.ceil(count[k] / cols) * q + 12; }
      height = Math.max(height, y);
    } else {
      let rows = 1, widths = [], gap = 26; const sumw = () => widths.reduce((s, v) => s + v, 0);
      for (q = p; q >= 2; q--) { rows = Math.max(1, Math.floor(fieldH / q)); widths = live.map(k => Math.ceil(count[k] / rows) * q); if (sumw() + gap * (live.length - 1) <= box.w) break; }
      if (q < 2) return arrange(list, { ...box, stacked: true });
      if (live.length > 1) gap = clamp(Math.floor((box.w - sumw()) / (live.length - 1)), 26, 90);
      let sx = box.x;
      live.forEach((k, j) => { for (let i = 0; i < count[k]; i++) ptsB[k].push(sx + Math.floor(i / rows) * q, box.y + HEAD + (i % rows) * q); heads.push({ k, x: sx, y: box.y, w: widths[j], n: count[k] }); sx += widths[j] + gap; });
    }
    for (const k of ORDER) { ptsA[k] = Float32Array.from(ptsA[k]); ptsB[k] = Float32Array.from(ptsB[k]); blk[k] = Float32Array.from(blk[k]); }      // typed from here on: half the memory, and ready for the GPU
    return { id: ++serial, p, q, R, gapB, stacked: !!box.stacked, height, ptsA, ptsB, blk, blocks, bins, heads, count, marks: total, binned };
  }

  const state = { step: 1, unit: 'sales', period: 'w2021', by: 'share', focus: null, anchor: 0 };
  const step = new K.Anim(1), sales = new K.Anim(1), era = new K.Anim(0), arr = new K.Anim(0), open = new K.Anim(0), sweep = new K.Anim(1);
  const ANIMS = [step, sales, era, arr, open, sweep];
  let box = { x: 20, y: 34, w: 100, h: 100 }, layouts = {}, size = [0, 0], warmer = 0;

  // ---- the GPU engine: every mark of a layout in one buffer, one draw call for each layout on screen ---------------------------
  const FIELD = (function () {
    const want = K.Q.get('engine'); if (want === '2d') return null;
    const DRAW = ['a', 'b', 'x', 'p', 'u', 'd', 'c'], KIND = { a: 0, b: 1, x: 2, p: 3, u: 4, d: 5, c: 6 };      // the 2D engine's order of drawing
    const VS = [
      'precision highp float;',
      'attribute vec2 aFrom; attribute vec2 aTo; attribute float aKind; attribute float aBlock;',
      'uniform vec2 uDev; uniform vec2 uBox; uniform float uDpr; uniform float uU; uniform float uMs; uniform float uSkip; uniform float uSnap; uniform float uS; uniform float uSu; uniform float uSweep;',
      'varying float vKind; varying float vQ; varying vec2 vO;',
      'void main() {',
      '  vec2 w = mix(aFrom, aTo, uU);',                                                              // the place between the two arrangements, in CSS px
      '  vQ = uSweep > 0.5 ? clamp((uSu * 1.3 - (w.x - uBox.x) / uBox.y) / 0.16, 0.0, 1.0) * uS : uS;',  // how far the closing year has reached this mark
      '  vec2 p = uSnap > 0.5 ? floor(w + 0.5) : w;',
      '  float size = uMs * uDpr;',
      '  vO = p * uDpr; vKind = aKind;',                                                              // the mark\'s corner in device px, from the top left
      '  vec2 c = vO + 0.5 * size;',
      '  gl_Position = abs(aBlock - uSkip) < 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : vec4(c.x / uDev.x * 2.0 - 1.0, 1.0 - c.y / uDev.y * 2.0, 0.0, 1.0);',   // an opened industry\'s marks are drawn on the 2D canvas
      '  gl_PointSize = ceil(size) + 2.0;',
      '}'].join('\n');
    const FS = [
      'precision highp float;',
      'uniform vec2 uDev; uniform float uDpr; uniform float uMs; uniform float uAlpha; uniform vec4 uHole; uniform float uHoleK;',
      'uniform vec3 cMuted; uniform vec3 cA; uniform vec3 cB; uniform vec3 cX; uniform vec3 cP; uniform vec3 cU; uniform vec3 cD; uniform vec3 cC;',
      'varying float vKind; varying float vQ; varying vec2 vO;',
      // the share of this pixel that the rectangle from a to b covers: the edge a 2D canvas draws for the same rectangle
      'float cov(vec2 f, vec2 a, vec2 b) { vec2 c = clamp(min(f + 0.5, b) - max(f - 0.5, a), 0.0, 1.0); return c.x * c.y; }',
      'void main() {',
      '  vec2 f = vec2(gl_FragCoord.x, uDev.y - gl_FragCoord.y);',
      '  float size = uMs * uDpr; vec2 a = vO; vec2 b = vO + size;',
      '  float sq = cov(f, a, b);',
      '  float A = uAlpha * (1.0 - (1.0 - uHoleK) * cov(f, uHole.xy * uDpr, uHole.zw * uDpr));',      // under an opened industry the field is dimmed, as the 2D engine\'s flat ground dims it
      '  if (vKind < 3.5) {',                                                                          // a statement in three tones, and statuses shown together
      '    vec3 tone = vKind < 0.5 ? cA : (vKind < 1.5 ? cB : (vKind < 2.5 ? cX : cP));',
      '    float al = sq * A; gl_FragColor = vec4(mix(cMuted, tone, vQ) * al, al);',
      '  } else if (vKind < 4.5) {',                                                                   // opening sales outside the five statuses
      '    float al = sq * A * 0.8; gl_FragColor = vec4(cU * al, al);',
      '  } else {',
      '    float under = sq * A * (1.0 - vQ); float top; vec3 tone;',
      '    if (vKind < 5.5) {',                                                                        // still registered, no statement: a ring
      '      tone = cD;',
      '      if (size >= 3.0) { float lw = max(1.0, floor(size / 5.0 + 0.5)); top = sq - cov(f, a + lw, b - lw); }',
      '      else if (uMs >= 2.0) { float h = 0.5 * size; top = (cov(f, a, a + h) + cov(f, a + h, b)) * 0.9; }',   // too small for a ring: two pixels on a diagonal
      '      else top = sq * 0.55;',
      '    } else {',                                                                                  // dissolved: a small dot
      '      tone = cC; float t = max(1.0, floor(uMs / 3.0 + 0.5)); float o = floor((uMs - t) / 2.0);',
      '      top = cov(f, a + o * uDpr, a + (o + t) * uDpr);',
      '    }',
      '    float at = top * A * vQ;',
      '    gl_FragColor = vec4(tone * at + cMuted * under * (1.0 - at), at + under * (1.0 - at));',
      '  }',
      '  if (gl_FragColor.a <= 0.0) discard;',
      '}'].join('\n');
    let cv, gl, prog, maxPoint = 1, sig = '', live = [];
    const loc = {}, hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
    try {
      cv = document.createElement('canvas');
      // clear where there is no mark. A browser that would draw WebGL in software says no here, and the 2D engine draws the field
      const attrs = { alpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false, premultipliedAlpha: true, failIfMajorPerformanceCaveat: want !== 'gpu' };
      gl = cv.getContext('webgl', attrs) || cv.getContext('experimental-webgl', attrs);
      if (!gl) return null;
      if (want !== 'gpu') {                                    // WebGL drawn by the processor is slower here than the 2D canvas: leave the field to the 2D engine
        const info = gl.getExtension('WEBGL_debug_renderer_info'), name = String(info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
        if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return null;
      }
      const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT); if (!hp || !hp.precision) return null;      // the pixel arithmetic needs it
      const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader'); return s; };
      prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      ['aFrom', 'aTo', 'aKind', 'aBlock'].forEach((n, i) => gl.bindAttribLocation(prog, i, n));
      gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link');
      for (const n of ['uDev', 'uBox', 'uDpr', 'uU', 'uMs', 'uSkip', 'uSnap', 'uS', 'uSu', 'uSweep', 'uAlpha', 'uHole', 'uHoleK', 'cMuted', 'cA', 'cB', 'cX', 'cP', 'cU', 'cD', 'cC']) loc[n] = gl.getUniformLocation(prog, n);
      maxPoint = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
    } catch (e) { return null; }
    const api = { lost: false, canvas: cv };
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); api.lost = true; K.touch(); });      // the 2D engine takes over
    // A layout's marks as one buffer: both places, the status and the block of each, in the order the 2D engine draws them.
    api.buffer = function (L) {
      if (L.gpu || api.lost) return L.gpu;
      const data = new Float32Array(L.marks * 6); let o = 0;
      for (const key of DRAW) { const A = L.ptsA[key], B = L.ptsB[key], J = L.blk[key], kind = KIND[key]; for (let i = 0, m = 0; i < A.length; i += 2, m++) { data[o++] = A[i]; data[o++] = A[i + 1]; data[o++] = B[i]; data[o++] = B[i + 1]; data[o++] = kind; data[o++] = J[m]; } }
      const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); live.push(buf);
      return (L.gpu = { buf, n: o / 6 });
    };
    api.release = function () { if (!api.lost) for (const b of live) gl.deleteBuffer(b); live = []; sig = ''; };
    // One frame of the field. calls: [{ L, alpha, skip }]. hole: the ground under an opened industry, { x0, y0, x1, y1, a }.
    // Returns false where this engine cannot draw it.
    api.frame = function (st, calls, s, u, su, hole) {
      if (api.lost) return false;
      const W = st.canvas.width, H = st.canvas.height, dpr = st.dpr;
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; sig = ''; }
      if (gl.drawingBufferWidth !== W || gl.drawingBufferHeight !== H) return false;
      const ms = L => Math.max(1, lerp(L.p, L.q, u) - 1);
      for (const c of calls) if (Math.ceil(ms(c.L) * dpr) + 2 > maxPoint) return false;
      const now = [W, H, dpr, s, u, su, box.x, box.w, hole ? [hole.x0, hole.y0, hole.x1, hole.y1, hole.a].join(',') : ''].concat(calls.map(c => c.L.id + ':' + c.alpha + ':' + c.skip)).join('|');
      if (now !== sig) {                                       // the canvas keeps its picture until it is drawn to, so an unchanged field is not drawn again
        gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.uniform2f(loc.uDev, W, H); gl.uniform2f(loc.uBox, box.x, box.w); gl.uniform1f(loc.uDpr, dpr); gl.uniform1f(loc.uU, u); gl.uniform1f(loc.uS, s); gl.uniform1f(loc.uSu, su);
        gl.uniform1f(loc.uSnap, u === 0 || u === 1 ? 1 : 0); gl.uniform1f(loc.uSweep, su < 1 ? 1 : 0);
        if (hole) { gl.uniform4f(loc.uHole, hole.x0, hole.y0, hole.x1, hole.y1); gl.uniform1f(loc.uHoleK, 1 - hole.a); } else { gl.uniform4f(loc.uHole, 0, 0, 0, 0); gl.uniform1f(loc.uHoleK, 1); }
        for (const [n, c] of [['cMuted', T.muted], ['cA', TONE.a], ['cB', TONE.b], ['cX', TONE.x], ['cP', TONE.p], ['cU', T.below], ['cD', T.ink], ['cC', T.dim]]) gl.uniform3fv(loc[n], hex(c));
        for (const c of calls) {
          if (c.alpha <= 0.003) continue;
          const g = api.buffer(c.L); gl.bindBuffer(gl.ARRAY_BUFFER, g.buf);
          for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
          gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 8); gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 24, 16); gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 24, 20);
          gl.uniform1f(loc.uAlpha, c.alpha); gl.uniform1f(loc.uMs, ms(c.L)); gl.uniform1f(loc.uSkip, c.skip);
          gl.drawArrays(gl.POINTS, 0, g.n);
        }
        sig = now;
      }
      return true;
    };
    return api;
  })();
  const engine = () => (FIELD && !FIELD.lost ? 'gpu' : '2d');
  // With the GPU engine two canvases lie over the stage's own, which keeps the words: the field, and over it a clear one for the
  // marks of an opened industry. The pointer passes through both to the stage's canvas, which keeps the listeners and the label.
  let over = null;
  if (FIELD) {
    const top = document.createElement('canvas'); for (const c of [FIELD.canvas, top]) { c.className = 'layer'; c.setAttribute('aria-hidden', 'true'); }
    canvas.after(FIELD.canvas, top); over = { canvas: top, ctx: top.getContext('2d'), used: false };
  }

  const built = {}, tallies = {};
  const itemsOf = (w, unit) => built[w + ':' + unit] || (built[w + ':' + unit] = build(w, unit));
  function tally(w, unit) {                                    // the marks of a view by status: what the key prints. It needs no layout
    const k = w + ':' + unit; if (tallies[k]) return tallies[k];
    const count = {}; let marks = 0; for (const key of ORDER) count[key] = 0;
    for (const it of itemsOf(w, unit)) for (const key of ORDER) { const n = it.n[key] || 0; count[key] += n; marks += n; }
    return (tallies[k] = { count, marks });
  }
  const lay = (w, unit) => { const k = w + ':' + unit; if (!layouts[k]) { const t0 = performance.now(); layouts[k] = arrange(itemsOf(w, unit), box); layouts[k].ms = performance.now() - t0; } return layouts[k]; };
  const blockOf = code => lay(state.period, state.unit).blocks.find(b => b.it.c === code);
  // The other three layouts are made in idle time, one at a time, so that the first switch of unit or window does not stall.
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2000 }) : f => setTimeout(f, 80);
  function warm() {
    const run = ++warmer, todo = [[state.period, state.unit], ['w2021', 'sales'], ['w2021', 'firms'], ['w2015', 'sales'], ['w2015', 'firms']];
    const next = () => { if (run !== warmer) return; const k = todo.shift(); if (!k) return; const L = lay(k[0], k[1]); if (FIELD) FIELD.buffer(L); if (todo.length) idle(next); };
    idle(next);
  }
  let yearBuffer;
  function resize(st) {
    yearBuffer = undefined;
    // Measure the available viewport independently of the extra height used for scrolling.
    const stacked = st.W < 660 || window.innerWidth <= 760;
    const height = stacked ? st.H : $('stage').clientHeight;
    const nb = { x: stacked ? 14 : 20, y: 34, w: Math.max(160, st.W - (stacked ? 28 : 40)), h: Math.max(160, height - 62), stacked, view: window.innerHeight };
    if (state.focus && st.W !== size[0]) {
      state.anchor = 0;
      $('back').style.top = '';
    }
    size = [st.W, st.H];
    if (stacked && box.stacked && nb.w === box.w) { box = nb; return; }       // a narrow window: the layout follows the width alone
    box = nb; layouts = {}; if (FIELD) FIELD.release(); warm();
  }
  // Where an opened industry stands: its marks in one grid, and the same industry in the other window in a second grid beside it.
  // Both grids have the same cell and the same number of columns, so the taller grid is the larger one.
  // Measure once for each open block, repeating only after a resize or font change.
  let detail = null;
  document.fonts.ready.then(() => { detail = null; K.touch(); });
  function industryTitle(ctx, code, width, narrow) {
    const name = K.title(code), sizes = narrow ? [22, 19, 16.5, 14.5, 13] : [width > 910 ? 38 : 32, 28, 24, 21, 18, 16, 14];
    const original = sizes[0], originalWidth = K.width(ctx, name, original, 700, true);
    let size = original, lines = [name];
    if (originalWidth > width) {
      // Keep a near-fit name on one line, with a reduction of at most 12% from the original desktop or phone size.
      const nearFit = Math.floor(4 * original * width / originalWidth) / 4;
      if (nearFit >= 0.88 * original && K.width(ctx, name, nearFit, 700, true) <= width) {
        size = nearFit;
      } else {
        for (size of sizes) {
          lines = wrap(ctx, name, width, size, 700, true);
          // At the smallest size, use however many lines the full name needs.
          if (lines.length <= (narrow ? 3 : 2)) break;
        }
        // Move a word to the next line when it shortens the longer line and keeps both inside the panel.
        for (let i = 1; i < lines.length; i++) {
          const words = lines[i - 1].split(' ');
          while (words.length > 1) {
            const next = words[words.length - 1] + ' ' + lines[i];
            if (K.width(ctx, next, size, 700, true) >= K.width(ctx, lines[i - 1], size, 700, true)) break;
            words.pop();
            lines[i - 1] = words.join(' ');
            lines[i] = next;
          }
        }
      }
    }
    return { lines, size, lh: Math.round(size * 1.18) };
  }
  function gather(b) {
    if (!detail || detail.block !== b || detail.size !== size || detail.anchor !== state.anchor)
      detail = { block: b, size, anchor: state.anchor, layout: layoutDetail(b) };
    return detail.layout;
  }
  function layoutDetail(b) {
    const W = size[0], H = size[1], narrow = lay(state.period, state.unit).stacked, firms = state.unit === 'firms', other = state.period === 'w2021' ? 'w2015' : 'w2021', q = parts(other, b.it.c);
    const val = (o, k) => (firms ? o.firms[k] : o.sales[k]) || 0;
    const rowsOf = (o, src, yy) => SHOWN.filter(k => val(src, k) > 0).map(k => [k, val(src, k), rowName(o, k, yy[1])]);
    const now = rowsOf(b.it.o, b.it, YEARS[state.period]), then = q ? rowsOf(q, q, YEARS[other]) : [];
    let cells = q ? ORDER.map(k => [k, firms ? (q.firms[k] || 0) : Math.round(q.sales[k] || 0)]).filter(v => v[1] > 0) : [];
    if (q && !cells.length && then.length) cells = [[then.reduce((a, v) => (v[1] > a[1] ? v : a))[0], 1]];
    const n = b.it.tot, nT = cells.reduce((s, v) => s + v[1], 0), nmax = Math.max(n, nT, 1);
    // Size the panel to the field, independently of how few marks an industry has.
    // Leave the surrounding field visible and use identical columns for both periods.
    const pad = narrow ? 14 : clamp(Math.round(W * 0.022), 18, 36);
    const gap = narrow ? 0 : clamp(Math.round(W * 0.045), 32, 76);
    const span = narrow ? W - (W >= 480 ? 48 : 16) : Math.min(W - 88, clamp(Math.round(W * 0.80), 800, nmax >= 180 ? 1400 : 1160));
    const colW = Math.floor((span - 2 * pad - gap) / (narrow ? 1 : 2));
    const x1 = Math.round((W - span) / 2) + pad, x2 = narrow ? x1 : x1 + colW + gap;
    const maxw = x2 - x1 + colW, none = b.it.c === NOCLASS, title = industryTitle(st.ctx, b.it.c, maxw, narrow);
    const meta = narrow || H < 720 ? 13 : colW >= 425 ? 16 : 14, line = Math.round(1.35 * meta);
    const kick = none ? [] : wrap(st.ctx, under(b.it.c), maxw, meta, 500);
    const says = none ? wrap(st.ctx, narrow ? NOCLASS_BRIEF : NOCLASS_SAYS, maxw, meta, 500) : [];
    const caption = (yy, tot) => wrap(st.ctx, tot == null ? 'not in the saved accounts for this window' : firms
      ? (tot < FLOOR ? 'One or two firms' : K.n0.format(tot) + ' firms') + ' with foreign or joint ownership in ' + yy[0]
      : K.rub(tot) + ' rubles of ' + yy[0] + ' sales', colW, meta, 500);
    const first = caption(YEARS[state.period], firms ? b.it.nf : b.it.ns);
    const second = caption(YEARS[other], q ? (firms ? q.nf : q.ns) : null);
    const labelH = (1 + Math.max(first.length, second.length)) * line + 14;
    const headH = (kick.length + says.length) * line + title.lines.length * title.lh + labelH + 24;
    // Fit the full status text first. The grids share the remaining space and scale.
    const rowH = (r, sz) => r[3].length * Math.round(sz * 1.28) + Math.round(sz * 1.3) + Math.round(sz * 0.8);
    const hOf = (list, sz) => list.reduce((sum, r) => sum + rowH(r, sz), 0);
    const maxSize = narrow ? 14 : colW >= 555 ? 19 : colW >= 425 ? 18 : colW >= 355 ? 16 : 15;
    let rs, hNow, hThen, room;
    for (rs = maxSize; rs >= 11; rs--) {
      const width = colW - Math.round(rs * 0.82) - 9;
      for (const r of now.concat(then)) r[3] = wrap(st.ctx, r[2], width, rs, 500);
      hNow = hOf(now, rs); hThen = hOf(then, rs);
      room = H - 128 - headH - Math.max(hNow, hThen);
      if (narrow || room >= Math.min(165, 44 + Math.sqrt(nmax) * 2) || rs === 11) break;
    }
    const gridH = narrow ? clamp(box.view * 0.21, 100, 230) : clamp(room, 40, Math.min(0.38 * H, 490));
    let m = clamp(Math.floor(Math.sqrt(colW * gridH / nmax)), 2, narrow ? 30 : 40);
    while (m > 2 && Math.ceil(nmax / Math.floor(colW / m)) * m > gridH) m--;
    const minCols = Math.ceil(nmax / Math.floor(gridH / m));
    const cols = Math.min(Math.floor(colW / m), Math.max(minCols, Math.ceil(Math.sqrt(nmax * colW / gridH))));
    const rows = Math.ceil(n / cols), rowsT = Math.ceil(nT / cols);
    const grid = Math.max(rows, rowsT) * m;
    const tall = headH + grid + 16 + Math.max(hNow, hThen);
    const y0 = narrow ? (state.anchor || 0) + 66 : Math.max(60, Math.round((H - tall) / 2));
    const y1 = y0 + headH, y2 = narrow ? y1 + rows * m + 16 + hNow + labelH + 18 : y1;
    const list1 = y1 + (narrow ? rows * m : grid) + 16, list2 = y2 + (narrow ? rowsT * m : grid) + 16;
    return { m, cols, now, then, cells, q, other, narrow, rs, title, kick, says, meta, line, first, second, labelH,
      x1, x2, y0, y1, y2, list1, list2, x0: x1 - pad, right: x2 + colW + pad,
      bottom: Math.max(list1 + hNow, q ? list2 + hThen : y2) + 12 };
  }

  // ---- drawing: the 2D engine's marks, and what both engines share
  function hollow(ctx, st, x, y, ms, alpha) {                  // registered, no statement: a ring wherever the screen has the pixels for one
    const dev = ms * st.dpr;
    if (dev >= 3) {
      const lw = Math.max(1, Math.round(dev / 5)) / st.dpr; ctx.globalAlpha = alpha;
      if (st.dpr % 1 === 0 && x % 1 === 0 && y % 1 === 0 && ms % 1 === 0) { ctx.fillStyle = T.ink; ctx.fillRect(x, y, ms, lw); ctx.fillRect(x, y + ms - lw, ms, lw); ctx.fillRect(x, y + lw, lw, ms - 2 * lw); ctx.fillRect(x + ms - lw, y + lw, lw, ms - 2 * lw); }      // on whole device pixels: four sides, exact. A stroke of a third of a pixel can close a one-pixel hole
      else { ctx.strokeStyle = T.ink; ctx.lineWidth = lw; ctx.strokeRect(x + lw / 2, y + lw / 2, ms - lw, ms - lw); }
    }
    else if (ms >= 2) { const h = ms / 2; ctx.globalAlpha = alpha * 0.9; ctx.fillStyle = T.ink; ctx.fillRect(x, y, h, h); ctx.fillRect(x + h, y + h, h, h); }      // too small for a ring: two pixels on a diagonal, never the flat grey of "other"
    else { ctx.globalAlpha = alpha * 0.55; ctx.fillStyle = T.ink; ctx.fillRect(x, y, ms, ms); }
  }
  function mark(ctx, st, key, x, y, ms, s, alpha) {            // one mark of a status, at any size
    if (key === 'd' && s > 0.5) return hollow(ctx, st, x, y, ms, alpha);
    if (key === 'c' && s > 0.5) { const t = Math.max(1, Math.round(ms / 3)), o = Math.floor((ms - t) / 2); ctx.globalAlpha = alpha; ctx.fillStyle = T.dim; ctx.fillRect(x + o, y + o, t, t); return; }
    ctx.globalAlpha = alpha; ctx.fillStyle = key === 'u' ? T.below : K.mix(T.muted, TONE[key] || T.muted, s); ctx.fillRect(x, y, ms, ms);
  }
  // During a Year change, opaque squares stay on the same pixels. Paint them together before the
  // translucent marks. putImageData ignores the canvas clip and transform, so leave any clipped
  // squares, scaling and overlapping moves to the usual drawing.
  const pixel = (r, g, b) => new Uint32Array(Uint8Array.of(r, g, b, 255).buffer)[0];
  function yearSquares(st, points, ms, s) {
    const { ctx, canvas } = st, W = canvas.width, H = canvas.height;
    if (st.dpr !== 1 || W * H > 2500000) return false;
    if (yearBuffer === undefined) {                          // at most one 10 MB image until the stage changes size
      try {
        const image = ctx.createImageData(W, H);
        yearBuffer = { image, pixels: new Uint32Array(image.data.buffer) };
      } catch { yearBuffer = null; }
    }
    if (!yearBuffer) return false;
    const { image, pixels } = yearBuffer;
    pixels.fill(pixel(...T.stage.slice(1).match(/../g).map(n => parseInt(n, 16))));
    for (const key of ['a', 'b', 'x', 'p']) {
      const fill = pixel(...K.mix(T.muted, TONE[key], s).match(/\d+/g).map(Number)), xy = points[key];
      for (let j = 0; j < xy.length; j += 2) {
        const x = Math.round(xy[j]), y = Math.round(xy[j + 1]);
        // The canvas rounds up, but its CSS clip can end on a fraction of the last pixel.
        if (x < 0 || y < 0 || x + ms > st.W || y + ms > st.H) return false;
        for (let row = y; row < y + ms; row++) {
          const start = row * W + x;
          for (let i = start; i < start + ms; i++) pixels[i] = fill;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
    return true;
  }
  function marks(ctx, st, L, alpha, s, u, su, skip) {          // the field on a 2D canvas: the rule the GPU engine follows
    if (alpha <= 0.003) return;
    const ms = Math.max(1, lerp(L.p, L.q, u) - 1), snap = u === 0 || u === 1 ? Math.round : (v => v), sweeping = su < 1;
    const each = (key, f) => { const A = L.ptsA[key], B = L.ptsB[key], s0 = skip ? 2 * skip.idx[key][0] : -1, s1 = skip ? s0 + 2 * skip.idx[key][1] : -1; for (let i = 0; i < A.length; i += 2) { if (i >= s0 && i < s1) continue; const wx = A[i] + (B[i] - A[i]) * u, wy = A[i + 1] + (B[i + 1] - A[i + 1]) * u; f(snap(wx), snap(wy), wx); } };
    const sOf = wx => (sweeping ? clamp((su * 1.3 - (wx - box.x) / box.w) / 0.16, 0, 1) * s : s);
    const painted = ctx === st.ctx && alpha === 1 && !skip && !sweeping && (u === 0 || u === 1) &&
      s > 0 && s < 1 && step.moving && !ANIMS.some(a => a !== step && a.moving) &&
      yearSquares(st, u ? L.ptsB : L.ptsA, ms, s);
    for (const key of painted ? ['u'] : ['a', 'b', 'x', 'p', 'u']) {
      if (key === 'u') { ctx.globalAlpha = alpha * 0.8; ctx.fillStyle = T.below; each(key, (x, y) => ctx.fillRect(x, y, ms, ms)); continue; }
      const end = TONE[key]; if (!sweeping) { ctx.globalAlpha = alpha; ctx.fillStyle = K.mix(T.muted, end, s); each(key, (x, y) => ctx.fillRect(x, y, ms, ms)); continue; }
      ctx.globalAlpha = alpha; each(key, (x, y, wx) => { const q = sOf(wx); ctx.fillStyle = q <= 0 ? T.muted : q >= 1 ? end : K.mix(T.muted, end, q); ctx.fillRect(x, y, ms, ms); });
    }
    const t = Math.max(1, Math.round(ms / 3)), o = Math.floor((ms - t) / 2);
    each('d', (x, y, wx) => {                                  // hollow: registered, no statement
      const q = sOf(wx);
      if (q < 1) { ctx.globalAlpha = alpha * (1 - q); ctx.fillStyle = T.muted; ctx.fillRect(x, y, ms, ms); }
      if (q > 0) hollow(ctx, st, x, y, ms, alpha * q);
    });
    each('c', (x, y, wx) => {                                  // a small dot: dissolved
      const q = sOf(wx);
      if (q < 1) { ctx.globalAlpha = alpha * (1 - q); ctx.fillStyle = T.muted; ctx.fillRect(x, y, ms, ms); }
      if (q > 0) { ctx.globalAlpha = alpha * q; ctx.fillStyle = T.dim; ctx.fillRect(x + o, y + o, t, t); }
    });
    ctx.globalAlpha = 1;
  }
  // The 2D engine keeps a still field as a picture, two at most. A change of unit or window then fades between two pictures, and
  // the field under an opened industry is one picture drawn fainter, in place of every mark for every frame.
  const pictures = [];
  function picture(st, L, s, u, skip) {
    const W = st.canvas.width, H = st.canvas.height, key = [L.id, s, u, skip ? skip.j : -1, W, H, st.dpr].join('|');
    let it = pictures.find(q => q.key === key);
    if (!it) {
      it = pictures.length >= 2 ? pictures.shift() : { canvas: document.createElement('canvas') };
      if (it.canvas.width !== W || it.canvas.height !== H) { it.canvas.width = W; it.canvas.height = H; }
      const c = it.canvas.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      marks(c, st, L, 1, s, u, 1, skip); it.key = key;
    } else pictures.splice(pictures.indexOf(it), 1);
    pictures.push(it); return it.canvas;
  }
  function field2d(ctx, st, c, s, u, su) {                     // one layout's field on the stage's canvas: a picture where it is still, mark by mark where it moves
    if (c.alpha <= 0.003) return;
    const moving = !(u === 0 || u === 1) || !(s === 0 || s === 1) || su < 1;
    if (moving || (c.alpha === 1 && !pictures.some(q => q.key.indexOf(c.L.id + '|') === 0))) return marks(ctx, st, c.L, c.alpha, s, u, su, c.b);      // a still field that nothing is fading needs no picture yet
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = c.alpha; ctx.drawImage(picture(st, c.L, s, u, c.b), 0, 0); ctx.restore();
  }
  // The words above the field: its title, then a name and a share over each column. Sizes follow the room a column has: one size
  // for every name, the largest of five at which each name fits its column in full or in its short form, and a share as large as
  // its own column allows. (The author's note of 2 December 2026: at 10.5 and 12 px they read as undersized.)
  let headInfo = null;                                       // the sizes the row of heads took, for the checks
  function heads(ctx, st, L, w, unit, alpha, u) {
    if (alpha <= 0.01) return;
    const y1 = YEARS[w][1], what = unit === 'firms' ? 'firms' : 'sales', big = !L.stacked && st.W >= 900, ts = big ? 16 : 11.5;
    const title = (str, a) => wrap(ctx, str, box.w, ts, 700, true).slice(0, 2).forEach((s, i) => K.text(ctx, s, box.x, box.y + (big ? 15 : 12) + Math.round(ts * 1.25) * i, { size: ts, weight: 700, caps: true, color: T.ink, alpha: a }));
    const NAMES = big ? [15, 14, 13, 12, 11, 10.5] : [12, 11, 10.5], SHARES = big ? [21, 19, 17, 15, 13.5, 12] : [13.5, 12];
    if (u < 0.5) {
      const a = alpha * (1 - 2 * u), last = L.bins[L.bins.length - 1];
      title(unit === 'firms' ? 'Industries, by the share of their firms with no ' + y1 + ' statement' : 'Industries, by the share of their sales at firms with no ' + y1 + ' statement', a);
      const exact = (D.mine[w].accounts || {})[unit === 'firms' ? 'firms_by_bin' : 'sales_by_bin'];      // exact shares from the data pass: a cell is a rounded billion
      const pcOf = b => { if (!b.mass) return 'none'; const v = exact && b.b < NB ? exact[b.b] : b.share; return v > 0 && v < 0.05 ? '<0.1%' : K.n1.format(v) + '%'; };      // a group that holds something is never printed as 0.0%
      if (L.stacked) {                                         // one line above each group
        for (const b of L.bins) {
          const name = b.b === NB ? 'opening sales outside the five statuses' : BINS[b.b]; K.text(ctx, name, b.x, b.y + 14, { size: 12, caps: true, color: b.b === NB ? T.dim : T.muted, alpha: a });
          if (b.b < NB) { const x = b.x + K.width(ctx, name, 12, 500, true) + 10, pc = pcOf(b); K.text(ctx, pc, x, b.y + 14, { size: 13.5, weight: 700, color: b.mass ? T.context : T.dim, alpha: a }); if (b.mass) K.text(ctx, 'of the ' + what, x + K.width(ctx, pc, 13.5, 700) + 8, b.y + 14, { size: 11.5, color: T.dim, alpha: a }); }
        }
        return;
      }
      // One row of heads: every name at one size and every share at one size, the largest of each at which no two heads meet
      // and none passes the stage's edge. A head starts on its column's left edge. Over a column narrower than its head it may
      // start up to BACK pixels to the left, so that one thin group does not set the size of the whole row. The unit is said
      // once, after the first share. "Not placed" has no share, so where it does not fit on one line it takes the two lines
      // the heads already have. Nothing here adds a line (the author's order of priority, marks file, part 10).
      const BACK = 24, GAP = 14, pcs = L.bins.map(pcOf), edge = st.W - 10;
      const plan = (ns, ps) => {
        const pw = Math.min(ns, 13), one = K.width(ctx, 'other sales', pw, 500, true), two = Math.max(K.width(ctx, 'other', pw, 500, true), K.width(ctx, 'sales', pw, 500, true));
        const isLast = last && last.b === NB, split = isLast && last.x + one > edge, lastX = isLast ? Math.min(last.x, edge - (split ? two : one)) : null, out = [];
        let right = -1e9;
        for (let j = 0; j < L.bins.length; j++) {
          const b = L.bins[j];
          if (b.b === NB) { if (lastX < right + GAP) return null; out.push({ b, x: lastX, lines: split ? ['other', 'sales'] : ['other sales'], size: pw }); continue; }
          const next = L.bins[j + 1], end = (next ? (next.b === NB ? lastX : next.x) : edge + GAP) - GAP, wp = K.width(ctx, pcs[j], ps, 700);
          let got = null;
          for (const name of [HEADS[b.b], HEADS_S[b.b]]) {
            const need = Math.max(K.width(ctx, name, ns, 500, true), wp), x = Math.min(b.x, end - need);
            if (x >= Math.max(b.x - BACK, box.x) && x >= right + GAP) { got = { b, x, name, pc: pcs[j], end: x + need }; break; }      // the first head stays on the title's left edge
          }
          if (!got) return null;
          out.push(got); right = got.end;
        }
        return out;
      };
      const small = SHARES[SHARES.length - 1], ns = NAMES.find(sz => plan(sz, small)) || NAMES[NAMES.length - 1], ps = SHARES.find(sz => plan(ns, sz)) || small;
      const row = plan(ns, ps) || plan(NAMES[NAMES.length - 1], small) || [];
      headInfo = { names: ns, shares: ps, row: row.map(h => [h.name || h.lines.join(' / '), Math.round(h.x), Math.round(h.b.x), Math.round(h.b.w)]), width: st.W };
      const y1n = box.y + (big ? 45 : 40), y2n = box.y + (big ? 72 : 60);
      row.forEach((h, j) => {
        if (h.b.b === NB) { h.lines.forEach((str, i) => K.text(ctx, str, h.x, y1n + Math.round(h.size * 1.4) * i, { size: h.size, caps: true, color: T.dim, alpha: a })); return; }
        K.text(ctx, h.name, h.x, y1n, { size: ns, caps: true, color: T.muted, alpha: a });
        K.text(ctx, h.pc, h.x, y2n, { size: ps, weight: 700, color: h.b.mass ? T.context : T.dim, alpha: a });
        if (j === 0 && h.b.mass) {
          const tail = 'of the ' + what, tsz = big ? 13 : 11.5, tx = h.x + K.width(ctx, h.pc, ps, 700) + 9, stop = row[1] ? row[1].x - GAP : edge;
          if (tx + K.width(ctx, tail, tsz, 500) <= stop) K.text(ctx, tail, tx, y2n, { size: tsz, color: T.dim, alpha: a });
        }
      });
    } else {
      // The statuses: a name and its share on one line over each column, on two rows where neighbours would meet. The sizes are
      // the largest pair at which every name finds a place on one of the two rows and inside the stage.
      const a = alpha * (2 * u - 1), word = SHORT(y1), SIZES = L.stacked ? [[12, 13.5]] : big ? [[13, 14.5], [12, 13.5], [11, 12], [10.5, 11.5]] : [[11, 12], [10.5, 11.5]];
      title((unit === 'firms' ? 'Firms by their status in ' : 'Opening sales by firms’ status in ') + y1, a);
      const planS = (ns, ps, force) => {
        const rights = [-1e9, -1e9], out = [];
        for (const h of L.heads) {
          const sh = 100 * h.n / L.marks, pc = sh < 0.05 ? '' : K.n1.format(sh) + '%', wn = K.width(ctx, word[h.k], ns, 500, true);      // a column too thin for a share to mean anything gets its name alone. The key gives its share
          const wp = pc ? 8 + K.width(ctx, pc, ps, 700) : 0, x = L.stacked ? h.x : Math.min(h.x, st.W - 10 - wn - wp);      // the last name stays inside the stage
          const row = L.stacked || x >= rights[0] + 12 ? 0 : x >= rights[1] + 12 || force ? 1 : -1;      // each row keeps its own right edge, so a name never lands on one two columns back
          if (row < 0) return null;
          out.push({ h, x, row, pc, wn }); rights[row] = x + wn + wp;
        }
        return out;
      };
      let k = SIZES.findIndex(z => planS(z[0], z[1])); if (k < 0) k = SIZES.length - 1;
      const ns = SIZES[k][0], ps = SIZES[k][1], rowS = planS(ns, ps, true);
      headInfo = { names: ns, shares: ps, row: rowS.map(q => [word[q.h.k], Math.round(q.x), q.row]), width: st.W };
      for (const q of rowS) {
        const y = L.stacked ? q.h.y + 14 : box.y + (big ? 45 : 34) + (big ? 23 : 16) * q.row;
        K.text(ctx, word[q.h.k], q.x, y, { size: ns, caps: true, color: T.muted, alpha: a }); if (q.pc) K.text(ctx, q.pc, q.x + q.wn + 8, y, { size: ps, weight: 700, color: T.context, alpha: a });
      }
    }
  }
  function list(ctx, rows, tot, x, y, a, firms, o, rs) {       // what an industry's marks are, for each status: its mark, its name, then its amount and its share. y is the top of the first row
    const mk = Math.round(rs * 0.82), lh = Math.round(rs * 1.28), tx = x + mk + 9;
    for (const [k, n, , lines] of rows) {
      const num = firms ? firmsOf(o, k, n) : K.rub(n) + ' rubles', sh = tot ? 100 * n / tot : 0, pc = sh > 0 && sh < 0.5 ? 'under 1%' : K.n0.format(sh) + '%', my = y + Math.round(rs * 0.14);
      ctx.globalAlpha = a;
      if (k === 'd') { ctx.strokeStyle = T.ink; ctx.lineWidth = 2; ctx.strokeRect(x + 1, my + 1, mk - 2, mk - 2); } else if (k === 'c') { const t = Math.max(4, Math.round(mk / 3)); ctx.fillStyle = T.dim; ctx.fillRect(x + (mk - t) / 2, my + (mk - t) / 2, t, t); } else { ctx.fillStyle = TONE[k]; ctx.fillRect(x, my, mk, mk); }
      ctx.globalAlpha = 1;
      lines.forEach((t, i) => K.text(ctx, t, tx, y + rs * 0.88 + i * lh, { size: rs, color: T.muted, alpha: a }));
      const fy = y + lines.length * lh + rs * 0.95;
      K.text(ctx, num, tx, fy, { size: rs, weight: 700, color: T.ink, alpha: a });
      K.text(ctx, pc, tx + K.width(ctx, num, rs, 700) + 9, fy, { size: rs, weight: 700, color: T.context, alpha: a });
      y += lines.length * lh + Math.round(rs * 1.3) + Math.round(rs * 0.8);
    }
  }
  // The flat ground under an opened industry. The 2D engine paints it over the field. The GPU engine dims the field inside it.
  function ground(g, o) {
    return { x0: g.x0, y0: g.y0 - (g.narrow ? 12 : 22), x1: g.right, y1: g.bottom, a: 0.9 * Math.min(1, 2 * o) };
  }
  function detailMarks(ctx, st, L, s, o, g, b) {               // an opened industry's marks on their way into its grid, and the other window's grid
    const e = Motion.ease.inOutCubic(o), ms1 = g.m - Math.max(1, Math.round(g.m / 6)), ms = lerp(L.p - 1, ms1, e), a = Math.max(0, 2 * o - 1);
    let i = 0;
    for (const key of ORDER) {
      const P = L.ptsA[key], [start, n] = b.idx[key];
      for (let m = 0; m < n; m++, i++) mark(ctx, st, key, lerp(P[2 * (start + m)], g.x1 + (i % g.cols) * g.m, e), lerp(P[2 * (start + m) + 1], g.y1 + Math.floor(i / g.cols) * g.m, e), ms, s, 1);
    }
    if (g.q && a > 0.01) { let j = 0; for (const [key, n] of g.cells) for (let m = 0; m < n; m++, j++) mark(ctx, st, key, g.x2 + (j % g.cols) * g.m, g.y2 + Math.floor(j / g.cols) * g.m, ms1, s, a); }
    ctx.globalAlpha = 1;
  }
  function detailWords(ctx, st, o, g, b) {                     // the industry's class and name, each window's heading and count, and what the marks are
    const a = Math.max(0, 2 * o - 1); if (a <= 0.01) return;
    const firms = state.unit === 'firms', { meta, line, title } = g;
    let y = g.y0;
    const textLines = lines => {
      for (const t of lines) { K.text(ctx, t, g.x1, y + meta, { size: meta, color: T.muted, alpha: a }); y += line; }
    };
    textLines(g.kick);
    for (const t of title.lines) {
      K.text(ctx, t, g.x1, y + 4 + title.size * 0.86, { size: title.size, weight: 700, caps: true, color: T.cursor, alpha: a });
      y += title.lh;
    }
    y += 8;
    textLines(g.says);
    const head = (x, top, yy, lines, cur) => {
      const base = top - g.labelH + meta;
      K.text(ctx, yy[0] + ' to ' + yy[1], x, base, { size: meta + 2, weight: 700, caps: true, color: cur ? T.ink : T.muted, alpha: a });
      lines.forEach((t, i) => K.text(ctx, t, x, base + 4 + (i + 1) * line, { size: meta, color: T.muted, alpha: a }));
    };
    head(g.x1, g.y1, YEARS[state.period], g.first, true);
    list(ctx, g.now, firms ? b.it.nf : b.it.ns, g.x1, g.list1, a, firms, b.it.o, g.rs);
    head(g.x2, g.y2, YEARS[g.other], g.second, false);
    if (g.q) list(ctx, g.then, firms ? g.q.nf : g.q.ns, g.x2, g.list2, a, firms, g.q, g.rs);
  }
  // What a move cost: the time from one frame to the next while something moves, and the time spent in this script for a frame.
  const P = { draws: 0, show: K.Q.has('perf'), run: null, last: null, t: 0 };
  const stat = run => { const g = run.gaps.slice().sort((x, y) => x - y), at = q => (g.length ? g[Math.min(g.length - 1, Math.floor(q * g.length))] : 0), r1 = v => Math.round(v * 10) / 10;
    return { engine: run.engine, frames: run.gaps.length + 1, frame_ms_median: r1(at(0.5)), frame_ms_p95: r1(at(0.95)), frame_ms_worst: r1(g.length ? g[g.length - 1] : 0), script_ms_mean: r1(run.cost / (run.gaps.length + 1)), frames_a_second: g.length ? Math.round(1000 / at(0.5)) : 0 }; };
  function draw(st) {
    const t0 = performance.now(), s = step.get(), us = sales.get(), e = era.get(), u = arr.get(), o = open.get(), su = sweep.get(), calls = [];
    const ctx = st.ctx;
    for (const [w, ew] of [['w2021', 1 - e], ['w2015', e]]) for (const [unit, uw] of [['firms', 1 - us], ['sales', us]]) {
      const a = ew * uw; if (a <= 0.003) continue;
      const L = lay(w, unit), mine = w === state.period && unit === state.unit, b = mine && state.focus ? blockOf(state.focus) : null;
      calls.push({ L, w, unit, a, b, alpha: a * (b ? 1 - 0.9 * o : 1), skip: b ? b.j : -1 });
    }
    const opened = o > 0.001 ? calls.find(c => c.b) : null, g = opened ? gather(opened.b) : null, hole = g ? ground(g, o) : null;
    const gpu = FIELD ? FIELD.frame(st, calls, s, u, su, hole) : false;      // the whole field in one pass, or not at all
    if (FIELD) FIELD.canvas.style.visibility = gpu ? 'visible' : 'hidden';      // where the GPU cannot draw a frame, the 2D engine draws it on the stage's canvas
    let top = ctx;                                             // where an opened industry's marks go: over the field
    if (over) {
      const oc = over.canvas; if (oc.width !== st.canvas.width || oc.height !== st.canvas.height) { oc.width = st.canvas.width; oc.height = st.canvas.height; over.used = false; }
      if (over.used) { over.ctx.setTransform(1, 0, 0, 1, 0, 0); over.ctx.clearRect(0, 0, oc.width, oc.height); over.used = false; }
      if (gpu && opened) { top = over.ctx; top.setTransform(st.dpr, 0, 0, st.dpr, 0, 0); over.used = true; }
    }
    for (const c of calls) {
      if (!gpu) field2d(ctx, st, c, s, u, su);
      heads(ctx, st, c.L, c.w, c.unit, c.a * (1 - Math.min(1, 2 * o)), u);
      if (c === opened) {
        if (!gpu) { ctx.globalAlpha = hole.a; ctx.fillStyle = T.stage; ctx.fillRect(hole.x0, hole.y0, hole.x1 - hole.x0, hole.y1 - hole.y0); ctx.globalAlpha = 1; }      // a flat ground, so the words do not stand on the dimmed field
        detailMarks(top, st, c.L, s, o, g, c.b); detailWords(ctx, st, o, g, c.b);
      }
    }
    const Lc = lay(state.period, state.unit);
    // An extra line in the heading or a block opened near the bottom can move the second grid below the field on a phone.
    if (Lc.stacked) {
      const need = Math.ceil(Math.max(Lc.height, hole ? hole.y1 : 0) + 34);
      if (host.style.height !== need + 'px') host.style.height = need + 'px';
    } else if (host.style.height) host.style.height = '';
    const drawn = Lc.marks;
    // the cost of this frame, and of the move it belongs to
    const t1 = performance.now(), moving = ANIMS.some(a => a.moving); P.draws++;
    if (moving || P.run) {
      if (!P.run) P.run = { engine: gpu ? 'gpu' : '2d', gaps: [], cost: 0 }; else P.run.gaps.push(t0 - P.t);
      P.run.cost += t1 - t0; if (!moving) { P.last = stat(P.run); P.run = null; }
    }
    P.t = t0;
    if (P.show) { const q = P.last, txt = (gpu ? 'gpu' : '2d canvas') + ' · ' + K.n0.format(drawn) + ' marks' + (q ? ' · last move ' + q.frame_ms_median + ' ms a frame (' + q.frames_a_second + ' a second), worst ' + q.frame_ms_worst + ' ms' : ' · move something');
      K.text(ctx, txt, st.W - box.x, st.H - 12, { size: 10.5, caps: true, color: T.context, align: 'right' }); }
  }
  const st = K.stage(canvas, draw, resize);

  // ---- the cards
  const pct = (v, d) => (d ? K.n1 : K.n0).format(v) + '%';
  function cmpRow(label, q, unit, y1) {
    if (!q) return '<div class="r"><div class="t"><span>' + label + '</span><span class="v">not in the accounts</span></div></div>';
    const v = unit === 'firms' ? q.firms : q.sales, tot = unit === 'firms' ? q.nf : q.ns, d = tot ? 100 * v.d / tot : 0;
    const bar = KINDS.map(k => (v[k] > 0 ? '<i class="' + k + '" style="flex:' + v[k] + ' 0 0"></i>' : '')).join('');
    // what the bar says of the no-statement firms: their share, or that they are not shown by themselves
    const says = v.d > 0 ? (d < 0.05 ? 'under 0.1%' : pct(d, d < 10)) + ' with no statement' : q.whole ? (q.few ? 'status not shown' : 'statuses shown together') : q.members.indexOf('d') >= 0 ? 'no-statement firms shown with another status' : 'none with no statement';
    return '<div class="r"><div class="t"><span>' + label + ' <b>' + (unit === 'firms' ? (tot < FLOOR ? 'one or two' : K.n0.format(tot)) : K.rub(tot)) + '</b></span><span class="v">' + says + '</span></div><div class="bar">' + bar + '</div></div>';
  }
  // The search box: the shared one, in the form of the Atlas's FIND. Its list is the industries of the window on screen, so the
  // field and its list are made again when the window changes (K.combo keeps the items it was given).
  $('back').setAttribute('aria-describedby', 'i-name');
  let finder = null;
  function buildFind() {
    const oldI = $('findinput'), oldL = $('findlist'), input = oldI.cloneNode(false), listEl = oldL.cloneNode(false);
    input.value = ''; oldI.replaceWith(input); oldL.replaceWith(listEl);
    const items = Object.keys(D.accounts[state.period]).filter(c => { const o = parts(state.period, c); return o && o.nf > 0; })
      .map(c => ({ id: c, name: K.title(c), meta: c === NOCLASS ? divisionOf('__') : c + ' · ' + divisionOf(c.slice(0, 2)) })).sort((a, b) => a.name.localeCompare(b.name));
    finder = K.combo({ input, list: listEl, items, empty: 'No industry by that name', onPick: c => {
      if (state.by !== 'share') setBy('share');
      focus(c, undefined, true);
    } });
    finder.window = state.period;
  }
  function sync() {
    const w = state.period, [y0, y1] = YEARS[w], word = WORD(y1), m = D.mine[w].accounts, printed = {}; D.status[w].rows.forEach(r => { printed[r.key] = r.share; });
    document.querySelectorAll('.y0').forEach(e => { e.textContent = y0; }); document.querySelectorAll('.y1').forEach(e => { e.textContent = y1; });
    $('s0').setAttribute('aria-pressed', state.step === 0); $('s1').setAttribute('aria-pressed', state.step === 1);
    $('uf').setAttribute('aria-pressed', state.unit === 'firms'); $('us').setAttribute('aria-pressed', state.unit === 'sales');
    $('w1').setAttribute('aria-pressed', w === 'w2021'); $('w0').setAttribute('aria-pressed', w === 'w2015');
    $('g0').setAttribute('aria-pressed', state.by === 'share'); $('g1').setAttribute('aria-pressed', state.by === 'status');
    $('unit-note').textContent = 'Click a block to open its industry.';
    const number = K.n0.format(tally(w, 'firms').marks);
    const fieldLabel = state.unit === 'firms'
      ? number + ' firms across five statuses · industry accounts · one mark each'
      : K.n1.format(D.national[w].fj_open) + ' trillion rubles of ' + y0 + ' sales · about one billion 2021 rubles per cell';
    if ($('field-label').textContent !== fieldLabel) $('field-label').textContent = fieldLabel;
    if (!finder || finder.window !== w) buildFind();
    const L = tally(w, state.unit), share = {}; for (const k of ORDER) if (L.count[k]) { const v = 100 * L.count[k] / L.marks; share[k] = v < 0.05 ? 'under 0.1%' : pct(v, 1); }
    const sw = { a: 'solid-rise', b: 'tone2', d: 'hollow', c: 'trace', x: 'deep', p: 'zero', u: 'below' };
    // the key lists the kinds that are on the field, the combined group last among the statuses
    $('keyrows').innerHTML = ['a', 'b', 'd', 'c', 'x', 'p'].filter(k => L.count[k] > 0).concat(state.unit === 'sales' ? ['u'] : []).map(k => '<i class="' + sw[k] + '"></i><span>' + word[k] + (share[k] ? ' <b>' + share[k] + '</b>' : '') + '</span>').join('');
    $('key-note').innerHTML = (state.unit === 'firms' ? 'Shares of the ' + K.n0.format(L.marks) + ' marks drawn.' : 'Shares of the cells drawn.')
      + ' A status that one or two firms hold in an industry is shown together with another status.';
    // why the hollow marks matter: the group's fall, and how much of it is firms with no closing statement
    const other = w === 'w2021' ? 'w2015' : 'w2021', om = D.mine[other].accounts, op = {}; D.status[other].rows.forEach(r => { op[r.key] = r.share; });
    const fall = -D.national[w].fj_change_pct, P21 = {}, P15 = {}; D.status.w2021.rows.forEach(r => { P21[r.key] = r.share; }); D.status.w2015.rows.forEach(r => { P15[r.key] = r.share; });
    const hollowIs = 'firms that are still registered and have no ' + y1 + ' statement';
    $('why').innerHTML = 'By ' + y1 + ' national recorded sales for the opening ownership group were ' + pct(Math.abs(fall), 1) + (fall >= 0 ? ' lower' : ' higher') + '. '
      + 'Hollow marks are ' + hollowIs + '. They add nothing to the ' + y1 + ' total' + (w === 'w2021' ? ', and account for about half of the decline' : '') + '. What they sold that year is unknown.';      // the author's wording of 3 December 2026 (marks file, part 16)
    $('n-firms').innerHTML = pct(m.no_statement_firm_share); $('l-firms').textContent = 'of firms across the five statuses';
    $('n-sales').innerHTML = pct(printed.nostatement, 1); $('l-sales').textContent = 'of national ' + y0 + ' sales for the opening ownership group';
    const fewer = D.mine.w2021.accounts.no_statement_firms < D.mine.w2015.accounts.no_statement_firms, ratio = P21.nostatement / P15.nostatement;
    $('then').innerHTML = 'In ' + YEARS[other][0] + ' to ' + YEARS[other][1] + ' it was ' + pct(om.no_statement_firm_share) + ' of the firms and ' + pct(op.nostatement, 1) + ' of the sales.'
      + (fewer && ratio > 1 ? ' Fewer firms lacked a statement in 2024 than in 2018, but their share of opening sales ' + (ratio > 2 ? 'more than doubled, ' : 'rose ') + 'from ' + pct(P15.nostatement, 1) + ' to ' + pct(P21.nostatement, 1) + '.' : '');
    $('industry').hidden = !state.focus; $('back').hidden = !state.focus; $('count').hidden = !!state.focus;
    if (state.focus) {
      const c = state.focus; $('i-name').textContent = K.title(c); $('i-code').textContent = under(c);
      $('i-cmp').innerHTML = ['w2021', 'w2015'].map(ww => ['sales', 'firms'].map(un => cmpRow(YEARS[ww].join(' to ') + ', ' + un, parts(ww, c), un, YEARS[ww][1])).join('')).join('');
      const nat = ww => { const pp = {}; D.status[ww].rows.forEach(r => { pp[r.key] = r.share; }); return pct(D.mine[ww].accounts.no_statement_firm_share) + ' of the firms, with ' + pct(pp.nostatement, 1) + ' of the sales'; };
      $('i-nat').innerHTML = 'Each bar groups firms or their opening sales by the firms’ status three years later. In all industries together, still-registered firms with no closing statement were ' + nat('w2021') + ', in 2021 to 2024, and ' + nat('w2015') + ', in 2015 to 2018.';
    }
    canvas.classList.add('can');
  }
  function setStep(v) { if (state.step === v) return; state.step = v; sweep.jump(1); step.set(v, 0.9); sync(); }
  function setUnit(v) { if (state.unit === v) return; const f = state.focus; if (f) unfocus(0); state.unit = v; sales.set(v === 'sales' ? 1 : 0, 0.6); sync(); }
  function setPeriod(p) { if (state.period === p) return; if (state.focus) unfocus(0); state.period = p; era.set(p === 'w2015' ? 1 : 0, 0.5); sync(); }
  function setBy(v) { if (state.by === v) return; if (state.focus) unfocus(0); state.by = v; arr.set(v === 'status' ? 1 : 0, 1.4); sync(); }
  function focus(code, d, fromFind = false) {
    if (state.by !== 'share') return; const b = blockOf(code); if (!b) return;
    // On phones the page scrolls. Beside the controls the field scrolls within the stage.
    const stage = $('stage'), field = lay(state.period, state.unit);
    const top = Math.max(stage.scrollTop, -canvas.getBoundingClientRect().top);
    const limit = field.height + 34 - Math.min(320, stage.clientHeight);
    state.anchor = field.stacked ? clamp(top, 0, Math.max(0, limit)) : 0;
    $('back').style.top = (state.anchor + 12) + 'px';
    state.focus = code; open.jump(0); open.set(1, d == null ? 1.2 : d); tile.hide(); sync();
    // Find sits below the field on phones. A tap near the bottom can also place Back above the viewport.
    if (top > state.anchor || (fromFind && window.innerWidth <= 760)) requestAnimationFrame(() => {
      if (state.focus === code) $('back').scrollIntoView({ block: 'start' });
    });
  }
  function unfocus(d) {
    const returnToFind = $('back').matches(':focus-visible');
    state.focus = null; open.jump(0); if (finder) finder.clear(); sync();
    if ($('stage').scrollTop) $('stage').scrollTop = state.anchor;
    if (returnToFind) finder.restore();
    K.touch();
  }
  $('s0').addEventListener('click', () => setStep(0)); $('s1').addEventListener('click', () => setStep(1));
  $('uf').addEventListener('click', () => setUnit('firms')); $('us').addEventListener('click', () => setUnit('sales'));
  $('w1').addEventListener('click', () => setPeriod('w2021')); $('w0').addEventListener('click', () => setPeriod('w2015'));
  $('g0').addEventListener('click', () => setBy('share')); $('g1').addEventListener('click', () => setBy('status'));
  $('back').addEventListener('click', () => unfocus());
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && state.focus && document.activeElement !== $('findinput')) unfocus();
    if (e.key === 'P' && e.shiftKey && !/^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '')) { P.show = !P.show; K.touch(); }      // Shift and P: the cost of the last move, on the stage
  });

  function at(e) {
    const r = canvas.getBoundingClientRect(), wx = e.clientX - r.left, wy = e.clientY - r.top, L = lay(state.period, state.unit);
    return [state.by === 'share' && arr.get() < 0.05 ? L.blocks.find(b => b.rects.some(q => wx >= q.x - 1 && wx <= q.x + q.w && wy >= q.y && wy <= q.y + q.h)) : null, e.clientX - r.left, e.clientY - r.top];
  }
  canvas.addEventListener('pointermove', e => {
    if (state.focus) return tile.hide();
    const [b, x, y] = at(e); if (!b) return tile.hide();
    const it = b.it, [y0, y1] = YEARS[state.period], word = WORD(y1), firms = state.unit === 'firms';
    if (it.rest) return tile.show('<b>Opening sales outside the five statuses</b>' + K.rub(it.tot) + ' rubles', x, y);
    const rows = state.step ? SHOWN.filter(k => (firms ? it.firms[k] : it.sales[k]) > 0).map(k => rowName(it.o, k, y1) + ' <span class="f">' + (firms ? firmsOf(it.o, k, it.firms[k]) : K.rub(it.sales[k]) + ' rubles') + '</span>').join('<br>')
      : (firms ? (it.nf < FLOOR ? 'One or two firms' : K.n0.format(it.nf) + ' firms') : K.rub(it.ns) + ' rubles of ' + y0 + ' sales');
    tile.show('<b>' + K.title(it.c) + '</b><span class="code">' + under(it.c) + '</span><br>' + rows, x, y);
  });
  canvas.addEventListener('pointerleave', () => tile.hide());
  canvas.addEventListener('click', e => {
    if (state.focus) {
      // The drawn rectangle owns its entire interior, including gaps between marks.
      // Consume the dismissing click before looking for a block in the field.
      const b = blockOf(state.focus), panel = b && ground(gather(b), 1);
      const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (!panel || x < panel.x0 || x > panel.x1 || y < panel.y0 || y > panel.y1) unfocus();
      return;
    }
    const [b] = at(e);
    if (b && !b.it.rest) focus(b.it.c);
  });

  function set(o) {
    if (o.step != null) { state.step = +o.step ? 1 : 0; step.jump(state.step); }
    if (o.unit) { state.unit = o.unit; sales.jump(o.unit === 'sales' ? 1 : 0); }
    if (o.period) { state.period = o.period; era.jump(o.period === 'w2015' ? 1 : 0); }
    if (o.by) { state.by = o.by; arr.jump(o.by === 'status' ? 1 : 0); }
    if ('focus' in o) { state.focus = o.focus || null; state.anchor = 0; $('back').style.top = ''; open.jump(state.focus ? 1 : 0); }
    sweep.jump(1); sync(); K.touch(); return true;
  }
  K.expose({ set, step: setStep, unit: setUnit, period: setPeriod, by: setBy, focus, unfocus,
    opening() { sweep.jump(0); step.jump(1); sweep.set(1, 2.0, Motion.ease.linear); return true; },
    where(code) { const b = blockOf(code); return b ? { x: b.x, y: b.y, w: b.w, h: b.h } : null; },      // for a capture: where an industry's block is
    // the search box, for a capture: open its list, or type into it
    find(text) { const input = $('findinput'); input.value = text || ''; if (text) input.dispatchEvent(new Event('input')); else finder.open(); return document.querySelectorAll('#findlist .fo').length; },
    // the cost of the last move: frames, milliseconds from one frame to the next, and this script's share of a frame
    perf(show) { if (show != null) { P.show = !!show; K.touch(); } return { engine: engine(), marks: lay(state.period, state.unit).marks, draws: P.draws, last_move: P.last, layouts_ms: Object.keys(layouts).reduce((o, k) => { o[k] = Math.round(layouts[k].ms); return o; }, {}) }; },
    state: () => { const L = lay(state.period, state.unit); return Object.assign({ heads: headInfo, engine: engine(), pitch: L.p, statusPitch: L.q, rows: L.R, gap: L.gapB, stacked: L.stacked, tall: Math.round(L.height), marks: L.marks, ready: Object.keys(layouts).length, bins: L.bins.map(b => Math.round(b.share)) }, state); } });
  const q = K.Q, init = {};
  for (const k of ['step', 'unit', 'period', 'by']) if (q.has(k)) init[k] = q.get(k);
  sync();
  requestAnimationFrame(() => {
    st.render(); if (Object.keys(init).length) set(init); if (q.has('focus')) set({ focus: q.get('focus') });
    warm();
  });
})();
