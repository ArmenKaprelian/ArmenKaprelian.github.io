(() => {
'use strict';
/* A teaching example. Each row is computed from a pair of option values, never from a prior selection. */
function illustrate(block, region, key) {
  const start = [90,100]; // Outside, inside
  const choice = {
    S: [[90,115], 'State support raises the value of staying at a cost to the state. The value of exit stays the same.'],
    E: [[90,115], 'The disclosure entitlement raises the value of staying. The value of exit stays the same.'],
    D: [[60,85], 'Designation leaves the owner worse off either way. The model assumes exit loses more value, so the state can demand more.']
  }[key];
  block.classList.toggle('show-example', !!choice);
  region.replaceChildren();
  if (!choice) return;
  const [after, explanation]=choice;
  const gap = ([out,inside]) => inside-out;
  const change=document.createElement('div');
  change.className='trace-context';
  const name={S:'State support',E:'disclosure entitlement',D:'Designation'}[key];
  const [before,tail]=explanation.split(name);
  const term=document.createElement('span');
  term.dataset.word=key;
  term.textContent=name;
  change.append(before,term,tail);
  const figure = document.createElement('div');
  figure.className='ranges';
  figure.setAttribute('role','img');
  const describe = pair => 'outside value '+pair[0]+', inside value '+pair[1]+', gap '+gap(pair)+'.';
  figure.setAttribute('aria-label','Illustrative values. Before, '+describe(start)+' With '+key+', '+describe(after));
  const span=(text,cls)=>{
    const node=document.createElement('span');
    node.textContent=text;
    node.className=cls;
    return node;
  };
  const legend = span('', 'ex-head endpoint-key');
  legend.append(span('Outside', 'outside'), span('Inside', 'inside'));
  figure.append(span('Illustrative','ex-head'), legend, span('Gap','ex-head'));
  // Shared domain [60,115] in both rows and all three scenarios. The endpoint labels sit outside it.
  const limits=pair=>({left:(pair[0]-60)/55*100+'%',right:(115-pair[1])/55*100+'%'});
  function interval(pair,label,active){
    const plot=span('','range-plot');
    const segment=span('','range-segment');
    const ends=[span(pair[0],'outside'),span(pair[1],'inside')];
    segment.append(...ends);
    Object.assign(segment.style,limits(pair));
    plot.append(segment);
    if(active) plot.classList.add('range-after');
    figure.append(span(label,'case'),plot,span(gap(pair),active?'gap range-after':'gap'));
    return {segment,ends};
  }
  interval(start,'Before',false);
  const {segment,ends}=interval(after,'With '+key,true);
  const footer=span('The gap is the maximum cost the owner would bear to comply.','range-note');
  region.append(change,figure,footer);
  if (!window.Edition.reduced() && segment.animate) {
    // The second interval moves from the common starting values. Print only its final endpoint labels.
    segment.animate([limits(start), limits(after)], {duration:300,easing:'ease-out'});
    ends.forEach(label => label.animate([{opacity:0},{opacity:0,offset:.75},{opacity:1}], {duration:300}));
  }
}
document.addEventListener('edition:motionchange', () => {
  if (window.Edition.reduced()) document.querySelectorAll('.ranges').forEach(el =>
    el.getAnimations({subtree:true}).forEach(a=>a.finish()));
});

/* The legend owns the accessible controls. Mathematical symbols are alternate pointer targets. */
for (const block of document.querySelectorAll('.symbol-trace')) {
  const rows = [...block.querySelectorAll('button[data-pick]')];
  const effects = block.querySelector('.trace-effect');
  const tree = block.querySelector(':scope > svg');
  const all = selector => [...block.querySelectorAll(selector)];
  const svg = (root, tag, attrs) => {
    const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) element.setAttribute(k, v);
    root.append(element);
    return element;
  };
  const mark = (root, d) => svg(root, 'path', {class:'indicator', d});
  const remove = selector => all(selector).forEach(node => node.remove());
  const box = node => node.getBBox();

  const owner = block.classList.contains('illustrated');
  const sender = block.classList.contains('sender-model');

  // Keep the constraint together below the objective when space is tight.
  function wrapSender(math) {
    const constraint = math.querySelector('[data-value="micro"]');
    if ((block.clientWidth < 570) === constraint.hasAttribute('transform')) return;
    if (block.clientWidth < 570) {
      math.setAttribute('viewBox', '0 0 118 52');
      constraint.setAttribute('transform', 'translate(' + (1-box(constraint).x) + ' 30)');
    } else {
      math.setAttribute('viewBox', '0 0 218.321 21.482');
      constraint.removeAttribute('transform');
    }
  }

  function aim() {
    remove('rect[data-pick]');
    for (const math of all('.trace-math')) {
      if (sender) wrapSender(math);
      if (!math.getBoundingClientRect().width) continue;
      const selector = owner ? '[data-value], [data-token="S"], [data-token="E"], [data-token="D"]'
                             : '[data-value], [data-token]';
      for (const item of math.querySelectorAll(selector)) {
        const {x,y,width,height} = box(item);
        const key = item.dataset.value || item.dataset.token;
        const area = svg(math, 'rect', {x:x-.7, y:y-1.2, width:width+1.4, height:height+2.4,
          fill:'transparent', 'data-pick':key});
        const group = item.closest('[transform]');
        if (group) area.setAttribute('transform',group.getAttribute('transform'));
      }
    }
  }

  function corners(text) {
    const {x,y,width,height} = box(text);
    const l=x-4, r=x+width+4, t=y-1, b=y+height+1;
    mark(text.closest("text")?.parentNode || text.ownerSVGElement, 'M'+l+' '+(t+6)+'v-6h6 M'+(r-6)+' '+t+'h6v6 M'+l+' '+(b-6)+'v6h6 M'+(r-6)+' '+b+'h6v-6');
  }

  function arrow(value, down, longer, right) {
    const {x,y,width,height} = box(value);
    const cx = right ? x+width+5 : x-5;
    const cy = owner ? value.ownerSVGElement.viewBox.baseVal.height / 2 : y + height / 2;
    const half = (longer ? 5.5 : 3.4) * (down ? 1 : -1);
    const wing = down ? -2.1 : 2.1;
    mark(value.parentNode,'M'+cx+' '+(cy-half)+'v'+(2*half)+'m-2.1 '+wing+'l2.1 '+(-wing)+'l2.1 '+wing);
  }

  function show(key, redraw) {
    remove('.indicator, .trace-corners');
    all('g.lit').forEach(el => el.classList.remove('lit'));
    if (redraw) aim();
    if (!redraw) {
      if (owner) illustrate(block, effects, key);
      else {
        const effect = rows.find(r => r.dataset.pick === key)?.dataset.effect || '';
        effects.textContent = effect;
        block.classList.toggle('with-effect', !!effect);
      }
    }
    if (!key) return;
    for (const word of all('[data-word="'+key+'"]')) {
      if (word instanceof SVGElement) {
        if (word.getBoundingClientRect().width) corners(word);
      } else {
        // Match the line fragments without changing the inline boxes or their wrapping.
        const frame = block.getBoundingClientRect();
        const scale = block.currentCSSZoom || frame.width / block.offsetWidth;
        for (const box of word.getClientRects()) {
          if (!box.width) continue;
          const tick=document.createElement('i');
          tick.className='trace-corners';
          tick.setAttribute('aria-hidden','true');
          Object.assign(tick.style, {left:(box.left-frame.left)/scale-4+'px',top:(box.top-frame.top)/scale-1+'px',
            width:box.width/scale+8+'px',height:box.height/scale+2+'px'});
          block.append(tick);
        }
      }
    }
    const branch=tree?.querySelector('[data-branch="'+key+'"]');
    if (branch && tree.getBoundingClientRect().width) {
      // Keep the tree’s original solid/dashed stroke visible alongside the trace.
      const {x1,x2,y1,y2}=branch, sign=key==='in' ? 1 : -1;
      const path=mark(tree,'M'+(x1.baseVal.value+sign*3)+' '+(y1.baseVal.value+5)+
        'L'+(x2.baseVal.value+sign*3)+' '+(y2.baseVal.value+5));
      if (branch.hasAttribute('stroke-dasharray')) path.setAttribute('stroke-dasharray',branch.getAttribute('stroke-dasharray'));
    }

    // The axis and bank drawings keep their original stroke and dash patterns.
    const axis = block.querySelector('[data-axis="'+key+'"]');
    if (axis && axis.getBoundingClientRect().width) {
      const horizontal = key === 'share';
      const x = axis.x1.baseVal.value - (horizontal ? 0 : 4);
      const y = axis.y1.baseVal.value + (horizontal ? 4 : 0);
      mark(tree, 'M'+x+' '+y+(horizontal ? 'H'+axis.x2.baseVal.value : 'V'+axis.y2.baseVal.value));
    }
    const banks = block.querySelector('[data-bank="'+key+'"]');
    if (banks && banks.getBoundingClientRect().width) {
      for (const square of banks.querySelectorAll('rect')) {
        const {x,y,width,height}=box(square);
        mark(square.parentNode, 'M'+(x-2)+' '+(y-2)+'h'+(width+4)+'v'+(height+4)+'h-'+(width+4)+'Z');
      }
    }
    if (owner) traceOwner(key);
    else traceEquation(key);
  }

  function underline(item) {
    item.classList.add('lit');
    const {x,y,width,height} = box(item);
    const bottom = owner ? item.ownerSVGElement.viewBox.baseVal.height - .2 : y+height+1.1;
    mark(item.hasAttribute('transform') ? item : item.parentNode,'M'+x+' '+bottom+'h'+width);
  }

  function traceOwner(key) {
    for (const value of all('[data-value]')) {
      if (!value.getBoundingClientRect().width) continue;
      const inside = value.dataset.value === 'in';
      const item = value.dataset.value === key ? value : value.querySelector('[data-token="'+key+'"]');
      if (item) underline(item);
      if (key === 'D' || (inside && (key === 'E' || key === 'S'))) arrow(value,key==='D',!inside,!inside);
    }
  }

  function traceEquation(key) {
    for (const el of all('[data-token="'+key+'"], [data-value="'+key+'"]')) underline(el);
    if (sender && (key === 'offered' || key === 'threatened')) {
      const terms = all('[data-token="payoff"]');
      if (key === 'offered') arrow(terms[0],false,false,false);
      else {
        const term = block.querySelector('[data-value="micro"]');
        const {x,y,width,height} = box(term);
        mark(term, 'M'+(x+width+4)+' '+(y+height/2-3.4)+'v6.8m-2.1 -2.1l2.1 2.1l2.1 -2.1');
      }
    }
    if (!sender && (key === 'share' || key === 'sigma')) {
      arrow(block.querySelector('[data-token="loss"]'),key==='sigma',false,false);
    }
  }

  window.ResearchTrace(block, show);
}
})();
