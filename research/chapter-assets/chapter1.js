/* Chapter 1, Geoeconomics: the exercise beside the participation constraint. One question and a menu of answers.
   A wrong answer gets one line and stays in the menu, marked. The right answer shows the second branch of the tree,
   Equation 1.3, the rest of the line under the drawing, and the case. No library. */
(function () {
  'use strict';
  var sec = document.getElementById('threat'), ex = sec && sec.querySelector('.lk');
  if (!ex) return;
  var data = JSON.parse(document.getElementById('lk-data').textContent);
  var btn = ex.querySelector('.lk-btn'), lab = btn.querySelector('.lab'), list = ex.querySelector('.lk-list');
  var opts = [].slice.call(list.querySelectorAll('[role=option]'));
  var say = sec.querySelector('.lk-say'), skip = ex.querySelector('.lk-skip'), done = false;

  function live() { return opts.filter(function (o) { return !o.classList.contains('wrong'); }); }
  function open() { if (done) return; list.hidden = false; btn.setAttribute('aria-expanded', 'true'); var f = live()[0]; if (f) f.focus(); }
  function close(back) { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); if (back) btn.focus(); }
  function pick(i) {
    var a = data[i], o = opts[i];
    if (done || o.classList.contains('wrong')) return;
    say.innerHTML = a.say;
    if (a.right) {
      done = true; ex.classList.add('done'); sec.classList.add('revealed');
      var tree = sec.querySelector('svg[data-revealed-label]');
      tree.setAttribute('aria-label', tree.dataset.revealedLabel);
      // The full text includes the second branch. Expose it only with the drawing.
      tree.setAttribute('aria-describedby', 'target-choices');
      o.setAttribute('aria-selected', 'true'); lab.textContent = a.term; btn.setAttribute('aria-disabled', 'true');
    } else {
      o.classList.add('wrong'); o.setAttribute('aria-disabled', 'true'); lab.textContent = 'Choose again';
    }
    close(true);
  }
  btn.addEventListener('click', function () { if (list.hidden) open(); else close(true); });
  btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); open(); } });
  opts.forEach(function (o, i) {
    o.addEventListener('click', function () { pick(i); });
    o.addEventListener('keydown', function (e) {
      var l = live(), k = l.indexOf(o);
      if (e.key === 'ArrowDown') { e.preventDefault(); l[(k + 1) % l.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); l[(k - 1 + l.length) % l.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); l[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); l[l.length - 1].focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i); }
      else if (e.key === 'Escape') { e.preventDefault(); close(true); }
      else if (e.key === 'Tab') { close(false); }
    });
  });
  document.addEventListener('click', function (e) { if (!list.hidden && !ex.querySelector('.lk-menu').contains(e.target)) close(false); });
  skip.addEventListener('click', function () { for (var i = 0; i < data.length; i++) if (data[i].right) pick(i); });
})();

/* The note of a timeline's event: the source the event opens. It stands beside the event, over an event that is above
   the axis and under one that is below it, in the first available position that stays in the window and covers no dot, bar,
   or lettering of the timeline. The Research pages' own note (core.js) serves the links in the text. */
(function () {
  'use strict';
  if (!document.querySelector('.talkfig svg a.ev[data-src]')) return;
  var note = document.createElement('div'), cur = null, timer;
  note.id = 'ev-source'; note.className = 'ed-note'; note.setAttribute('role', 'tooltip'); note.hidden = true;
  document.body.appendChild(note);
  function at(t) { return t && t.closest ? t.closest('.talkfig svg a.ev[data-src]') : null; }
  function hide() { clearTimeout(timer); note.hidden = true; if (cur) cur.removeAttribute('aria-describedby'); cur = null; }
  function show(el) {
    clearTimeout(timer);
    if (cur && cur !== el) cur.removeAttribute('aria-describedby');
    note.textContent = el.getAttribute('data-src'); note.hidden = false;
    var svg = el.ownerSVGElement, r = (el.querySelector('.hit') || el).getBoundingClientRect();
    var w = note.offsetWidth, h = note.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var axis = svg.querySelector('line').getBoundingClientRect();
    var rest = [].filter.call(svg.querySelectorAll('circle, line[stroke-width="7"], text'), function (m) { return !el.contains(m); }).map(function (m) { return m.getBoundingClientRect(); });
    var over = r.top + r.height / 2 < axis.top, ys = over ? [r.top - h - 6, r.bottom + 6] : [r.bottom + 6, r.top - h - 6];
    var xs = [r.left, r.right - w, r.left + r.width / 2 - w / 2], x = xs[0], y = ys[0], found = false, places = [];
    ys.forEach(function (b) { xs.forEach(function (a) { places.push([a, b]); }); });
    [r.top, r.bottom - h].forEach(function (b) { places.push([r.left - w - 8, b]); places.push([r.right + 8, b]); });      // then beside it
    // In a crowded timeline, let the note extend farther left or right while keeping it aligned with the event.
    ys.forEach(function (b) { places.push([r.left + 24 - w, b]); places.push([r.right - 24, b]); });
    for (var i = 0; i < places.length && !found; i++) {
      var a = places[i][0], b = places[i][1];
      if (a < 8 || a + w > vw - 8 || b < 8 || b + h > vh - 8) continue;
      if (rest.some(function (m) { return m.width > 0 && m.left < a + w + 2 && m.right > a - 2 && m.top < b + h + 2 && m.bottom > b - 2; })) continue;
      x = a; y = b; found = true;
    }
    if (!found) { x = Math.min(Math.max(8, x), Math.max(8, vw - w - 8)); y = Math.min(Math.max(8, y), Math.max(8, vh - h - 8)); }
    note.style.left = Math.round(x + window.scrollX) + 'px'; note.style.top = Math.round(y + window.scrollY) + 'px';
    el.setAttribute('aria-describedby', note.id); cur = el;
  }
  document.addEventListener('pointerover', function (e) { var n = at(e.target); if (n && e.pointerType !== 'touch') show(n); });
  function leave(e) {
    if (!cur || e.pointerType === 'touch' || cur === document.activeElement ||
        cur.contains(e.relatedTarget) || note.contains(e.relatedTarget)) return;
    clearTimeout(timer);
    timer = setTimeout(hide, 180);
  }
  document.addEventListener('pointerout', function (e) { if (cur && at(e.target) === cur) leave(e); });
  note.addEventListener('pointerenter', function () { clearTimeout(timer); });
  note.addEventListener('pointerleave', leave);
  document.addEventListener('focusin', function (e) { var n = at(e.target); if (n) show(n); });
  document.addEventListener('focusout', function (e) { if (at(e.target) === cur) hide(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('resize', hide);
})();
