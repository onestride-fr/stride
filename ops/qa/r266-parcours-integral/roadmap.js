// Read-only Mon programme. The composition keeps all profile, reader and storage writes in the original app.
function strideProgramRoadmap(trigger){
 document.getElementById('strideProgramRoadmap')?.remove();
 const p=currentProgram(),dlg=document.createElement('dialog');
 dlg.id='strideProgramRoadmap';dlg.setAttribute('aria-labelledby','strideProgramRoadmapTitle');
 const button=(label,attr)=>'<button type="button" '+attr+'>'+esc(label)+'</button>';
 const metric=(value,label)=>'<div><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span></div>';
 const formatWeek=(a,b)=>a===b?'Semaine '+a:'Semaines '+a+' à '+b;
 const groups={lowerFocus:'Bas du corps · rappel haut',lowerA:'Bas du corps',lowerB:'Bas du corps',lowerSplit:'Bas du corps',upperA:'Haut du corps',upperB:'Haut du corps',push:'Poussée',pull:'Tirage',fullA:'Corps entier',fullB:'Corps entier',mobility:'Mobilité douce',endurance:'Endurance cardio',combined:'Renforcement et endurance'};
 const label=k=>goalNames[k]||k;
 let rows=[],hero='',overview='',footer='';
 const action=button('Voir mon parcours','class="os-rm-primary" data-rm-journey');
 if(p){
  const count=(n,max)=>Math.min(max,Math.max(0,Number.isFinite(Number(n))?Math.trunc(Number(n)):0));
  const weeks=count(p.weeks,52),rhythm=count(p.frequency,7),total=count(p.total,364),done=count(p.completed,total);
  const phase=cyclePhase(p),current=count(phase.week,weeks)||1,start=(current-1)*rhythm,end=Math.min(total,start+rhythm);
  const weekly=new Map();
  for(let i=start;i<end;i++){
   const k=sessionKind(p,i);
   const name=stridePlannedRecovery(p,i)?'Récupération facultative':p.trial?'Séance d’essai':strideAtHome()?'Entraînement à la maison':groups[k]||sessionName(p,i)||'Séance prévue';
   weekly.set(name,(weekly.get(name)||0)+1);
  }
  const phases=[];
  if(!p.trial)for(let w=1;w<=weeks;w++){
   const mark=cyclePhase(p,(w-1)*rhythm),previous=phases.at(-1);
   if(previous?.label===mark.label)previous.end=w;
   else phases.push({label:mark.label,start:w,end:w});
  }
  const totalLabel='Étapes prévues dans le cycle';
  const ask=Number(d.lastDuration),targetChoices=strideDurationChoices();
  const defaultTarget=strideAtHome()||strideJunior()?strideDefaultDuration():60;
  const target=targetChoices.reduce((best,n)=>Math.abs(n-(ask||defaultTarget))<Math.abs(best-(ask||defaultTarget))?n:best,targetChoices[0]);
  const name=p.name||'Ton programme',focus=p.focus?label(p.focus):'',extras=[...new Set((Array.isArray(p.secondary)?p.secondary:[]).filter(k=>k&&k!==p.focus))].map(label);
  const format=p.trial?'Séance d’essai':strideAtHome()&&!strideJunior()?'Entraînement à la maison':trainingMethods[methodFor(p)]||'';
  const latest=Array.isArray(p.changes)?p.changes.at(-1):'';
  const skipped=strideRecoveryPasses(p).length;
  rows=[['Intitulé du programme',name],...(focus?[['Objectif principal',focus]]:[]),...(extras.length?[['Objectifs secondaires',extras.join(' · ')]]:[]),
    ['Étapes prévues et avancement',total+' étapes au total, dont '+done+' parcourues'+(skipped?' (dont '+skipped+(skipped===1?' récupération passée, non réalisée)':' récupérations passées, non réalisées)'):'')+'. Une étape est un créneau du programme : selon la semaine, il peut s’agir d’une séance ou d’une récupération facultative.'],
    ...[...weekly.entries()].map(([key,n])=>['Répartition · semaine '+current,key+' : '+n]),
    ...phases.map(x=>[formatWeek(x.start,x.end),x.label]),...(p.reason?[['Pourquoi cette stratégie ?',p.reason]]:[]),...(latest&&latest!==p.reason?[['Dernier ajustement',latest]]:[])];
  hero='<section class="os-rm-hero"><p class="os-rm-tag">'+esc(format||'Plan d’entraînement')+'</p>'+
   '<h3 title="'+esc(name)+'" data-rm-name>'+esc(name)+'</h3>'+
   '<div class="os-rm-metrics">'+metric(String(weeks),weeks===1?'Semaine':'Semaines')+metric(String(total),totalLabel)+metric(target?String(target)+' min':'—',ask?'Durée cible / séance':'Durée cible par défaut')+'</div>'+(p.reason?'<p class="os-rm-why"><strong>Pourquoi ce plan ?</strong> '+esc(p.reason)+'</p>':'')+'</section>';
  const breakdown=[...weekly].map(([key,n])=>'<li><span>'+esc(key)+'</span><strong aria-label="'+esc(key+' : '+n)+'">'+n+'</strong></li>');
  const compact=breakdown.length<=3?breakdown:breakdown.slice(0,2).concat('<li><span>Autres créneaux</span><strong>'+(end-start-[...weekly.values()].slice(0,2).reduce((a,b)=>a+b,0))+'</strong></li>');
  const phaseDisplay=p.trial?'Cycle d’essai':phase.label;
  const phasePlan=phases.length?'<div class="os-rm-cycle"><h3>Les phases du cycle</h3><ol>'+phases.map(x=>'<li'+(x.start<=current&&x.end>=current?' class="os-rm-now" aria-current="step"':'')+'><span>'+esc(formatWeek(x.start,x.end))+'</span><strong>'+esc(x.label)+'</strong></li>').join('')+'</ol></div>':'';
  overview='<section class="os-rm-strategy"><div class="os-rm-progress-head"><h3 data-rm-week>Semaine '+current+' sur '+weeks+'</h3><span data-rm-done>'+done+' / '+total+' étapes</span></div>'+
     '<progress aria-label="Étapes parcourues dans le cycle" max="'+Math.max(1,total)+'" value="'+done+'"></progress><p class="os-rm-phase">'+esc(phaseDisplay)+'</p>'+
     '<h3 class="os-rm-split-title">Répartition cette semaine</h3>'+(compact.length?'<ul class="os-rm-split">'+compact.join('')+'</ul>':'<p>Aucun créneau à afficher.</p>')+phasePlan+'</section>';
  footer='<p class="os-rm-state">'+(d.active?'Ajustements après la séance en cours.':'Ajuster le programme : indisponible pour le moment.')+'</p>'+
    '<div class="os-rm-actions">'+button('Plan détaillé','data-rm-details aria-expanded="false"')+action+'</div>';
 }else{
  hero='<section class="os-rm-hero os-rm-empty"><h3>Ton prochain programme</h3><p>Choisis tes objectifs. Ton Coach te proposera un plan adapté à ton rythme, que tu retrouveras ici.</p></section>';
  overview='';
  footer='<div class="os-rm-actions">'+button('Définir mes objectifs','class="os-rm-primary" data-rm-goals')+'</div>';
 }
 dlg.innerHTML='<style>'+
 '#strideProgramRoadmap[open]{inset:0;width:100%;height:100dvh;max-width:none;max-height:none;box-sizing:border-box;margin:0;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));border:0;border-radius:0;display:grid;grid-template-columns: minmax(0,620px);grid-template-rows:auto minmax(0,1fr) auto;justify-content:center;gap:12px;overflow:clip;box-shadow:none;font-family:inherit;-webkit-text-size-adjust:100%;text-size-adjust:100%}'+
 '#strideProgramRoadmap *{box-sizing:border-box} #strideProgramRoadmap :is(h2,h3,p,section,button){margin:0} #strideProgramRoadmap :is(p,span,small){color:inherit} #strideProgramRoadmap [hidden]{display:none!important}'+
 '#strideProgramRoadmap button{font-family:inherit;min-width:0;width:auto;min-height:44px;background:transparent;color:inherit;border:1px solid var(--stride-border,#394641);font-size:15px;line-height:1.15;padding:6px 8px;border-radius:13px;font-weight:650}'+
 '#strideProgramRoadmap button:focus-visible{outline:2px solid var(--accent,#79bba4);outline-offset:-2px} #strideProgramRoadmap .os-rm-head{display:flex;gap:10px;align-items:center} #strideProgramRoadmap .os-rm-head button{width:44px;flex:none;font-size:26px;line-height:.75}'+
 '#strideProgramRoadmap .os-rm-head p{opacity:.79;font-size:14px;line-height:1.2} #strideProgramRoadmap .os-rm-head h2{color:inherit;font-size:23px;line-height:1.12;font-weight:800}'+
 '#strideProgramRoadmap .os-rm-main{min-width:0;min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr);gap:10px;align-content:stretch}'+
 '#strideProgramRoadmap .os-rm-hero,#strideProgramRoadmap .os-rm-strategy,#strideProgramRoadmap .os-rm-detail{min-width:0;border:1px solid var(--stride-border,#394641);border-radius:16px;padding:12px}'+
 '#strideProgramRoadmap .os-rm-hero{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:7px;background:color-mix(in srgb,var(--accent,#79bba4) 9%,transparent)}'+
 '#strideProgramRoadmap .os-rm-tag{opacity:.83;font-size:14px;line-height:1.2;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}'+
 '#strideProgramRoadmap .os-rm-hero h3{color:inherit;font-size:clamp(18px,5.25vw,28px);line-height:1.18;font-weight:800;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}'+
 '#strideProgramRoadmap .os-rm-metrics{display:grid;grid-template-columns:minmax(0,.75fr) minmax(0,1.15fr) minmax(0,1fr);gap:4px;padding-top:7px;text-align:center;border-top:1px solid var(--stride-border,#394641)}'+
 '#strideProgramRoadmap .os-rm-metrics div{display:grid;align-content:start;gap:2px;border-inline-start:1px solid var(--stride-border,#394641);padding:0 3px;min-width:0} #strideProgramRoadmap .os-rm-metrics div:first-child{border-inline-start:0}'+
 '#strideProgramRoadmap .os-rm-metrics strong{color:inherit;font-size:clamp(22px,6.1vw,30px);line-height:1.08;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;white-space:normal} #strideProgramRoadmap .os-rm-metrics span{font-size:14px;line-height:1.13;opacity:.86;overflow-wrap:anywhere}'+
 '#strideProgramRoadmap .os-rm-strategy{display:grid;grid-template-rows:auto auto auto auto minmax(0,1fr);gap:7px;align-content:start;background:color-mix(in srgb,currentColor 5%,transparent)}'+
 '#strideProgramRoadmap .os-rm-why{font-size:14px;line-height:1.2;opacity:.87;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden} #strideProgramRoadmap .os-rm-why strong{color:inherit}'+
 '#strideProgramRoadmap .os-rm-progress-head{display:flex;justify-content:space-between;align-items:baseline;gap:4px} #strideProgramRoadmap .os-rm-progress-head h3,#strideProgramRoadmap .os-rm-split-title{color:inherit;font-size:17px;font-weight:760}'+
 '#strideProgramRoadmap .os-rm-progress-head span{font-size:14px;opacity:.85;white-space:nowrap;line-height:1.15} #strideProgramRoadmap progress{height:8px;display:block;margin:0;accent-color:var(--accent,#79bba4)} #strideProgramRoadmap .os-rm-phase{font-size:15px;line-height:1.2;opacity:.87}'+
 '#strideProgramRoadmap .os-rm-cycle{display:none} #strideProgramRoadmap .os-rm-split-title{margin-top:5px} #strideProgramRoadmap ul.os-rm-split{display:grid;align-content:start;gap:0;list-style:none;padding:0;margin:0} #strideProgramRoadmap .os-rm-split li{display:flex;gap:7px;justify-content:space-between;align-items:center;min-height:29px;font-size:15px;line-height:1.15;border-top:1px solid var(--stride-border,#394641)}'+
 '#strideProgramRoadmap .os-rm-split li span{min-width:0;overflow-wrap:anywhere} #strideProgramRoadmap .os-rm-footer{display:grid;min-width:0;gap:7px} #strideProgramRoadmap .os-rm-state{font-size:14px;line-height:1.2;opacity:.85} #strideProgramRoadmap .os-rm-actions{display:flex;gap:8px} #strideProgramRoadmap .os-rm-actions>*{flex:1;min-width:0}'+
 '#strideProgramRoadmap button.os-rm-primary{background:color-mix(in srgb,var(--accent,#79bba4) 18%,transparent);border-color:var(--accent,#79bba4)}'+
 '#strideProgramRoadmap .os-rm-empty p{font-size:16px;line-height:1.35} #strideProgramRoadmap .os-rm-detail{grid-row:1/-1;min-height:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:9px} #strideProgramRoadmap .os-rm-detail>h3{font-size:19px;color:inherit}'+
 '#strideProgramRoadmap .os-rm-detail-display{display:flex;flex-direction:column;justify-content:safe center;min-height:0;gap:8px} #strideProgramRoadmap .os-rm-item{display:grid;gap:3px;min-width:0;flex:none;overflow-wrap:anywhere} #strideProgramRoadmap .os-rm-item+.os-rm-item{padding-top:7px;border-top:1px solid var(--stride-border,#394641)} #strideProgramRoadmap .os-rm-item strong{font-size:16px;color:inherit} #strideProgramRoadmap .os-rm-item p{font-size:16px;color:inherit;opacity:.89;line-height:1.25}'+
 '#strideProgramRoadmap .os-rm-pager{display:grid;grid-template-columns:44px 1fr 44px;gap:8px;text-align:center;align-items:center} #strideProgramRoadmap .os-rm-pager button{height:44px;font-size:24px} #strideProgramRoadmap .os-rm-pager button:disabled{opacity:.47} #strideProgramRoadmap .os-rm-pager output{font-size:14px}'+
 '@media(orientation:landscape) and (max-height:515px){#strideProgramRoadmap[open]{grid-template-columns:minmax(0,810px);gap:8px} #strideProgramRoadmap .os-rm-main{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:12px} #strideProgramRoadmap .os-rm-hero{align-content:center} #strideProgramRoadmap .os-rm-detail{grid-column:1/-1} #strideProgramRoadmap .os-rm-footer{display:flex;align-items:center;justify-content:space-between;gap:10px} #strideProgramRoadmap .os-rm-actions{flex:0 1 57%;margin-left:auto} #strideProgramRoadmap .os-rm-strategy{gap:4px} #strideProgramRoadmap .os-rm-hero h3{font-size:23px}}'+
 '@media(min-height:760px) and (orientation:portrait){#strideProgramRoadmap .os-rm-strategy{grid-template-rows:auto;align-self:start} #strideProgramRoadmap .os-rm-cycle{display:grid;gap:7px;margin-top:8px} #strideProgramRoadmap .os-rm-cycle h3{font-size:17px;color:inherit} #strideProgramRoadmap .os-rm-cycle ol{display:grid;gap:4px;padding:0;margin:0;list-style:none} #strideProgramRoadmap .os-rm-cycle li{border-inline-start:2px solid var(--stride-border,#394641);padding:4px 8px;display:grid;gap:2px;line-height:1.15} #strideProgramRoadmap .os-rm-cycle li.os-rm-now{border-inline-start-color:var(--accent,#79bba4);background:color-mix(in srgb,var(--accent,#79bba4) 9%,transparent)} #strideProgramRoadmap .os-rm-cycle li span{font-size:14px;opacity:.85} #strideProgramRoadmap .os-rm-cycle li strong{font-size:15px;color:inherit}}'+
 '@media(max-height:590px) and (orientation:portrait){#strideProgramRoadmap[open]{gap:7px} #strideProgramRoadmap .os-rm-main{gap:8px} #strideProgramRoadmap :is(.os-rm-hero,.os-rm-strategy){padding:9px} #strideProgramRoadmap .os-rm-strategy{gap:5px} #strideProgramRoadmap .os-rm-split-title{margin-top:2px} #strideProgramRoadmap .os-rm-split li{min-height:26px}}'+
 '</style><header class="os-rm-head">'+button('‹','aria-label="Retour" data-rm-back')+'<div><p>Feuille de route du Coach</p><h2 id="strideProgramRoadmapTitle" tabindex="-1">Mon programme</h2></div></header>'+
 '<div class="os-rm-main" role="region" aria-label="Stratégie du programme">'+hero+overview+(p?'<section class="os-rm-detail" hidden><h3 tabindex="-1">Plan détaillé</h3><div class="os-rm-detail-display" aria-live="polite"></div><div class="os-rm-pager">'+button('‹','aria-label="Lire la page précédente" data-rm-prev')+'<output></output>'+button('›','aria-label="Lire la suite" data-rm-next')+'</div></section>':'')+ '</div><footer class="os-rm-footer">'+footer+'</footer>';
 let detail=false,cursor=0,pages=[];
 const detailNode=dlg.querySelector('.os-rm-detail'), display=dlg.querySelector('.os-rm-detail-display'), pager=dlg.querySelector('.os-rm-pager'), details=dlg.querySelector('[data-rm-details]');
 const renderRows=items=>{display.replaceChildren(...items.map(([heading,body])=>{
  const item=document.createElement('div'),h=document.createElement('strong'),p=document.createElement('p');
  item.className='os-rm-item';h.textContent=heading;p.textContent=body;item.append(h,p);return item;
 }))};
 function draw(){
  renderRows(pages[cursor]||[]);
  pager.querySelector('output').textContent=(cursor+1)+' / '+pages.length;
  pager.querySelector('[data-rm-prev]').disabled=cursor===0;
  pager.querySelector('[data-rm-next]').disabled=cursor>=pages.length-1;
 }
 function fit(){
  if(!detail)return;
  const fits=items=>{renderRows(items);return display.scrollHeight<=display.clientHeight+1};
  pages=[];let bucket=[];
  for(const [heading,body] of rows){
   if(fits([...bucket,[heading,body]])){bucket.push([heading,body]);continue;}
   if(bucket.length){pages.push(bucket);bucket=[];}
   if(fits([[heading,body]])){bucket=[[heading,body]];continue;}
   const words=String(body).match(/\S+\s*/gu)||[''];
   while(words.length){
    let lo=1,hi=words.length,max=0;
    while(lo<=hi){const mid=(lo+hi)>>1;if(fits([[heading,words.slice(0,mid).join('').trimEnd()]])){max=mid;lo=mid+1}else hi=mid-1;}
    if(!max&&words[0].length>12){const chars=Array.from(words.shift());words.unshift(chars.slice(0,8).join(''),chars.slice(8).join(''));continue;}
    const fragment=words.splice(0,max||1).join('').trimEnd();
    if(words.length)pages.push([[heading,fragment]]);else bucket=[[heading,fragment]];
   }
  }
  if(bucket.length)pages.push(bucket);
  cursor=Math.min(cursor,Math.max(0,pages.length-1));draw();
 }
 function toggleDetail(next){
  detail=next;cursor=0;
  detailNode.hidden=!next;
  dlg.querySelector('.os-rm-main').classList.toggle('os-rm-detail-mode',next);
  for(const cls of ['.os-rm-hero','.os-rm-strategy'])dlg.querySelector(cls).hidden=next;
  details.textContent=next?'Résumé':'Plan détaillé';details.setAttribute('aria-expanded',String(next));
  if(next){fit();detailNode.querySelector('h3').focus()}else details.focus();
 }
 dlg.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-rm-back')){if(detail)toggleDetail(false);else dlg.close();}
  if(b.hasAttribute('data-rm-goals')){dlg.close();goalEditor(true);}
  if(b.hasAttribute('data-rm-journey')){dlg.close();show('journey');}
  if(b.hasAttribute('data-rm-details'))toggleDetail(!detail);
  if(b.hasAttribute('data-rm-prev')&&cursor>0){cursor--;draw();if(pager.querySelector('[data-rm-prev]').disabled)pager.querySelector('[data-rm-next]').focus();}
  if(b.hasAttribute('data-rm-next')&&cursor<pages.length-1){cursor++;draw();if(pager.querySelector('[data-rm-next]').disabled)pager.querySelector('[data-rm-prev]').focus();}
 });
 dlg.addEventListener('cancel',e=>{if(detail){e.preventDefault();toggleDetail(false);}});
 const observer=p?new ResizeObserver(fit):null;
 if(observer)observer.observe(dlg);
 dlg.addEventListener('close',()=>{observer?.disconnect();dlg.remove();if(!document.querySelector('dialog[open]')&&trigger?.isConnected)trigger.focus()},{once:true});
 document.body.appendChild(dlg);dlg.showModal();dlg.querySelector('h2').focus();
}
