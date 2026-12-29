(() => {
  for (const fig of document.querySelectorAll('figure[data-fig="a1"],figure[data-fig="a2"],figure[data-fig="a4"]')) {
    const recent = fig.querySelector('[data-set=w][data-v=w2021]');
    const early = fig.querySelector('[data-set=w][data-v=w2015]');
    if (!recent || !early) continue;

    const row = early.closest('[role=radiogroup]');
    const controls = document.createElement('div');
    controls.className = 'period-comparison';
    const hold = document.createElement('button');
    hold.type = 'button';
    hold.className = 'btn hold-compare';
    hold.textContent = 'Hold to compare';
    hold.setAttribute('aria-pressed', 'false');
    row.before(controls);
    controls.append(row, hold);

    let restore = null;
    function startHold() {
      if (restore || !fig.__api) return;
      restore = row.querySelector('[aria-checked=true]');
      const alternate = restore === recent ? early : recent;
      // Keep the starting positions visible during the hold on the two charts
      // that support overlays. The regular radios show just the selected period.
      if (fig.dataset.fig === 'a2') {
        const marks = fig.querySelector('.plot svg circle[fill-opacity]')?.parentNode;
        if (marks) {
          const origin = marks.cloneNode(true);
          origin.classList.add('comparison-origin');
          origin.setAttribute('aria-hidden', 'true');
          marks.before(origin);
        }
      }
      const bars = fig.dataset.fig === 'a1' ? [...fig.querySelectorAll('.track .bar')] : [];
      const origins = bars.map(bar => [bar.parentNode, bar.cloneNode(true)]);
      alternate.click();
      for (const [track, origin] of origins) {
        origin.className = 'comparison-origin';
        origin.style.removeProperty('background');
        origin.setAttribute('aria-hidden', 'true');
        track.append(origin);
      }
      hold.setAttribute('aria-pressed', 'true');
      document.dispatchEvent(new Event('research-control'));
    }
    function endHold() {
      if (!restore) return;
      fig.querySelectorAll('.comparison-origin').forEach(mark => mark.remove());
      restore.click();
      restore = null;
      hold.setAttribute('aria-pressed', 'false');
      document.dispatchEvent(new Event('research-control'));
    }
    hold.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      hold.setPointerCapture(event.pointerId);
      startHold();
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) {
      hold.addEventListener(event, endHold);
    }
    hold.addEventListener('keydown', event => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        if (!event.repeat) startHold();
      }
    });
    hold.addEventListener('keyup', event => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        endHold();
      }
    });
    // Dated examples can end a comparison and return to their stated period.
    fig.compareWindow = earlier => {
      if (earlier) {
        if (recent.getAttribute('aria-checked') === 'true') startHold();
      } else {
        endHold();
        if (recent.getAttribute('aria-checked') !== 'true') recent.click();
      }
    };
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
      let b=node.parentElement.closest('a.src[data-src]');
      if(!b){
        const after=node.splitText(node.textContent.indexOf(label));after.splitText(label.length);
        b=document.createElement('button');b.type='button';b.textContent=label;
        b.setAttribute('aria-label',label+'; highlight its estimate in the chart');after.replaceWith(b);
      }
      b.classList.add('marked-link');
      const row=fig.querySelector('[data-k="'+group+'"]');
      const marker=(yes)=>{row.toggleAttribute('data-source-on',yes);b.toggleAttribute('data-source-on',yes);};
      function focus(){if(view)fig.querySelector(view)?.click();marker(true);}
      // Switch chart views before core handles pointerover and shows the source note.
      b.addEventListener(b.matches('a.src')?'pointerover':'mouseenter',focus);b.addEventListener('mouseleave',()=>marker(document.activeElement===b));
      b.addEventListener('focus',focus);b.addEventListener('blur',()=>marker(false));b.addEventListener('click',focus);
      row.addEventListener('pointerenter',()=>marker(true));row.addEventListener('pointerleave',()=>marker(document.activeElement===b));
    }
  };
  bind('finance','o8',[['12.7%','assets'],['2.4%','margin'],['6.9%','cash']],'[data-set=view][data-v=together]');
  bind('industries','a2',[['−0.23','full'],['−0.34','unfiled'],['+0.09','gross']],'[data-set=w][data-v=w2021]');
})();
