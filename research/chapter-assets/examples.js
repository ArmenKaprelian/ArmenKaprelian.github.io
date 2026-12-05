// Connect a dated example to the corresponding industry in the native scatter.
(() => {
  const section = document.getElementById('industries');
  const figure = section.querySelector('[data-fig="a2"]');
  const panel = document.getElementById('industry-example-values');
  const status = panel.querySelector('[role="status"]');
  const buttons = [...section.querySelectorAll('button[data-industry]')];
  let pinned = null;
  let active = null;
  let revision = 0;

  const percent = n => (n < 0 ? '−' : '+') + Math.abs(n).toFixed(1) + '%';
  const updatePressed = () => buttons.forEach(b => b.setAttribute('aria-pressed', String(b === pinned)));

  async function show(button) {
    const request = ++revision;
    active = button;
    if (!button) {
      panel.hidden = true;
      status.textContent = '';
      figure.__api?.selectIndustry(null);
      return;
    }
    if (!figure.__api) await window.__edition.mountVisibleSection(section);
    if (request !== revision) return;
    // The paragraph describes the 2021–2024 sales replacement axes.
    if (figure.querySelector('[data-v=w2021]').getAttribute('aria-checked') !== 'true') {
      figure.compareWindow?.(false);
      figure.querySelector('[data-v=w2021]').click();
    }
    if (figure.querySelector('[data-v=match]').getAttribute('aria-checked') !== 'true') {
      figure.querySelector('[data-v=match]').click();
    }
    const industry = figure.__api.selectIndustry(button.dataset.industry);
    if (!industry) return;
    panel.hidden = false;
    status.textContent = industry.name + ' (' + industry.code + '). Changes in recorded real sales as a share of the industry’s 2021 sales: foreign or joint ' + percent(industry.foreignChange) + ', all other firms ' + percent(industry.otherChange) + '.';
  }

  function reset(keepChartSelection = false) {
    pinned = null;
    updatePressed();
    if (keepChartSelection) {
      ++revision; active = null; panel.hidden = true; status.textContent = "";
    } else show(null);
  }
  for (const button of buttons) {
    button.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(button); });
    button.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse') show(button === document.activeElement ? button : pinned);
    });
    button.addEventListener('focus', () => show(button));
    button.addEventListener('blur', e => {
      if (panel.contains(e.relatedTarget)) return;
      show(pinned);
    });
    button.addEventListener('click', () => {
      pinned = pinned === button ? null : button;
      updatePressed();
      show(pinned);
    });
  }
  panel.querySelector('a').addEventListener('click', e => {
    e.preventDefault();
    const plot = figure.querySelector('.plot');
    plot.scrollIntoView({block:'center', behavior:'instant'});
    plot.querySelector('[role="slider"]')?.focus({preventScroll:true});
  });
  // Manual chart inspection or a changed comparison dismisses the prose selection.
  const plot = figure.querySelector('.plot');
  for (const event of ['pointerdown','pointermove','keydown']) {
    plot.addEventListener(event, () => { if (active || pinned) reset(true); }, {capture:true});
  }
  figure.addEventListener('pointerdown', e => { if (e.target.closest('button') && (active || pinned)) reset(); }, {capture:true});
  figure.addEventListener('keydown', e => { if (e.target.closest('button') && (active || pinned)) reset(); }, {capture:true});
  section.addEventListener('keydown', e => { if (e.key === 'Escape' && (active || pinned)) reset(); });
})();
