// Both chapter sliders use the same gesture. Each page supplies its own scale,
// resting value and path, and redraws its axes only when the layout or state changes.
(() => {
  const svg = document.getElementById('svg');
  const hint = svg.sliderHint;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const chapter = window.frameElement ? parent : null;
  let frame = 0, held = false, visible = !('IntersectionObserver' in window);

  function move(value) {
    hint.value = value;
    const line = document.getElementById('hint-line');
    if (!line) return;
    const position = hint.x(value);
    line.setAttribute('x2', position);
    document.getElementById('hint-mark').setAttribute('x', position - 6.5);
  }
  function tick(now) {
    move(hint.at(now % 3200 / 3200 * Math.PI * 2));
    frame = requestAnimationFrame(tick);
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function sync() {
    stop();
    if (held || !document.getElementById('hint-line')) return;
    if (motion.matches || chapter?.Edition?.reduced()) move(hint.rest);
    else if (visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    }).observe(svg);
  }
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  chapter?.document.addEventListener('edition:motionchange', sync);
  document.getElementById('guess').addEventListener('input', stop);
  const again = document.getElementById('again');
  const status = document.querySelector('[role=status]');
  function shown(event) {
    stop();
    // Programmatic state restoration must not pull focus into an offscreen frame.
    if (!event.isTrusted) return;
    again.focus();
    const you = document.getElementById('you');
    status.textContent = document.querySelector('#reads h3').textContent + (you.hidden ? '' : ' ' + you.textContent);
  }
  document.getElementById('show').addEventListener('click', shown);
  document.getElementById('skip').addEventListener('click', shown);
  again.addEventListener('click', event => {
    held = false;
    sync();
    status.textContent = '';
    if (event.isTrusted) document.querySelector('[data-q][aria-checked=true], #guess').focus();
  });
  window.__hold = value => { held = true; stop(); move(value); };
  sync();
})();

(() => {
  const q=s=>document.querySelector(s), get=()=>({assetFifth:Number(q('[data-q][aria-checked=true]')?.dataset.q ?? 0)+1,guess:Number(q('#guess').value),revealed:!q('#reads').hidden});
  let applying=false;
  function tell(){
    parent.postMessage({type:'research-exercise',control:get(),height:Math.ceil(document.body.getBoundingClientRect().height+20)},'*');
  }
  addEventListener('message',e=>{
    if(e.source!==parent||e.data?.type!=='research-exercise-set')return;
    applying=true;
    const c=e.data.control||{},again=q('#again');
    if(!again.hidden)again.click();
    if(c.assetFifth!==undefined)q('[data-q="'+(Number(c.assetFifth)-1)+'"]')?.click();
    if(Number.isFinite(Number(c.guess))&&c.guess!=null){q('#guess').value=c.guess;q('#guess').dispatchEvent(new Event('input',{bubbles:true}));}
    if(c.revealed)q('#skip').click();
    applying=false;tell();
  });
  for(const name of ['click','input','change'])document.addEventListener(name,()=>{if(!applying)requestAnimationFrame(tell)});
  const ro=new ResizeObserver(()=>requestAnimationFrame(tell));ro.observe(document.querySelector('.ex'));
  document.fonts.ready.then(tell);addEventListener('load',tell);
})();
