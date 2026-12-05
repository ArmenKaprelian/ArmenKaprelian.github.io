(() => {
  for(const fig of document.querySelectorAll('figure[data-fig="a1"],figure[data-fig="a2"],figure[data-fig="a4"]')){
    const first=fig.querySelector('[data-set=w][data-v=w2021]'),early=fig.querySelector('[data-set=w][data-v=w2015]');
    if(!early||!first)continue;
    const row=early.closest('.ctl')||early.parentNode;
    const bar=document.createElement('div');bar.className='ctl';
    const b=document.createElement('button');b.type='button';b.className='btn hold-compare';b.textContent='Hold for 2015 to 2018';b.setAttribute('aria-pressed','false');
    const status=document.createElement('span');status.className='held-status';status.textContent='2021 to 2024';
    row.after(bar);bar.append(b,status);row.hidden=true;
    let active=false;
    function mode(on){
      if(on===active)return;active=on;
      for(const n of fig.querySelectorAll('.comparison-origin'))n.remove();
      if(on&&fig.dataset.fig==='a2'){
        const mark=fig.querySelector('.plot svg circle[fill-opacity]');
        if(mark){const old=mark.parentNode.cloneNode(true);old.classList.add('comparison-origin');mark.parentNode.before(old);}
      }
      const previous=on&&fig.dataset.fig==='a1'?[...fig.querySelectorAll('.track .bar')].map(m=>[m.parentNode,m.cloneNode(true)]):[];
      (on?early:first).click();
      for(const [track,old] of previous){
        old.className='comparison-origin';
        Object.assign(old.style,{position:'absolute',height:'3px',bottom:'-2px',backgroundColor:'#9396a1'});
        track.append(old);
      }
      b.setAttribute('aria-pressed',String(on));status.textContent=on?'2015 to 2018 · earlier window':'2021 to 2024';
      document.dispatchEvent(new Event('research-control'));
    }
    b.addEventListener('pointerdown',e=>{if(e.button===0){b.setPointerCapture(e.pointerId);mode(true)}});
    for(const name of ['pointerup','pointercancel','lostpointercapture','blur'])b.addEventListener(name,()=>mode(false));
    b.addEventListener('keydown',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)mode(true)}});
    b.addEventListener('keyup',e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();mode(false)}});
    fig.compareWindow=mode;
  }
  for(const frame of document.querySelectorAll('.exercise-frame')){
    addEventListener('message',ev=>{
      if(ev.source!==frame.contentWindow||ev.data?.type!=='research-exercise')return;
      if(ev.data.height>50)frame.style.height=ev.data.height+'px';
      const state=JSON.stringify(ev.data.control);
      if(frame.dataset.state!==state){frame.dataset.state=state;document.dispatchEvent(new CustomEvent('research-exercise-change',{detail:frame}));}
    });
  }
  const scatter=document.querySelector('[data-fig="a2"]');
  if(scatter){
    function focusMark(c){
      const marks=[...scatter.querySelectorAll('.plot circle[fill-opacity]')];
      for(const m of marks)m.style.opacity=c&&m!==c?'.55':'';
    }
    const plot=scatter.querySelector('.plot');
    plot.addEventListener('click',e=>{
      const marks=[...plot.querySelectorAll('circle[fill-opacity]')];
      let nearest=Infinity,pick=null;
      for(const m of marks){const r=m.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),p=dx*dx+dy*dy;if(p<nearest){nearest=p;pick=m;}}
      focusMark(pick&&nearest<144?pick:null);
    });
    plot.addEventListener('keydown',e=>{if(e.key==='Escape')focusMark(null)});
  }
})();

(() => {
  // Link a reported estimate to its own native row, including the saved interval.
  const bind=(section,figure,groups,view)=>{
    const sec=document.querySelector('section#'+section);
    if(!sec)return;
    const fig=sec.querySelector('[data-fig="'+figure+'"]');
    if(!fig)return;
    for(const [label,group] of groups){
      const range=document.createTreeWalker(sec.querySelector('.interpretation'),NodeFilter.SHOW_TEXT);
      let node;
      while((node=range.nextNode())&&!node.textContent.includes(label)){}
      if(!node)continue;
      const after=node.splitText(node.textContent.indexOf(label));after.splitText(label.length);
      const b=document.createElement('button');b.type='button';b.className='marked-link';b.textContent=label;
      b.setAttribute('aria-label',label+'; highlight its estimate in the chart');after.replaceWith(b);
      const row=fig.querySelector('[data-k="'+group+'"]');
      const marker=(yes)=>{row.toggleAttribute('data-source-on',yes);b.toggleAttribute('data-source-on',yes);};
      function focus(){if(view)fig.querySelector(view)?.click();marker(true);}
      b.addEventListener('mouseenter',focus);b.addEventListener('mouseleave',()=>marker(document.activeElement===b));
      b.addEventListener('focus',focus);b.addEventListener('blur',()=>marker(false));b.addEventListener('click',focus);
      row.addEventListener('pointerenter',()=>marker(true));row.addEventListener('pointerleave',()=>marker(document.activeElement===b));
    }
  };
  bind('finance','o8',[['12.7%','assets'],['2.4%','margin'],['6.9%','cash']],'[data-set=view][data-v=together]');
  bind('industries','a2',[['−0.23','full'],['−0.34','unfiled'],['+0.09','gross']],'[data-set=w][data-v=w2021]');
})();
