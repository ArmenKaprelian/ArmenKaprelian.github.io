// Generalized historical pipeline corridors for the eight index rows and the resting photograph.
(() => {
  const frame = document.querySelector('.route-window'); if (!frame) return;
  const caption = document.querySelector('.photo .caption-space');
  const canvas = frame.querySelector('canvas'), paper = canvas.getContext('2d'); if (!paper) return;
  const sheet = document.createElement('canvas'), film = sheet.getContext('2d');      // the routes and their lettering, drawn whole and laid over the graticule at one strength
  let ctx = paper;
  const RAD = Math.PI / 180;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = v => Math.max(0, Math.min(1, v));
  const SLOPE = 16;              // the steepest the photograph's pipeline may sit on screen, end to end, in degrees
  const WIDEST = .74;           // the widest route's share of the panel's width, which sets the one scale
  const LEVEL = .55;             // the one strength of everything drawn over the graticule: lines, marks, names, the year
  const TONE = {GAS: '121,205,191', OIL: '243,149,35'};      // the cyan ramp's fourth step and the amber pair's middle step
  const INK = '236,238,241', FONT = '"Geist Mono", monospace';

const ROUTES = {
  druzhba: {
    name: 'DRUZHBA', year: 1964, what: 'OIL', milestone: 'Original network completed',
    lines: [
      {points: [[53, 50, 'SAMARA'], [53.5, 45], [53, 38], [53, 34], [52, 29], [52.5, 25], [52.5, 20], [53, 14.5, 'SCHWEDT']]},
      {from: [0, 4], tail: true, points: [[52, 29], [50.5, 27], [49.5, 24.5], [48.5, 22, 'UZHGOROD']]}
    ]
  },
  upu: {
    name: 'URENGOY–POMARY–UZHGOROD', year: 1984, what: 'GAS', milestone: 'Construction completed', length: '≈4,500 km',
    lines: [{tail: true, points: [[66, 77, 'URENGOY'], [65, 72], [63, 66], [61, 64], [60.5, 60.5], [59, 60.5], [57.5, 57], [56.5, 53], [56, 48.5, 'POMARY'], [54, 42], [52.5, 38.5], [51, 35], [49, 29.5], [49, 25], [48.5, 22.5, 'UZHGOROD']]}]
  },
  // Original northern export route through Grozny (1997), before the Chechnya bypass.
  // Source map, commissioning record and period account: ../README.md in the home page source tree.
  baku: {
    name: 'BAKU–NOVOROSSIYSK', year: 1997, what: 'OIL', milestone: 'Northern export route opened',
    lines: [{points: [[40, 49.5, 'SANGACHAL', 'NEAR BAKU'], [40.5, 49.5], [41.5, 48.5], [42, 48.5], [43, 47.5], [43.5, 45.5, 'GROZNY'], [44, 44], [44.5, 42.5], [45, 41], [45.5, 40.5], [46, 40], [45.5, 39.5], [45, 39], [45, 38.5], [44.5, 38, 'NOVOROSSIYSK', 'BLACK SEA']]}]
  },
  yamal: {
    name: 'YAMAL–EUROPE', year: 1999, what: 'GAS', milestone: 'Belarus–Germany section opened',
    lines: [{tail: true, points: [[57, 35, 'TORZHOK'], [55.5, 33.5], [55, 31.5], [54.5, 29], [53, 25.5], [53, 22.5], [52.5, 18.5], [52.5, 14.5, 'MALLNOW', 'GERMANY']]}]
  },
  // Environmental Centre IFPA, Baltic Pipeline System, reproduced as map 19 in Tuğçe Varol,
  // The Russian Foreign Energy Policy, p. 189. https://eujournal.org/files/journals/1/books/TugceVarol.pdf#page=195
  // Generalized independently from the map to the same half-degree grid as the other seven corridors.
  // EIA, Country Analysis Brief: Russia (2025), oil-pipeline table, confirms the two connected segments.
  baltic: {
    name: 'BALTIC PIPELINE SYSTEM', year: 2001, what: 'OIL', milestone: 'Primorsk terminal opened',
    lines: [{points: [[57.5, 40, 'YAROSLAVL'], [57.5, 38.5], [58, 37], [58.5, 35.5], [59, 33.5], [59.5, 32, 'KIRISHI'], [60, 31], [60, 30], [60.5, 28.5, 'PRIMORSK']]}]
  },
  blue: {
    name: 'BLUE STREAM', year: 2003, what: 'GAS', milestone: 'Gas deliveries began',
    lines: [{points: [[45.5, 41.5, 'IZOBILNY'], [45, 40.5], [44.5, 38.5], [41.5, 36.5], [40.5, 35], [40, 33, 'ANKARA']], sea: [2, 3, 'BLACK SEA']}]
  },
  nord: {
    name: 'NORD STREAM', year: 2011, what: 'GAS', milestone: 'First line opened',
    lines: [{points: [[60.5, 28, 'VYBORG'], [60, 26], [59.5, 23.5], [59, 21.5], [58.5, 20.5], [56.5, 18.5], [55.5, 16.5], [55, 15.5], [54.5, 14.5], [54, 13.5, 'LUBMIN']], sea: [0, 9, 'BALTIC SEA']}]
  },
  espo: {
    name: 'EASTERN SIBERIA–PACIFIC OCEAN', year: 2012, what: 'OIL', milestone: 'Pacific section opened',
    lines: [{points: [[56, 98, 'TAISHET'], [56.5, 103], [56.5, 104], [57.5, 108], [59.5, 111.5], [60.5, 114], [61, 116.5], [60.5, 121], [59, 125], [58, 125.5], [56.5, 125], [54, 124], [53, 126], [51, 128.5], [49, 131], [48.5, 135.5], [46, 133.5], [44, 133], [42.5, 133, 'KOZMINO', 'PACIFIC COAST']]}]
  },
  power: {
    name: 'POWER OF SIBERIA', year: 2019, what: 'GAS', milestone: 'Deliveries to China began', rollWith: 'espo',
    lines: [{tail: true, points: [[60, 112.5, 'CHAYANDA'], [61, 115], [61, 119], [60.5, 120.5], [59, 123.5], [58.5, 125.5], [57, 125], [55, 124.5], [54, 124], [53.5, 126], [52, 128], [51, 128], [50.5, 127.5, 'BLAGOVESHCHENSK', 'CHINA BORDER']]}]
  }
};

  const HOME = 'upu';
  // Keep the December 7 destinations attached to entries when the index moves.
  const destination = {
    resume: 'druzhba', film: 'baku', research: 'yamal', atlas: 'baltic',
    sales: 'blue', writing: 'nord', github: 'espo', contact: 'power'
  };
  const root = document.documentElement;
  const selectedRoute = () => destination[root.dataset.item] || HOME;

  // ---- geometry that does not depend on the window ----
  function unit(lat, lon) { const a = lat * RAD, o = lon * RAD; return [Math.cos(a) * Math.cos(o), Math.cos(a) * Math.sin(o), Math.sin(a)]; }
  // Interpolate along the published, generalized trace. Do not add bends between source vertices.
  function curve(points) {
    const out = [{lat:points[0][0], lon:points[0][1], at:0}];
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i], cos = Math.cos((a[0] + b[0]) * RAD / 2);
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], (b[1] - a[1]) * cos) / .15));
      for (let k = 1; k <= steps; k++) {
        const t = k / steps;
        out.push({lat: a[0] + t * (b[0] - a[0]), lon: a[1] + t * (b[1] - a[1]), at: k === steps ? i : -1});
      }
    }
    return out;
  }
  // A plain orthographic projection with a roll, to unit radius: x to the right, y down, z toward the eye.
  function project(lat, lon, view) {
    const a = lat * RAD, o = (lon - view.lon) * RAD, l0 = view.lat * RAD, ca = Math.cos(a), sa = Math.sin(a), co = Math.cos(o), c0 = Math.cos(l0), s0 = Math.sin(l0);
    const x = ca * Math.sin(o), y = c0 * sa - s0 * ca * co, z = s0 * sa + c0 * ca * co, cr = Math.cos(view.roll * RAD), sr = Math.sin(view.roll * RAD);
    return [x * cr + y * sr, x * sr - y * cr, z];
  }
  // The view of a route is centred on the middle of its points. The photograph's pipeline is rolled so that its ends sit no steeper
  // than SLOPE, and every other route keeps that roll, so that the globe turns between them without tilting. A route that would
  // then stand much taller for its width than the photograph's pipeline is rolled until it does not (the eastern oil line, whose
  // long arc north of Lake Baikal would otherwise stand on end), and a route marked rollWith takes the roll of its neighbour.
  function boxOf(route, view) {
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const p of route.lines.flatMap(l => l.samples)) { const q = project(p.lat, p.lon, view); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    return {x0, x1, y0, y1, wide: x1 - x0, tall: y1 - y0};
  }
  for (const key of [HOME, ...Object.keys(ROUTES).filter(k => k !== HOME)]) {
    const route = ROUTES[key]; route.key = key; route.alpha = key === HOME ? 1 : 0; route.grown = 1;
    route.lines.forEach(line => { line.samples = curve(line.points); });
    const all = route.lines.flatMap(l => l.samples), m = all.reduce((s, p) => { const u = unit(p.lat, p.lon); return [s[0] + u[0], s[1] + u[1], s[2] + u[2]]; }, [0, 0, 0]);
    const view = {lat: Math.atan2(m[2], Math.hypot(m[0], m[1])) / RAD, lon: Math.atan2(m[1], m[0]) / RAD, roll: 0};
    const main = route.lines[0].samples, a = project(main[0].lat, main[0].lon, view), b = project(main[main.length - 1].lat, main[main.length - 1].lon, view);
    const west = a[0] < b[0] ? a : b, east = a[0] < b[0] ? b : a, tilt = Math.atan2(east[1] - west[1], east[0] - west[0]) / RAD;
    if (key === HOME) view.roll = Math.max(-SLOPE, Math.min(SLOPE, tilt)) - tilt;
    else {
      const limit = ROUTES[HOME].box.tall * 1.05, tall = roll => boxOf(route, Object.assign({}, view, {roll})).tall;
      view.roll = ROUTES[route.rollWith || HOME].view.roll;
      const step = tall(view.roll + 1) < tall(view.roll - 1) ? .5 : -.5;
      while (tall(view.roll) > limit && Math.abs(view.roll) < 44) view.roll += step;
    }
    route.view = view; route.box = boxOf(route, view);
  }

  // ---- state ----
  let target = HOME;
  const view = Object.assign({cx: 0, cy: 0, r: 1}, ROUTES[HOME].view);
  let tween = null, fit = null, started = false, request = 0, last = 0, arriving = false;

  function layout(w, h) {
    // The caption's height is read while the quotation shows, and kept while a row's note takes its place, so the map does not rescale.
    const cap = caption ? caption.offsetHeight : Math.min(132, h * .3);
    if (fit && fit.w === w && fit.h === h && fit.cap === cap) return fit;
    const k = Math.max(.8, Math.min(1.25, w / 1000)), pad = caption ? parseFloat(getComputedStyle(caption).paddingLeft) || 24 * k : 24 * k;
    // The name across the page sets the size and the baseline of the year.
    const h1 = document.querySelector('.content .top h1'); let head = null;
    if (h1) {
      const probe = document.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      (h1.querySelector('.striped') || h1).appendChild(probe);
      head = {size: parseFloat(getComputedStyle(h1).fontSize), base: probe.getBoundingClientRect().top - frame.getBoundingClientRect().top}; probe.remove();
    }
    // A route's box sits under the year and over the caption. One radius serves every route and every design: the largest at which
    // the widest route keeps to its share of the panel's width and the tallest stays inside the box. Each route is centred in the box.
    let upper = Math.max(96 * k, head ? head.base + 34 * k : 0);
    let lower = h - cap - 30 * k, midX = w * .52, widthAllowance = w * WIDEST;
    // On a shallow laptop the title and the line can sit side by side.
    // Give every route the same larger radius and keep the caption below both.
    const compact = lower - upper < 70;
    if (compact) {
      const left = w * .51, right = w - 32 * k;
      midX = (left + right) / 2;
      widthAllowance = (right - left) * .90;
      upper = 12 * k; lower = h - cap - 10 * k;
    }
    const room = Math.max(40, lower - upper);
    let r = Infinity; for (const key in ROUTES) { const b = ROUTES[key].box; r = Math.min(r, widthAllowance / b.wide, room / b.tall); }
    fit = {w, h, cap, k, pad, head, upper, lower, r, compact, tight: lower - upper < 120, at: {}, plans: {}};
    for (const key in ROUTES) { const b = ROUTES[key].box; fit.at[key] = {r, cx: midX - r * (b.x0 + b.x1) / 2, cy: (upper + lower) / 2 - r * (b.y0 + b.y1) / 2}; }
    return fit;
  }
  const resting = key => Object.assign({}, ROUTES[key].view, fit.at[key]);

  // ---- drawing ----
  const face = (weight, size) => weight + ' ' + size.toFixed(1) + 'px ' + FONT;
  function spaced(text, x, y, gap, align) {          // letter-spaced text: a canvas has no tracking of its own in every browser
    const widths = [...text].map(c => ctx.measureText(c).width), full = widths.reduce((a, b) => a + b, 0) + gap * (text.length - 1);
    let cx = align === 'centre' ? x - full / 2 : (align === 'right' ? x - full : x);
    const keep = ctx.textAlign; ctx.textAlign = 'left';
    [...text].forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i] + gap; });
    ctx.textAlign = keep; return full;
  }
  const width = (text, gap) => [...text].reduce((s, c) => s + ctx.measureText(c).width, 0) + gap * (text.length - 1);

  // Clear the full backing store, including a partly covered edge pixel at fractional scale.
  // save/restore keeps the drawing clip out of the following frame's clear.
  function beginBitmap(context, width, height, ratio) {
    const bitmap = context.canvas;
    const pixelsWide = Math.ceil(width * ratio);
    const pixelsHigh = Math.ceil(height * ratio);
    if (bitmap.width !== pixelsWide) bitmap.width = pixelsWide;
    if (bitmap.height !== pixelsHigh) bitmap.height = pixelsHigh;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, bitmap.width, bitmap.height);
    context.save();
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.beginPath();
    context.rect(0, 0, width, height);
    context.clip();
  }

  function draw() {
    const w = frame.clientWidth, h = frame.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    beginBitmap(paper, w, h, ratio);
    if (h < 150) { paper.restore(); return; }                                   // a very short window keeps the panel clear
    const had = fit; layout(w, h);
    if (fit !== had) {
      if (tween) tween.b = resting(target);
      else Object.assign(view, resting(target));
    }
    const k = fit.k, to = (lat, lon) => { const q = project(lat, lon, view); return [view.cx + view.r * q[0], view.cy + view.r * q[1], q[2]]; };
    grid(to, w, h, k);
    ctx = film; beginBitmap(film, w, h, ratio);
    for (const key in ROUTES) if (ROUTES[key].alpha > .01) pipe(ROUTES[key], to, w, h, k);
    title(k, ratio);
    film.restore();
    ctx = paper; ctx.globalAlpha = LEVEL; ctx.drawImage(sheet, 0, 0, sheet.width / ratio, sheet.height / ratio); paper.restore();
  }

  // The graticule: a line is as strong as its neighbours of the same step are far apart on screen, so the 10 degree lines are firm,
  // the 5 degree lines fine, and in a small window the fine ones thin out instead of crowding.
  function grid(to, w, h, k) {
    const deg = view.r * RAD, cosv = Math.max(.2, Math.cos(view.lat * RAD));
    const strength = px => .115 * clamp((px - 45) / 45) + .135 * clamp((px - 110) / 70);
    const level = v => { v = Math.abs(Math.round(v)); return v % 10 === 0 ? 10 : v % 5 === 0 ? 5 : v % 2 === 0 ? 2 : 1; };
    const half = Math.min(75, Math.hypot(w, h) / view.r / RAD * .62), lonHalf = Math.min(125, half / cosv * 1.15);
    const lat0 = Math.max(2, Math.floor(view.lat - half)), lat1 = Math.min(88, Math.ceil(view.lat + half));
    const lon0 = Math.ceil(view.lon - lonHalf), lon1 = Math.floor(view.lon + lonHalf);
    function line(points, a) {
      ctx.beginPath(); let on = false;
      for (const p of points) { const q = to(p[0], p[1]); if (q[2] < .02) { on = false; continue; } if (on) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); on = true; }
      ctx.lineWidth = a > .2 ? .9 : .7; ctx.strokeStyle = 'rgba(134,168,189,' + a.toFixed(3) + ')'; ctx.stroke();
    }
    const dlat = Math.max(.2, 7 / deg);
    for (let lon = lon0; lon <= lon1; lon++) {
      const lv = level(lon), a = strength(deg * lv * cosv); if (a < .012) continue;
      const pts = []; for (let lat = lat0; lat <= Math.min(lat1, lv === 10 ? 88 : 82); lat += dlat) pts.push([lat, lon]); line(pts, a);
    }
    for (let lat = lat0; lat <= Math.min(lat1, 85); lat++) {
      const a = strength(deg * level(lat)); if (a < .012) continue;
      const dlon = Math.max(.2, 7 / (deg * Math.max(.1, Math.cos(lat * RAD)))), pts = []; for (let lon = lon0; lon <= lon1; lon += dlon) pts.push([lat, lon]); line(pts, a);
    }

    // Degree labels: longitudes where a meridian meets the top edge, latitudes where a parallel leaves on the right. The coarse
    // steps are placed first, and a finer one only where it has room.
    ctx.font = face(500, 9.5 * k); ctx.fillStyle = 'rgba(125,136,156,.62)'; ctx.textBaseline = 'middle';
    const cross = (v0, v1, at) => ((v0 - at) * (v1 - at) <= 0 && v0 !== v1 ? (at - v0) / (v1 - v0) : null), top = 13 * k;
    function meet(points, pick) {
      for (let i = 1; i < points.length; i++) {
        const a = to(points[i - 1][0], points[i - 1][1]), b = to(points[i][0], points[i][1]);
        if (a[2] < .05 || b[2] < .05) continue;
        const t = pick(a, b); if (t !== null) return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      }
      return null;
    }
    const placedX = [], placedY = [], blockEnd = fit.head ? fit.pad + fit.head.size * 2.5 + 300 * k : 0;
    for (const lv of [10, 5, 2, 1]) {
      if (strength(deg * lv * cosv) >= .1) for (let lon = lon0; lon <= lon1; lon++) {
        if (level(lon) !== lv) continue;
        const pts = []; for (let lat = lat0; lat <= 88; lat += Math.max(.2, 10 / deg)) pts.push([lat, lon]);
        const at = meet(pts, (a, b) => cross(a[1], b[1], top)); if (!at || at[0] < Math.max(60,blockEnd) || at[0] > w * .9 || placedX.some(x => Math.abs(x - at[0]) < 52 * k)) continue;
        const name = ((lon + 540) % 360) - 180; ctx.textAlign = 'left';
        ctx.fillText(name === 0 ? '0°' : Math.abs(name) + (name > 0 ? '°E' : '°W'), at[0] + 6, top); placedX.push(at[0]);
      }
      if (strength(deg * lv) >= .1) for (let lat = lat0; lat <= lat1; lat++) {
        if (level(lat) !== lv) continue;
        const pts = []; for (let lon = view.lon - 5; lon <= lon1; lon += Math.max(.2, 10 / deg)) pts.push([lat, lon]);
        const at = meet(pts, (a, b) => cross(a[0], b[0], w - 12 * k)); if (!at || at[1] < 34 * k || at[1] > h * .6 || placedY.some(y => Math.abs(y - at[1]) < 30 * k)) continue;
        ctx.textAlign = 'right'; ctx.fillText(lat + '°N', at[0], at[1] - 8 * k); placedY.push(at[1]);
      }
    }
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    // The graticule fades out toward the caption, as in the Meridians design. Nothing drawn after this is faded.
    const fade = ctx.createLinearGradient(0, h * .7, 0, h * .98); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.globalCompositeOperation = 'destination-out'; ctx.fillStyle = fade; ctx.fillRect(0, h * .7, w, h * .3 + 1); ctx.globalCompositeOperation = 'source-over';
  }

  function pipe(route, to, w, h, k) {
    const alpha = route.alpha, wall = TONE[route.what], bore = 2.5 * k;
    // Screen points of every line, with the distance along it.
    const lines = route.lines.map(line => {
      const pts = []; let total = 0;
      for (const p of line.samples) { const q = to(p.lat, p.lon); if (pts.length) total += Math.hypot(q[0] - pts[pts.length - 1].x, q[1] - pts[pts.length - 1].y); pts.push({x: q[0], y: q[1], d: total, at: p.at}); }
      return {line, pts, total, start: 0};
    });
    // A branch is drawn on from where it leaves the main line, and a feeder so that it arrives where it joins.
    lines.forEach(l => {
      const j = l.line.from || l.line.into; if (!j) return;
      const at = lines[j[0]].pts.find(p => p.at === j[1]).d; l.start = l.line.from ? at : at - l.total;
    });
    const first = Math.min(...lines.map(l => l.start)), reach = Math.max(...lines.map(l => l.start + l.total)), span = reach - first;
    const laid = first + route.grown * span, upto = l => Math.max(0, Math.min(l.total, laid - l.start));     // how far each line has been drawn
    const point = (l, d) => {
      d = Math.max(0, Math.min(l.total, d));
      for (let i = 1; i < l.pts.length; i++) if (l.pts[i].d >= d) { const a = l.pts[i - 1], b = l.pts[i], t = (d - a.d) / ((b.d - a.d) || 1); return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, ang: Math.atan2(b.y - a.y, b.x - a.x)}; }
      const e = l.pts[l.pts.length - 1]; return {x: e.x, y: e.y, ang: 0};
    };
    const stretch = (l, d0, d1) => { const a = point(l, d0); ctx.beginPath(); ctx.moveTo(a.x, a.y); for (const p of l.pts) if (p.d > d0 && p.d < d1) ctx.lineTo(p.x, p.y); const b = point(l, d1); ctx.lineTo(b.x, b.y); };

    // A double hairline: the wall is stroked, then its middle is taken out again, so the graticule shows through the pipe.
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    for (const pass of ['wall', 'bore']) for (const l of lines) {
      const end = upto(l); if (end <= 0) continue;
      const sea = l.line.sea && [l.pts.find(p => p.at === l.line.sea[0]).d, l.pts.find(p => p.at === l.line.sea[1]).d];
      const parts = sea ? [[0, sea[0], false], [sea[0], sea[1], true], [sea[1], l.total, false]] : [[0, l.total, false]];
      for (const [d0, d1, wet] of parts) {
        if (d1 <= d0 || d0 >= end) continue;
        stretch(l, d0, Math.min(d1, end));
        if (pass === 'wall') { ctx.setLineDash(wet ? [5 * k, 3.5 * k] : []); ctx.strokeStyle = 'rgba(' + wall + ',' + alpha.toFixed(3) + ')'; ctx.lineWidth = bore + 1.9; ctx.stroke(); }
        else { ctx.setLineDash([]); ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.lineWidth = bore; ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
      }
    }
    ctx.setLineDash([]);
    // Where the oil or gas goes on past the end of the line drawn: three short dashes.
    if (route.grown >= 1) for (const l of lines) {
      if (!l.line.tail) continue;
      const e = l.pts[l.pts.length - 1], b = l.pts[Math.max(0, l.pts.length - 9)], ang = Math.atan2(e.y - b.y, e.x - b.x), dash = 7 * k, gap = 6 * k;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) { const d0 = 10 * k + i * (dash + gap); ctx.moveTo(e.x + Math.cos(ang) * d0, e.y + Math.sin(ang) * d0); ctx.lineTo(e.x + Math.cos(ang) * (d0 + dash), e.y + Math.sin(ang) * (d0 + dash)); }
      ctx.strokeStyle = 'rgba(' + wall + ',' + alpha.toFixed(3) + ')'; ctx.lineWidth = 1.1; ctx.stroke();
    }

    // Places: a solid mark at the source, an open one elsewhere, which is how the direction reads when nothing moves. Each
    // label takes the position round its mark that keeps it clear, chosen once at the route's resting view.
    const fade = alpha, size = 11.5 * k, small = size * .8, s = 3.6 * k;
    const named = target !== HOME;
    const text = !named && route.length ? route.length : '', plan = fit.plans[route.key + (named ? '|named|' : '|') + text] || (fit.plans[route.key + (named ? '|named|' : '|') + text] = arrange(route, w, h, k, size, small, s, text));
    ctx.textBaseline = 'alphabetic';
    lines.forEach((l, li) => l.pts.forEach(node => {
      const p = node.at >= 0 ? l.line.points[node.at] : null;
      if (!p || !p[2] || (l.line.from && node.at === 0)) return;
      const shown = clamp((upto(l) - node.d + 22 * k) / (22 * k)); if (shown <= 0) return;
      if (node.at === 0) { ctx.fillStyle = 'rgba(' + wall + ',' + (alpha * shown).toFixed(3) + ')'; ctx.fillRect(node.x - s, node.y - s, 2 * s, 2 * s); }
      else {
        // Punch out the labelled waypoint so the underlying grid stays visible.
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = '#000';
        ctx.fillRect(node.x - s, node.y - s, 2 * s, 2 * s);
        ctx.restore();
      }
      ctx.strokeStyle = 'rgba(' + wall + ',' + (alpha * shown).toFixed(3) + ')'; ctx.lineWidth = 1.2; ctx.strokeRect(node.x - s, node.y - s, 2 * s, 2 * s);
      const how = plan.places[li + ':' + node.at] || {mode: 'up', right: false}, note = p[3] && !fit.tight, spot = seat(how, node.x, node.y, s, size, k, note);
      ctx.fillStyle = 'rgba(' + INK + ',' + (fade * shown).toFixed(3) + ')';
      ctx.font = face(500, size); spaced(p[2], spot.x, spot.y, size * .08, how.right ? 'right' : 'left');
      if (note) { ctx.font = face(500, small); spaced(p[3], spot.x, spot.note, small * .08, how.right ? 'right' : 'left'); }
    }));

    // Along the photograph's pipeline, while no row names it: its length. Under a sea stretch, the sea.
    if (route.grown >= 1 && !fit.tight) {
      if (text && plan.title.along !== undefined) along(lines[0], point, lines[0].total * plan.title.along, text, 9.5 * k, -1, 'rgba(' + INK + ',' + fade.toFixed(3) + ')', k);
      for (const l of lines) if (l.line.sea) {
        const d0 = l.pts.find(p => p.at === l.line.sea[0]).d, d1 = l.pts.find(p => p.at === l.line.sea[1]).d;
        along(l, point, (d0 + d1) / 2, l.line.sea[2], 9 * k, 1, 'rgba(' + INK + ',' + fade.toFixed(3) + ')', k);
      }
    }
  }

  // Where a place's label sits for one of six positions: over or under its mark, starting or ending at it, or level with it on either side.
  // Returns the baseline of the name, the baseline of the note, and the top and bottom of the two.
  function seat(how, x, y, s, size, k, note) {
    const gap = 13 * k, ax = how.mode === 'side' ? x + (how.right ? -1 : 1) * (s + 8 * k) : x + (how.right ? s : -s);
    let name, sub;
    if (how.mode === 'up') { name = y - gap; sub = name - size * 1.35; }
    else if (how.mode === 'down') { name = y + gap + size * .8; sub = name + size * 1.3; }
    else { name = y + size * (note ? -.25 : .36); sub = name + size * 1.3; }
    return {x: ax, y: name, note: sub, top: Math.min(name, note ? sub : name) - size * .9, bottom: Math.max(name, note ? sub : name) + size * .25};
  }

  // Text set along a line, letter by letter, upright, on the upper (side = -1) or the lower (side = 1) side of it.
  function along(l, point, centre, text, size, side, colour, k) {
    ctx.font = face(500, size); ctx.fillStyle = colour; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const gap = size * .1, widths = [...text].map(c => ctx.measureText(c).width), full = widths.reduce((a, b) => a + b, 0) + gap * (text.length - 1);
    const mid = point(l, centre), flip = Math.cos(mid.ang) < 0 ? -1 : 1;      // read left to right, whichever way the line runs
    let d = centre - flip * full / 2;
    [...text].forEach((c, i) => {
      const p = point(l, d + flip * widths[i] / 2), ang = flip < 0 ? p.ang + Math.PI : p.ang, off = side * (side < 0 ? 10.5 : 11.5) * k;
      ctx.save(); ctx.translate(p.x - Math.sin(ang) * off, p.y + Math.cos(ang) * off); ctx.rotate(ang); ctx.fillText(c, 0, 0); ctx.restore();
      d += flip * (widths[i] + gap);
    });
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  }

  // The year of the selected route, on the baseline of the name across the page and in its weight and stripes, with the route's
  // name beside it and the word for what it carries in the line's colour. It shares the one strength of everything on the sheet.
  const ink = document.createElement('canvas');
  let inkKey = '';
  function title(k, ratio) {
    if (!fit.head) return;
    const route = ROUTES[target], size = fit.head.size, base = fit.head.base, digits = String(route.year), x = fit.pad;
    ctx.font = face(700, size); const wide = width(digits, size * .01), tall = Math.ceil(size * 1.1), rise = Math.ceil(size * .86);
    const labelKey = digits + ':' + size + ':' + ratio;
    if (labelKey !== inkKey) {
      const c = ink.getContext('2d');
      beginBitmap(c, wide + 4, tall, ratio);
      c.font = face(700, size); c.fillStyle = '#ECEEF1'; c.textBaseline = 'alphabetic'; let at = 1;
      for (const ch of digits) { c.fillText(ch, at, rise); at += c.measureText(ch).width + size * .01; }
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,.5)';
      for (let y = 2; y < tall; y += 3) c.fillRect(0, y, wide + 4, 1);                               // the page's stripes: two rows whole, one at half
      c.restore();
      inkKey = labelKey;
    }
    ctx.drawImage(ink, x - 1, Math.round(base) - rise, wide + 4, tall);
    const tx = x + wide + 18 * k, label = 11.5 * k, tag = 9.5 * k;
    ctx.font = face(500, label); ctx.fillStyle = 'rgb(' + INK + ')'; spaced(route.name, tx, base, label * .08, 'left');
    ctx.font = face(500, tag); ctx.fillStyle = 'rgb(' + TONE[route.what] + ')';
    const above = base - size * .71 + tag * .71;
    spaced(route.what, tx, above, tag * .08, 'left');
    if (route.milestone) {
      const after = tx + width(route.what, tag * .08) + 7 * k;
      ctx.fillStyle = 'rgb(' + INK + ')';
      spaced('· ' + route.milestone.toUpperCase(), after, above, tag * .045, 'left');
    }
  }

  // The lettering of a route, settled once at its resting view. First what is set along the line (the length of the photograph's
  // pipeline): on the straightest stretch that holds it and stands clear of the marks. Then each labelled place: the position round
  // its mark that keeps the label clear of the lines, of the year and name, of the other labels, and of the panel's edges.
  function arrange(route, w, h, k, size, small, s, text) {
    const v = resting(route.key), to = (lat, lon) => { const q = project(lat, lon, v); return [v.cx + v.r * q[0], v.cy + v.r * q[1]]; };
    const drawn = route.lines.map(l => l.samples.map(p => to(p.lat, p.lon))), dots = drawn.flat(), taken = [], plan = {places: {}, title: {}};
    route.lines.forEach((l, li) => {                         // the dashes past an end are in the way too
      if (!l.tail) return; const e = drawn[li][drawn[li].length - 1], b = drawn[li][Math.max(0, drawn[li].length - 9)], ang = Math.atan2(e[1] - b[1], e[0] - b[0]);
      for (let d = 12 * k; d < 52 * k; d += 6 * k) dots.push([e[0] + Math.cos(ang) * d, e[1] + Math.sin(ang) * d]);
    });
    if (fit.head) {                                          // the year and the name at the upper left
      ctx.font = face(700, fit.head.size); const yw = width('0000', fit.head.size * .01);
      ctx.font = face(500, 11.5 * k); taken.push([fit.pad - 6, fit.head.base - fit.head.size, fit.pad + yw + 18 * k + width(route.name, 11.5 * k * .08) + 10, fit.head.base + 10 * k]);
    }
    if (text) {
      ctx.font = face(500, 9.5 * k);
      const need = width(text, 9.5 * k * .1), main = drawn[0], dist = [0];
      for (let i = 1; i < main.length; i++) dist.push(dist[i - 1] + Math.hypot(main[i][0] - main[i - 1][0], main[i][1] - main[i - 1][1]));
      const total = dist[dist.length - 1], ang = main.map((p, i) => { const a = main[Math.max(0, i - 2)], b = main[Math.min(main.length - 1, i + 2)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); });
      const marks = route.lines[0].samples.map((p, i) => (p.at >= 0 && route.lines[0].points[p.at][2] ? dist[i] : -1)).filter(d => d >= 0);
      let best = null;
      for (let c = need / 2 + 14 * k; c <= total - need / 2 - 14 * k; c += 4) {
        let turn = 0, prev = null;
        for (let i = 0; i < main.length; i++) { if (dist[i] < c - need / 2 || dist[i] > c + need / 2) continue; if (prev !== null) turn += Math.abs(Math.atan2(Math.sin(ang[i] - prev), Math.cos(ang[i] - prev))); prev = ang[i]; }
        const room = Math.min(c, total - c, ...marks.map(d => Math.abs(d - c))) - need / 2;
        if (room < 12 * k || turn >= .5) continue;
        const score = turn - .005 * Math.min(room / k, 70);        // straight first, then well clear of the marks
        if (!best || score < best.score) best = {score, c};
      }
      if (best) {
        plan.title = {along: best.c / total};
        for (let d = best.c - need / 2; d <= best.c + need / 2; d += 10 * k) {     // keep the place labels off the lettering
          const i = Math.max(0, dist.findIndex(x => x >= d)), p = main[i], a = ang[i], sign = Math.cos(a) < 0 ? -1 : 1;
          const x = p[0] + sign * Math.sin(a) * 10.5 * k, y = p[1] - sign * Math.cos(a) * 10.5 * k; taken.push([x - 7 * k, y - 7 * k, x + 7 * k, y + 7 * k]);
        }
      }
    }
    ctx.font = face(500, size);
    route.lines.forEach((l, li) => l.points.forEach((p, i) => {
      if (!p[2] || (l.from && i === 0)) return;
      const at = to(p[0], p[1]), note = p[3] && !fit.tight; ctx.font = face(500, size); let wide = width(p[2], size * .08);
      if (note) { ctx.font = face(500, small); wide = Math.max(wide, width(p[3], small * .08)); }
      let best = null;
      for (const mode of ['up', 'down', 'side']) for (const right of [false, true]) {
        const how = {mode, right}, spot = seat(how, at[0], at[1], s, size, k, note), x0 = right ? spot.x - wide : spot.x, box = [x0 - 4, spot.top - 3, x0 + wide + 4, spot.bottom + 3];
        let clear = 1e9;
        for (const d of dots) { if (Math.hypot(d[0] - at[0], d[1] - at[1]) < 9 * k) continue; const dx = Math.max(box[0] - d[0], 0, d[0] - box[2]), dy = Math.max(box[1] - d[1], 0, d[1] - box[3]); clear = Math.min(clear, Math.hypot(dx, dy)); }
        for (const t of taken) { const dx = Math.max(box[0] - t[2], 0, t[0] - box[2]), dy = Math.max(box[1] - t[3], 0, t[1] - box[3]); clear = Math.min(clear, Math.hypot(dx, dy) - 6); }
        clear = Math.min(clear, 26);                                             // past this, clearer is no better
        const out0 = Math.max((fit.compact ? w * .43 : 8) - box[0], 0) + Math.max(box[2] - (w - 8), 0) + Math.max(26 * k - box[1], 0) + Math.max(box[3] - (fit.lower + 22 * k), 0);
        const score = clear - 4 * out0 + (mode === 'up' ? 1 : mode === 'down' ? .5 : 0);
        if (!best || score > best.score) best = {score, mode, right, box};
      }
      plan.places[li + ':' + i] = best; taken.push(best.box);
    }));
    return plan;
  }

  // ---- motion: one timer for everything that moves. It stops when nothing does. ----
  // The camera leaves the last displayed pose and slows to rest at the same endpoint.
  const turn = root.dataset.turn || 'strong';
  function ease(t, interrupted) {
    if (turn === 'current') return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    if (turn === 'strong' && interrupted) return 2 * t - t * t;
    return t + t * t * (1 - t);
  }
  const DRAW = 120, LAY = 400;
  function tick(now) {
    const dt = Math.min(64, now - (last || now)); last = now; let busy = false;
    const route = ROUTES[target];
    if (tween) {                                              // the camera: one easing for position and roll. The radius never changes.
      // The frame timestamp can precede the input that interrupted the turn.
      // Read the clock at drawing time so the first frame includes that work.
      const t = clamp((performance.now() - tween.start) / tween.ms);
      const e = ease(t, tween.interrupted), a = tween.a, b = tween.b, dl = ((b.lon - a.lon + 540) % 360) - 180;
      view.lat = a.lat + (b.lat - a.lat) * e; view.lon = a.lon + dl * e; view.roll = a.roll + (b.roll - a.roll) * e;
      view.cx = a.cx + (b.cx - a.cx) * e; view.cy = a.cy + (b.cy - a.cy) * e; view.r = a.r * Math.pow(b.r / a.r, e);
      if (t >= 1) tween = null;
      else busy = true;
    }
    for (const key in ROUTES) {
      const r = ROUTES[key], want = key === target ? 1 : 0;
      if (Math.abs(want - r.alpha) > .01) { r.alpha += (want - r.alpha) * Math.min(1, dt / (want ? 150 : 110)); busy = true; } else r.alpha = want;
    }
    if (route.grown < 1) {                                    // the line draws on, briefly, as the camera comes to rest
      route.grown = Math.min(1, route.grown + dt / (arriving ? LAY : DRAW));
      if (route.grown >= 1) arriving = false;
      else busy = true;
    }
    draw();
    request = busy ? requestAnimationFrame(tick) : 0; if (!busy) last = 0;
  }
  const wake = () => { if (!request) request = requestAnimationFrame(tick); };
  // The preferred reduced-motion state is visible immediately.
  function settle() {
    if (request) cancelAnimationFrame(request);
    request = last = 0;
    tween = null; arriving = false;
    for (const key in ROUTES) { ROUTES[key].alpha = key === target ? 1 : 0; ROUTES[key].grown = 1; }
    if (fit) Object.assign(view, resting(target));
    draw();
  }
  // A row of the index was selected or left, or the design was switched.
  function labelPanel() {
    const r = ROUTES[target];
    frame.setAttribute('aria-label', r.name + ', ' + r.year + (r.milestone ? ', ' + r.milestone : '') + ', ' + r.what.toLowerCase() + ' pipeline.');
  }
  function select(event) {
    const before = target;
    target = selectedRoute();
    labelPanel();
    if (!started) return;
    if (!frame.clientWidth) { settle(); return; }
    layout(frame.clientWidth, frame.clientHeight);
    if (still.matches) { settle(); return; }
    const route = ROUTES[target];
    if (target !== before) {
      const b = resting(target), dl = Math.abs(((b.lon - view.lon + 540) % 360) - 180), far = Math.hypot(dl * Math.cos(view.lat * RAD), b.lat - view.lat);
      tween = {a: Object.assign({}, view), b, start: event.detail?.timeStamp ?? event.timeStamp,
        interrupted: Boolean(tween), ms: 640 + Math.min(700, far * 8)};
      arriving = false; ROUTES[before].grown = 1;
      route.grown = target !== HOME && DRAW ? 0 : 1;                  // back at rest the photograph's pipeline is simply there
    } else {
      if (arriving && target !== HOME) arriving = false;
    }
    wake();
  }
  document.addEventListener('home-preview', select);
  new ResizeObserver(() => {
    if (!frame.clientWidth) { if (started && request) settle(); }
    else if (!started) begin();
    else if (!request) draw();
  }).observe(frame);
  still.addEventListener('change', settle);
  function begin() {
    started = true;
    target = selectedRoute();
    labelPanel();
    layout(frame.clientWidth, frame.clientHeight); Object.assign(view, resting(target));
    for (const key in ROUTES) ROUTES[key].alpha = key === target ? 1 : 0;
    if (still.matches || target !== HOME) { settle(); return; }
    ROUTES[HOME].grown = LAY ? 0 : 1; arriving = Boolean(LAY); wake();          // on arrival the photograph's pipeline is laid from the gas field to the border, once
  }
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => { if (frame.clientWidth && !started) begin(); else if (started) { fit = null; draw(); } });
})();
