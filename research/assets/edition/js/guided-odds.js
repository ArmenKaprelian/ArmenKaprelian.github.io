/* The opacity illustration uses the starting probability and odds ratio printed in the size exhibit. */
(() => {
  const E=window.Edition;
  E.have['guided-odds']=true;
  E.figs.guidedOdds=(figure,data)=>{
    const plot=figure.querySelector('.plot');
    const button=figure.querySelector('[data-act="example"]');
    const explanation=figure.querySelector('.exline');
    const facts=data.facts;
    const startP=facts.share_q1_2022.v/100;
    const startX=Math.log(startP/(1-startP));
    const endX=startX+Math.log(facts.or_q5_2022.v);
    const logistic=x=>100/(1+Math.exp(-x));
    const svg=E.svg('svg',{role:'img','aria-label':plot.getAttribute('aria-label')},plot);
    const axes=E.svg('g',{},svg),marks=E.svg('g',{},svg);
    let width=0,height=0,x,y,frame=0,current=startX,active=false;
    function point(group,cx,cy,side,fill){
      E.svg('rect',{x:cx-side/2,y:cy-side/2,width:side,height:side,fill,stroke:'#03060e','stroke-width':1.5},group);
    }
    function draw(){
      if(!width)return;
      E.clear(marks);
      const cx=x(current),cy=y(logistic(current));
      const x1=x(startX),x2=x(endX),y1=y(logistic(startX)),y2=y(logistic(endX));
      if(active){
        E.svg('path',{d:'M'+x1+' '+y1+'H'+x2+'V'+y2,fill:'none',stroke:'#c7f8e7','stroke-width':1.5},marks);
        point(marks,x1,y1,8,'#c7f8e7'); point(marks,x2,y2,8,'#c7f8e7');
        E.svg('text',{x:x1-9,y:y1+5,'text-anchor':'end',class:'v'},marks,facts.share_q1_2022.s);
        E.svg('text',{x:(x1+x2)/2,y:y1+27,'text-anchor':'middle',class:'s'},marks,'×'+facts.or_q5_2022.s);
        E.svg('text',{x:x2+9,y:y2+5,class:'v you'},marks,facts.example_q5.s);
      }
      E.svg('path',{d:'M44 '+cy+'H'+cx+'V'+y(0),fill:'none',stroke:'#526173','stroke-dasharray':'2 3'},marks);
      point(marks,cx,cy,11,'#db78b1');
      if(!active)E.svg('text',{x:cx+10,y:cy+20,class:'v you'},marks,logistic(current).toFixed(1)+'%');
    }
    function layout(){
      width=plot.clientWidth;
      if(!width)return;
      height=Math.round(E.clamp(width*.42,240,360));
      svg.setAttribute('viewBox','0 0 '+width+' '+height);
      x=E.scale(-6,6,44,width-18);y=E.scale(0,100,height-28,16);
      E.clear(axes);
      for(const tick of [0,25,50,75,100]){
        const cy=y(tick);
        E.svg('line',{x1:44,x2:width-18,y1:cy,y2:cy,stroke:tick===0?'#7d889c':'#2e333d'},axes);
        E.svg('text',{x:36,y:cy,dy:'.32em','text-anchor':'end'},axes,tick+(tick===100?'%':''));
      }
      for(const tick of [-6,-4,-2,0,2,4,6])
        E.svg('text',{x:x(tick),y:height-10,'text-anchor':'middle'},axes,String(tick).replace('-','−'));
      let curve='';
      for(let i=0;i<=120;i++){
        const v=-6+i/10;
        curve+=(i?'L':'M')+x(v).toFixed(1)+' '+y(logistic(v)).toFixed(1);
      }
      E.svg('path',{d:curve,fill:'none',stroke:'#79cdbf','stroke-width':2.5},axes);
      draw();
    }
    function select(next,animate){
      cancelAnimationFrame(frame);active=next;
      button.setAttribute('aria-pressed',String(next));explanation.hidden=!next;
      svg.setAttribute('aria-label',next?explanation.textContent:plot.getAttribute('aria-label')+' Starting probability '+facts.share_q1_2022.s+'.');
      const from=current,to=next?endX:startX,start=performance.now();
      function step(now){
        const t=animate&&!E.reduced()?E.clamp((now-start)/380,0,1):1;
        current=from+(to-from)*E.ease(t);draw();
        if(t<1)frame=requestAnimationFrame(step);
      }
      step(start);
    }
    button.addEventListener('click',()=>select(!active,true));
    new ResizeObserver(layout).observe(plot);
    layout();select(false,false);
    return {state:key=>select(key==='example',false)};
  };
})();
