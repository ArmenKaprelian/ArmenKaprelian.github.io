/* One active symbol per model. The legend is keyboard accessible, while the
   equation and diagram are alternate pointer targets. Read the visible rows
   on demand so a hidden exercise answer cannot become a trace target. */
window.ResearchTrace = function (block, draw) {
  'use strict';
  let active = null, pinned = null;
  const rows = () => Array.from(block.querySelectorAll('button[data-pick]'));
  const target = node => node?.closest?.('[data-pick]')?.dataset.pick || null;
  const available = row => !row.disabled && row.getClientRects().length &&
    getComputedStyle(row).visibility === 'visible';
  function show(key, redraw = false) {
    const legend = rows();
    if (key && !legend.some(row => row.dataset.pick === key && available(row))) {
      key = pinned = null;
    }
    legend.forEach(row => {
      row.setAttribute('aria-pressed', String(row.dataset.pick === pinned));
      row.classList.toggle('lit', row.dataset.pick === key);
    });
    if (redraw || key !== active) {
      const repeat = key === active;
      active = key;
      draw(key, repeat);
    }
  }
  function clear() { pinned = null; show(null); }
  function refresh() { show(active, true); }
  block.addEventListener('pointerover', event => {
    if (event.pointerType !== 'touch' && !pinned) show(target(event.target));
  });
  block.addEventListener('pointerleave', () => { if (!pinned) show(null); });
  block.addEventListener('click', event => {
    const key = target(event.target);
    pinned = key === pinned ? null : key;
    show(pinned);
  });
  block.addEventListener('focusin', event => {
    if (!pinned && event.target.matches(':focus-visible')) show(target(event.target));
  });
  block.addEventListener('focusout', () => { if (!pinned) show(null); });
  block.addEventListener('keydown', event => {
    const delta = {ArrowLeft:-1, ArrowUp:-1, ArrowDown:1, ArrowRight:1}[event.key];
    if (!delta || !event.target.matches('button[data-pick]')) return;
    const legend = rows().filter(available);
    const index = legend.indexOf(event.target);
    if (index < 0) return;
    event.preventDefault();
    legend[(index + delta + legend.length) % legend.length].focus();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') clear(); });
  document.addEventListener('pointerdown', event => {
    if (pinned && !block.contains(event.target)) clear();
  });
  new ResizeObserver(() => requestAnimationFrame(refresh)).observe(block);
  document.fonts.ready.then(refresh);
  refresh();
  return {refresh, clear, get key() { return active; }};
};
