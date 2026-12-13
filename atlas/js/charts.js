// Charts in design space. Each function draws one chart into a box {x, y, w, h} and takes a
// progress value in 0..1 that reveals the marks; everything else is a pure function of its inputs.
(function () {
  'use strict';
  const C = {};
  const T = (ctx, s, x, y, o) => Motion.text(ctx, s, x, y, o);
  // Labels fade with the chart's progress: a label never appears in one frame (text audit rule).
  const tail = (progress, from = 0.85) => Motion.clamp((progress - from) / (1 - from), 0, 1);   // the last part of the reveal

  C.scale = (domain, range) => v => range[0] + (v - domain[0]) / (domain[1] - domain[0]) * (range[1] - range[0]);
  // Label positions pushed apart to a minimum gap, in order, inside [lo, hi] (the atlas's narrow panels).
  C.spread = function (ys, gap, lo, hi) {
    const idx = ys.map((y, i) => i).sort((a, b) => ys[a] - ys[b]); const out = ys.slice();
    for (let k = 1; k < idx.length; k++) out[idx[k]] = Math.max(out[idx[k]], out[idx[k - 1]] + gap);
    const over = out[idx[idx.length - 1]] - hi; if (over > 0) for (const i of idx) out[i] -= over;
    for (let k = idx.length - 2; k >= 0; k--) out[idx[k]] = Math.min(out[idx[k]], out[idx[k + 1]] - gap);
    const under = lo - out[idx[0]]; if (under > 0) for (const i of idx) out[i] += under;
    return out;
  };

  C.axisLeft = function (ctx, box, scaleY, ticks, theme, { fmt = v => String(v), size = 22, grid = true } = {}) {
    for (const t of ticks) {
      const y = scaleY(t);
      if (grid) { ctx.strokeStyle = theme.grid; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(box.x, y); ctx.lineTo(box.x + box.w, y); ctx.stroke(); }
      T(ctx, fmt(t), box.x - 14, y, { size, color: theme.muted, align: 'right', baseline: 'middle' });
    }
  };
  C.axisBottom = function (ctx, box, scaleX, ticks, theme, { fmt = v => String(v), size = 22, dy = 34 } = {}) {
    ctx.strokeStyle = theme.axis; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(box.x, box.y + box.h + 0.5); ctx.lineTo(box.x + box.w, box.y + box.h + 0.5); ctx.stroke();
    for (const t of ticks) T(ctx, fmt(t), scaleX(t), box.y + box.h + dy, { size, color: theme.muted, align: 'center' });
  };

  // Line chart of yearly series with era shading and dotted event ticks. series: [{label, color, points: [{x, y}], width}].
  // eventLeaders (the film, 29 October 2026): each event's dotted line runs from the top of the plot down to its own label, which hangs at the line's
  // foot, and the rows sit eventRowGap apart, so with the rows ordered (an event's label below every label its line would pass) no line crosses text.
  C.lines = function (ctx, box, series, { xDomain, yDomain, progress = 1, theme, eras = [], events = [], yTicks = [], yFmt = v => v + '%', labelFmt = v => Motion.fmt.pct(v, 1), xTicks = [], xFmt = v => String(v), endLabels = true, labelSize = 24, lineWidth = 3.5, dots = true, axisSize = 22, axisDy = 34, spreadLabels = false, eventLeaders = false, eventRowGap = 28 } = {}) {
    const sx = C.scale(xDomain, [box.x, box.x + box.w]), sy = C.scale(yDomain, [box.y + box.h, box.y]);
    const xReveal = xDomain[0] + (xDomain[1] - xDomain[0]) * progress;
    // Era bands and event ticks.
    for (const e of eras) { ctx.fillStyle = e.color; ctx.fillRect(sx(Math.max(e.from, xDomain[0])), box.y, sx(Math.min(e.to, xDomain[1])) - sx(Math.max(e.from, xDomain[0])), box.h); if (e.label) T(ctx, e.label, (sx(e.from) + sx(e.to)) / 2, box.y + 30, { size: labelSize, color: theme.muted, align: 'center' }); }
    C.axisLeft(ctx, box, sy, yTicks, theme, { fmt: yFmt, size: axisSize });
    C.axisBottom(ctx, box, sx, xTicks, theme, { fmt: xFmt, size: axisSize, dy: axisDy });
    for (const ev of events) {
      if (ev.x > xReveal) continue;
      const evAlpha = Motion.clamp((xReveal - ev.x) / 0.6, 0, 1);   // over 0.6 years of the reveal
      const ly = ev.labelY != null ? ev.labelY : box.y + box.h - (eventLeaders ? 16 : 14) - (ev.row || 0) * eventRowGap, foot = eventLeaders && ev.label ? ly - 7 : box.y + box.h;   // the foot at the label's mid-height
      const x = sx(ev.x); ctx.save(); ctx.globalAlpha *= evAlpha; ctx.setLineDash([3, 7]); ctx.strokeStyle = theme.tick; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, box.y); ctx.lineTo(x, foot); ctx.stroke(); ctx.restore();
      if (ev.label) T(ctx, ev.label, x + (eventLeaders ? 12 : 8), ly, { size: labelSize - 2, color: theme.muted, alpha: evAlpha });
    }
    // Lines, revealed left to right with linear interpolation of the last visible segment (presentation only).
    const ends = [];
    for (const s of series) {
      const pts = s.points.filter(p => p.y != null).sort((a, b) => a.x - b.x);
      ctx.strokeStyle = s.color; ctx.lineWidth = s.width || lineWidth; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); let last = null; let started = false;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (p.x <= xReveal) { if (!started) { ctx.moveTo(sx(p.x), sy(p.y)); started = true; } else ctx.lineTo(sx(p.x), sy(p.y)); last = p; }
        else if (last && !(s.gapAfter && s.gapAfter.includes(last.x))) { const u = (xReveal - last.x) / (p.x - last.x); ctx.lineTo(sx(xReveal), sy(last.y + (p.y - last.y) * u)); break; }
        else break;
        if (s.gapAfter && s.gapAfter.includes(p.x) && i < pts.length - 1 && pts[i + 1].x <= xReveal) { ctx.moveTo(sx(pts[i + 1].x), sy(pts[i + 1].y)); }
      }
      ctx.stroke();
      if (dots) for (const p of pts) { if (p.x > xReveal) break; ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), 4.5, 0, Math.PI * 2); ctx.fill(); }
      if (endLabels && last && progress >= 0.9) ends.push({ str: s.label.replace('{y}', labelFmt(last.y)), x: sx(last.x) + 14, y: sy(last.y), color: s.color });
    }
    const ys = spreadLabels ? C.spread(ends.map(e => e.y), labelSize + 2, box.y + labelSize / 2, box.y + box.h - labelSize / 2) : ends.map(e => e.y);
    ends.forEach((e, i) => T(ctx, e.str, e.x, ys[i], { size: labelSize, color: e.color, baseline: 'middle', weight: 500, alpha: tail(progress, 0.9) }));
    return { sx, sy };
  };
  window.MotionCharts = C;
})();
