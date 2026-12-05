(function(){
'use strict';
const $=(s,el=document)=>el.querySelector(s);
function fmt(n){return n.toLocaleString('en-US');}
const sample=$('#sample-figure');
if(sample){
 function showSample(i){const d=window.SourceCohorts[i];const measures=[['Share of eligible firms in 2021',d.eligible],['Share of recorded 2021 sales',d.sales],['Positive sales in 2024',d.y24],['Positive sales in 2025',d.y25]];sample.querySelectorAll('[data-sample]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sample===i));$('.sample-display').innerHTML='<div class="sample-head">'+d.name+' · <span class="sample-count">'+d.n+'</span> firms</div>'+measures.map((m,k)=>'<div class="sample-row '+(k===2?'splitrow':'')+'"><span>'+m[0]+'</span><div class="sample-track"><i style="width:'+m[1]+'%"></i></div><strong>'+m[1].toFixed(1)+'%</strong></div>').join('');}
 sample.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>showSample(+b.dataset.sample));showSample(0);
}
const rec=$('#recovery');
if(rec){
 const data=window.SourceCounts;
 let year=2024,isOpen=false;
 // One path for the background lattice and one for the revealed observations keep all 1,000 marks on one scale.
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 500 200');svg.setAttribute('focusable','false');$('#recovery-squares').append(svg);
 const ink=document.createElementNS(ns,'path'),recovered=document.createElementNS(ns,'path');
 ink.setAttribute('fill','#36474c');recovered.setAttribute('fill','#9de4d7');svg.append(ink,recovered);
 const tiles=Array.from({length:1000},(_,i)=>'M'+(i%50*10+1)+' '+(Math.floor(i/50)*10+1)+'h7v7h-7z');ink.setAttribute('d',tiles.join(''));
 function row(title,value,off,n){return '<div class="sales-row"><span>'+title+'</span><strong>'+(off?'···':'−'+Math.abs(value).toFixed(1)+'%')+'</strong><div class="loss-track"><i style="width:'+(off?0:Math.abs(value)*2.5)+'%"></i></div><small class="sales-n">'+(off?'':fmt(n)+' firms with a sales figure')+'</small></div>'}
 function update(){
  const d=data[year], n=d.later[1], share=n/d.missing*100;
  rec.dataset.open=String(isOpen);
  rec.querySelectorAll('[data-year]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.year===year));
  $('[data-missing]',rec).textContent=fmt(d.missing);$('[data-reader]',rec).textContent='Cash-sample firms without a '+year+' statement.';
  recovered.setAttribute('d',isOpen?tiles.slice(0,Math.round(share*10)).join(''):'');
  $('[data-losses]',rec).innerHTML=row(year+' statement',d.same[2],false,d.same[1])+row((year+1)+' statement only',d.later[2],!isOpen,d.later[1]);
  $('[data-zero]',rec).textContent=isOpen?'Reported zero sales: '+d.same[3].toFixed(1)+'% for the first group and '+d.later[3].toFixed(1)+'% for the second.':'The second median needs the previous-year column in a later statement.';
  const result=$('[data-result]',rec);
  if(isOpen){
   const count=value=>{const span=document.createElement('span');span.className='sample-count';span.textContent=fmt(value);return span;};
   result.replaceChildren(count(n),' recovered ('+share.toFixed(1)+'%). ',count(d.missing-n),' still unknown.');
  }else result.textContent='Only the records for '+year+' are open.';
  $('#read-later').textContent=isOpen?'Close the later statements ↶':'Open the '+(year+1)+' statements →';$('#read-later').setAttribute('aria-pressed',isOpen);
 }
 function selectYear(value){year=Number(value);isOpen=false;update();}
 function applyYearAnchor(){
  const match=location.hash.match(/^#missing-(202[234])$/);
  if(match)selectYear(match[1]);
 }
 rec.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>selectYear(b.dataset.year));
 $('#read-later').onclick=()=>{isOpen=!isOpen;update()};
 update();applyYearAnchor();
 window.addEventListener('hashchange',applyYearAnchor);
}
})();
