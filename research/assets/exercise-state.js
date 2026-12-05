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
