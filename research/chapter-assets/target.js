/* Equation 1.1 and, only after the exercise, Equation 1.3. Each group in a
   formula corresponds to a symbol tagged before TeX rendered the equation. */
(function () {
  'use strict';
  const block = document.querySelector('#threat .target-choice');
  if (!block) return;
  const section = block.closest('section');
  const effect = block.querySelector('.target-effect');
  const tree = block.querySelector(':scope > svg');
  const all = selector => Array.from(block.querySelectorAll(selector));
  const visible = node => node.getBoundingClientRect().width && getComputedStyle(node).visibility === 'visible';
  const path = (svg, d) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    node.setAttribute('class', 'target-mark');
    node.setAttribute('d', d);
    svg.appendChild(node);
    return node;
  };

  // Include the space between the strokes in each symbol’s pointer target.
  // Keep the original ink bounds, so the underline stays close to the symbol.
  const ink = new WeakMap();
  function addTargets() {
    for (const item of all('.target-math g[data-pick]')) {
      if (ink.has(item) || !visible(item)) continue;
      const b = item.getBBox();
      ink.set(item, b);
      const hit = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      hit.setAttribute('x', b.x - .7);
      hit.setAttribute('y', -1);
      hit.setAttribute('width', b.width + 1.4);
      hit.setAttribute('height', item.ownerSVGElement.viewBox.baseVal.height + 2);
      hit.setAttribute('fill', 'transparent');
      item.appendChild(hit);
    }
  }

  function corners(word) {
    const frame = block.getBoundingClientRect();
    const scale = block.currentCSSZoom || frame.width / block.offsetWidth;
    for (const r of word.getClientRects()) {
      if (!r.width) continue;
      const tick = document.createElement('i');
      tick.className = 'trace-corners';
      tick.setAttribute('aria-hidden', 'true');
      Object.assign(tick.style, {
        left: (r.left - frame.left) / scale - 6 + 'px', top: (r.top - frame.top) / scale - 1 + 'px',
        width: r.width / scale + 12 + 'px', height: r.height / scale + 2 + 'px'
      });
      block.appendChild(tick);
    }
  }

  function arrow(math, side, direction) {
    if (!math || !visible(math)) return;
    const box = math.viewBox.baseVal;
    const x = side === 'left' ? -4 : box.width + 4;
    const center = box.height / (math.classList.contains('target-condition') ? 3 : 2);
    const sign = direction === 'up' ? -1 : 1;
    path(math, 'M'+x+' '+(center-3.6*sign)+'v'+7.2*sign+'m-2 '+(-2*sign)+'l2 '+(2*sign)+'l2 '+(-2*sign));
  }

  function draw(key, redraw) {
    if (redraw) addTargets();
    all('.target-mark, .trace-corners').forEach(node => node.remove());
    all('.target-math .lit, .tf .lit').forEach(node => node.classList.remove('lit'));
    const text = block.querySelector('button.lit')?.dataset.effect || '';
    if (effect.textContent !== text) effect.textContent = text;
    if (!key) return;
    const picked = '[data-pick="'+key+'"]';
    for (const item of all('.target-math g'+picked)) {
      if (!visible(item)) continue;
      const b = ink.get(item) || item.getBBox(), math = item.ownerSVGElement;
      item.classList.add('lit');
      path(math, 'M'+(b.x-.4)+' '+(b.y+b.height+1.55)+'h'+(b.width+.8));
    }
    all('.tf '+picked).forEach(el => el.classList.add('lit'));
    all('[data-term="'+key+'"]').filter(visible).forEach(corners);
    for (const arm of all('[data-arm="'+key+'"]').filter(visible)) {
      const {x1,y1,x2,y2} = arm;
      const mark = path(tree, 'M'+x1.baseVal.value+' '+(y1.baseVal.value+6)+'L'+x2.baseVal.value+' '+(y2.baseVal.value+6));
      if (arm.hasAttribute('stroke-dasharray')) mark.setAttribute('stroke-dasharray',arm.getAttribute('stroke-dasharray'));
    }
    // An improvement in the offer and a worsening of the threat both widen the gap.
    if (key === 'offer' || key === 'threat') {
      const offered = key === 'offer';
      const side = offered ? 'left' : 'right', direction = offered ? 'up' : 'down';
      arrow(block.querySelector('.target-condition'), side, direction);
      arrow(block.querySelector('.target-power'), 'right', 'up');
      for (const token of tree.querySelectorAll(picked)) arrow(token.ownerSVGElement, side, direction);
    } else if (key === 'chance') {
      // A fall in the probability of enforcement raises the expected value of refusal.
      arrow(block.querySelector('button.lit svg'), 'right', 'down');
      arrow(block.querySelector('.target-mixture'), 'right', 'up');
    }
  }

  const trace = window.ResearchTrace(block, draw);
  const reveal = new MutationObserver(() => {
    if (section.classList.contains('revealed')) {
      trace.refresh();
      reveal.disconnect();
    }
  });
  reveal.observe(section, {attributes:true, attributeFilter:['class']});
})();
