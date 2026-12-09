window.WIM = (() => {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const len = ws => ws.reduce((a, t) => a + t.length, 0) + ws.length - 1;
  // The split into k lines. A split is even when its shortest line is at least 0.7 of its longest. Among even splits the one with
  // the shortest longest line is taken (it sets the largest type), then the one with the longest shortest line. If no split into
  // k lines is even, the same order picks among the rest.
  function cut(ws, k, ends) {
    let best = null; ends = ends || [];
    const go = (i, left, acc, stub) => {
      if (left === 1) {
        const lines = acc.concat([ws.slice(i)]), ns = lines.map(len), L = Math.max(...ns), m = Math.min(...ns), even = m >= 0.7 * L, clean = !stub;
        if (!best || (even && !best.even) || (even === best.even && ((clean && !best.clean) || (clean === best.clean && (L < best.L || (L === best.L && m > best.m)))))) best = { lines, L, m, even, clean };
        return;
      }
      for (let j = i + 1; j <= ws.length - (left - 1); j++) go(j, left - 1, acc.concat([ws.slice(i, j)]), stub || ends.indexOf(j - 1) >= 0);      // a line that ends one word into the next sentence
    };
    go(0, k, [], false); return best;
  }
  const candidates = new WeakMap();
  function fit(block) {
    const c1 = block.querySelector('.c1'); if (!c1) return null;
    if (!c1.dataset.one) c1.dataset.one = c1.textContent.trim();
    const one0 = c1.dataset.one, n = one0.length, WORDS = one0.split(' ').filter(Boolean), ENDS = (c1.dataset.ends || '').split(',').filter(Boolean).map(Number);
    const w = block.clientWidth; if (!w) return null;
    c1.classList.remove('stacked'); c1.textContent = one0; c1.style.fontSize = '';
    const cs = getComputedStyle(c1), room = w - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 2, one = Math.floor(10 * room / (0.6 * n)) / 10;
    // The first sentence of Nothing to Declare is the model for the size. REF is its length, and ref is the size at which it fills this block on
    // one line. Where that is 26 px or more (a wide block), no other block's sentence is set larger than that line would be, and a
    // sentence that would be under three quarters of it on one line is cut into lines. So the blocks of a page stay within a
    // quarter of one size, and the one in Nothing to Declare is the largest. On narrower blocks the approved rule applies as it is, and on a block
    // narrower than 560 px (a phone) 19 px is enough for a line and 30 px is the most.
    const REF = 58, ref = Math.floor(10 * room / (0.6 * REF)) / 10, wide = ref >= 26, small = w < 560;
    const top1 = wide ? Math.min(48, ref) : 48, keep = wide ? 0.75 * top1 : 26;
    if (one >= keep) { const s = clamp(one, 22, top1); c1.style.fontSize = s + 'px'; return { lines: 1, size: s, room: Math.round(room) }; }
    const aim = k => (wide ? keep : small ? 19 : k > 4 ? 20 : 24), most = wide ? top1 : small ? 30 : 44;
    // The fewest lines that reach the size with an even split. Failing that, the fewest lines that reach it with no line under half
    // of the longest. Failing that, the split that sets the largest type.
    const tried = [];
    let cached = candidates.get(block);
    if (!cached || cached.sentence !== one0 || cached.ends !== c1.dataset.ends) {
      cached = {sentence: one0, ends: c1.dataset.ends, byCount: new Map()};
      candidates.set(block, cached);
    }
    for (let k = 2; k <= Math.min(6, WORDS.length); k++) { if (!cached.byCount.has(k)) cached.byCount.set(k, cut(WORDS, k, ENDS)); const q = cached.byCount.get(k); if (!q) continue; q.s = Math.min(most, Math.floor(10 * room / (0.6 * q.L)) / 10); q.k = k; tried.push(q); if (q.s >= aim(k) && q.even) break; }
    const pick = tried.find(q => q.s >= aim(q.k) && q.even) || tried.find(q => q.s >= aim(q.k) && q.m >= 0.5 * q.L) || tried.slice().sort((x, y) => y.s - x.s)[0];
    // On a phone, a sentence too long for six lines at 15 px, the size of the text under a head, keeps 15 px and takes the browser's own line breaks.
    if (small && pick.s < 15) { c1.style.fontSize = '15px'; return { lines: 0, size: 15, room: Math.round(room) }; }
    c1.classList.add('stacked'); c1.style.fontSize = pick.s + 'px';
    c1.innerHTML = pick.lines.map(ws => { const m = len(ws), extra = (room - 0.6 * pick.s * m) / m; return '<span class="ln"' + (extra > 0.05 && extra <= 0.09 * pick.s ? ' style="letter-spacing:' + extra.toFixed(2) + 'px"' : '') + '>' + ws.join(' ') + '</span>'; }).join(' ');
    return { lines: pick.lines.length, size: pick.s, room: Math.round(room) };
  }
  const seen = new WeakMap();
  function fitAll() {
    const out = [];
    document.querySelectorAll('.wim').forEach(b => {
      const w = b.clientWidth; if (seen.get(b) === w && b.querySelector('.c1') && b.querySelector('.c1').style.fontSize) return;
      seen.set(b, w); const f = fit(b); if (f) out.push(f);
    });
    return out;
  }
  function start() {
    fitAll();
    let pending = 0;
    const schedule = () => {
      if (!pending) pending = requestAnimationFrame(() => { pending = 0; fitAll(); });
    };
    const ro = new ResizeObserver(schedule);
    document.querySelectorAll('.wim').forEach(b => ro.observe(b));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // what the check reads: every block's place, lines, size, and whether any line runs past its block
  const report = () => [...document.querySelectorAll('.wim')].map(b => {
    const c1 = b.querySelector('.c1'), c2 = b.querySelector('.c2'), r = b.getBoundingClientRect(), sec = b.closest('section');
    const over = [...b.querySelectorAll('.ln, p')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > r.right + 0.5).length;
    return { section: sec ? sec.id : '', chars: (c1.dataset.one || c1.textContent).length, lines: c1.classList.contains('stacked') ? c1.querySelectorAll('.ln').length : 1, size: parseFloat(c1.style.fontSize) || parseFloat(getComputedStyle(c1).fontSize),
      c2: c2 ? parseFloat(getComputedStyle(c2).fontSize) : null, w: Math.round(r.width), h: Math.round(r.height), over, past: r.right > document.documentElement.clientWidth + 0.5 };
  });
  return { fit, fitAll, report };
})();
