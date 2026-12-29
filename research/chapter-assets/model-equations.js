/* Directions in the models on pp. 81–83 and 118–120. Tracing leaves the existing
   odds illustration, slider values and movable firm unchanged. */
for (const block of document.querySelectorAll('.model-equation')) {
  const effect = block.querySelector('.trace-effect');
  const exposure = block.querySelector('.orr');
  const directions = {
    omega: {Pr: 'down'},
    b: {omega: 'up', Pr: 'down'},
    c: {omega: 'down', Pr: 'up'},
    e: {b: 'up', omega: 'up', Pr: 'down'},
    E: {c: 'down', omega: 'up', Pr: 'down'},
    psi: {c: 'up', omega: 'down', Pr: 'up'},
    r: {boundary: 'down'},
    q: {boundary: 'down'},
    k0: {boundary: 'up'},
    k1: {boundary: 'up'}
  };

  const trace = window.ResearchTrace(block, key => {
    block.dataset.tracing = key || '';
    for (const item of block.querySelectorAll('[data-word], [data-expression], [data-pick]:not(button)')) {
      const name = item.dataset.word || item.dataset.expression || item.dataset.pick;
      item.classList.toggle('traced', name === key);
    }
    // The closed form divides by exposure. At r = 0 there is no threshold to move.
    const zero = exposure && exposure.textContent && Number(exposure.textContent) === 0;
    const arrows = !zero && directions[key];
    block.querySelectorAll('[data-direction]').forEach(item => delete item.dataset.direction);
    if (arrows) {
      for (const [name, direction] of Object.entries(arrows)) {
        block.querySelector('.equation-lines [data-pick="' + name + '"]').dataset.direction = direction;
      }
    }
    const row = block.querySelector('button.lit[data-pick]');
    let text = row?.dataset.effect || '';
    if (zero && text) text = 'At zero exposure the firm has no loss to recover.';
    if (effect.textContent === text) return;
    if (!text || zero) {
      effect.textContent = text;
    } else {
      const term = document.createElement('span');
      term.dataset.word = key;
      term.className = 'traced';
      term.textContent = row.dataset.term;
      const [before, after] = text.split(row.dataset.term);
      effect.replaceChildren(before, term, after);
    }
  });

  // A click on a symbol in a slider label should trace it. The rest of the label focuses the slider.
  block.querySelectorAll('label [data-pick]').forEach(token => {
    token.addEventListener('click', event => event.preventDefault());
  });
  if (exposure) {
    new MutationObserver(() => { if (trace.key) trace.refresh(); }).observe(exposure, {childList: true});
  }
}
