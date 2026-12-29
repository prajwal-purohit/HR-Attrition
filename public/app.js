'use strict';
const $=id=>document.getElementById(id); const pct=x=>(100*x).toFixed(1)+'%'; let report,active=0;

// Enhance the ordinary anchor links into accessible, URL-addressable tabs.
function initViews(){
  const tablist=$('views');
  const tabs=Array.from(tablist.querySelectorAll('a'));
  const panels=tabs.map(tab=>$(tab.hash.slice(1)));
  let current=0;
  tablist.setAttribute('role','tablist');
  tabs.forEach((tab,i)=>{
    tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panels[i].id);
    panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',tab.id);
    panels[i].tabIndex=-1;
  });
  function indexFromHash(){return tabs.findIndex(tab=>tab.hash===location.hash);}
  function show(index,{push=false,focus=null,scroll=true}={}){
    if(index<0)index=0;
    const previous=panels[current];
    const restoreFocus=previous!==panels[index]&&previous.contains(document.activeElement);
    current=index;
    if(push&&location.hash!==tabs[index].hash)history.pushState(null,'',tabs[index].hash);
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(i===index));
      tab.tabIndex=i===index?0:-1;
      panels[i].hidden=i!==index;
    });
    if(focus==='tab'||restoreFocus&&!focus)tabs[index].focus({preventScroll:true});
    if(focus==='panel')panels[index].focus({preventScroll:true});
    if(scroll)window.scrollTo({top:0,left:0,behavior:'instant'});
  }
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',event=>{
      if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();show(i,{push:true});
    });
    tab.addEventListener('keydown',event=>{
      const next=({ArrowRight:(i+1)%tabs.length,ArrowLeft:(i-1+tabs.length)%tabs.length,Home:0,End:tabs.length-1})[event.key];
      if(next!==undefined){event.preventDefault();show(next,{push:true,focus:'tab'});}
      else if(event.key===' '){event.preventDefault();show(i,{push:true});}
    });
  });
  $('main').querySelectorAll('a[href^="#"]').forEach(link=>{
    const i=tabs.findIndex(tab=>tab.hash===link.hash);
    if(i>=0)link.addEventListener('click',event=>{
      if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();show(i,{push:true,focus:'panel'});
    });
  });
  const sync=()=>{const index=indexFromHash();if(location.hash==='#main')return;show(index);};
  window.addEventListener('popstate',sync);
  window.addEventListener('hashchange',sync);
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  show(indexFromHash(),{scroll:false});
}
initViews();

const fmt=x=>Number(x).toLocaleString('en-IN');
function esc(s){return String(s).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));}
function title(s){return s.replace(/_/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2');}
function cards(){const t=+$('threshold').value/100;$('threshold-value').textContent=pct(t).replace('.0','');$('modelcards').innerHTML=report.models.map(m=>{let r=m.metrics.find(x=>Math.abs(x.threshold-t)<1e-7);let [a,b,c,d]=r.matrix.flat();return `<article class="glass model"><div class="card-top"><span>MODEL / ${m.id==='rf'?'01':'02'}</span><span class="tag mini">${m.features} FEATURES</span></div><h3>${esc(m.name)}</h3><p>${esc(m.detail)}</p><div class="metrics">${[['Accuracy',r.accuracy],['Precision',r.precision],['Attrition recall',r.recall],['F1 score',r.f1]].map(([k,v])=>`<div class="metric ${k.includes('recall')?'recall':''}"><span>${k}</span><b>${pct(v)}</b></div>`).join('')}</div><div class="rule"></div><div class="card-top"><span>CONFUSION MATRIX</span><span>ROC AUC ${m.auc.toFixed(3)}</span></div><div class="matrix">${[['True stay',a],['False leave',b],['False stay',c],['True leave',d]].map(([k,v],i)=>`<div class="cell ${i===1||i===2?'err':''}"><span>${k}</span><b>${v}</b></div>`).join('')}</div><details><summary>Global feature importance</summary><div class="importance">${m.importance.map(f=>`<div class="imp-row"><span>${esc(title(f.name))}</span><div class="track"><div class="fill" style="width:${100*f.value/m.importance[0].value}%"></div></div><span>${pct(f.value)}</span></div>`).join('')}</div></details></article>`}).join('');}
function scenarios(){ $('scenarios').innerHTML=report.scenarios.map((s,i)=>`<button class="scenario-btn" type="button" aria-pressed="${i===active}" data-index="${i}"><strong>${esc(s.title)}</strong><small>${esc(s.description)}</small></button>`).join('');$('scenarios').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{active=+b.dataset.index;scenarios();$('scenarios').querySelector('[data-index="'+active+'"]').focus()}));let s=report.scenarios[active];$('scenario-result').innerHTML=`<div class="result"><div class="card-top"><span>ILLUSTRATIVE PATTERN</span><span>NO REAL PERSON</span></div><h3>${esc(s.title)}</h3><p class="muted">${esc(s.description)}</p><div class="chips">${Object.entries(s.values).map(([k,v])=>`<span>${esc(title(k))}: ${esc(v)}</span>`).join('')}</div><div class="scores">${report.models.map(m=>`<div class="score"><span>${esc(m.name)}</span><b>${pct(s.scores[m.id])}</b><small class="muted">Uncalibrated leave-class score</small><div class="track"><div class="fill" style="width:${100*s.scores[m.id]}%"></div></div></div>`).join('')}</div><p class="muted">Scores describe the model's output for an artificial preset, not a forecast about an employee.</p></div>`;}
function groups(){let g=report.dataset.groups[+$('group').value];$('bars').innerHTML=g.values.map(v=>`<div class="bar-row"><span>${esc(title(v.name))}<small>${fmt(v.count)} observations</small></span><div class="track"><div class="fill" style="width:${100*v.rate}%"></div></div><strong>${pct(v.rate)}</strong></div>`).join('');}
fetch('./report.json').then(r=>{if(!r.ok)throw Error('Report unavailable');return r.json()}).then(data=>{report=data;let d=data.dataset;$('rate').textContent=pct(d.rate);$('stay').textContent=fmt(d.stay);$('left').textContent=fmt(d.attrition);$('total').textContent=fmt(d.total);$('donut').style.background=`conic-gradient(var(--orange) 0 ${d.rate*100}%,var(--mint) ${d.rate*100}% 100%)`;$('baseline').textContent=pct(d.baseline);$('threshold').addEventListener('input',cards);$('group').innerHTML=d.groups.map((g,i)=>`<option value="${i}">${esc(title(g.field))}</option>`).join('');$('group').addEventListener('change',groups);$('provenance').textContent=`Holdout: ${d.holdout} records (${d.holdoutAttrition} attrition). Export generated using scikit-learn ${data.version}. ${data.notice}`;cards();scenarios();groups()}).catch(e=>{document.querySelector('.banner div').innerHTML='<b>Model report unavailable</b><p>Start with npm run dev or serve the built project over HTTP.</p>'});
