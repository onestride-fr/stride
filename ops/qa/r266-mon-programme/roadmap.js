function strideRoadmapSettings(trigger,mode){
 const p=currentProgram();
 if(!p||d.active)return;
 document.getElementById('strideProgramRoadmap')?.close();
 document.getElementById('programdialog')?.remove();
 const dlg=document.createElement('dialog');
 dlg.id='programdialog';
 document.body.appendChild(dlg);
 dlg.showModal();
 const goBack=()=>{dlg.remove();strideProgramRoadmap(trigger)};
 dlg.addEventListener('close',goBack,{once:true});
 dlg.addEventListener('click',e=>{
   const button=e.target.closest('button');
   if(button?.getAttribute('onclick')==='programDialog()'){
     e.stopImmediatePropagation();goBack();
   }
 },true);
 if(mode==='bilan')programReview();
 else if(mode==='reglages')manualProgram();
 else programSetup();
}
function strideProgramRoadmap(trigger){
 document.getElementById('strideProgramRoadmap')?.remove();
 const p=currentProgram(),dlg=document.createElement('dialog');
 const label=k=>goalNames[k]||k;
 dlg.id='strideProgramRoadmap';
 dlg.setAttribute('aria-labelledby','strideProgramRoadmapTitle');
 const glyph='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 9h8m-8 4h6m-6 4h3"/></svg>';
 const button=(label,attr)=>'<button type="button" '+attr+'>'+esc(label)+'</button>';
 const tabs=['Vue d’ensemble','Répartition','Progression','Pourquoi ?'];
 const sections=[];
 let target=0;
 if(p){
   const asked=Number(d.lastDuration);
   const defaultTarget=strideAtHome()||strideJunior()?strideDefaultDuration():60;
   const values=strideDurationChoices();
   target=values.reduce((best,n)=>Math.abs(n-(asked||defaultTarget))<Math.abs(best-(asked||defaultTarget))?n:best,values[0]);
   const extras=[...new Set((Array.isArray(p.secondary)?p.secondary:[]).filter(k=>k&&k!==p.focus))];
   const focus=p.focus?label(p.focus):'';
   const current=cyclePhase(p).week;
   const breakdown=new Map();
   const groupNames={lowerFocus:'Bas du corps · rappel haut',lowerA:'Bas du corps',lowerB:'Bas du corps',lowerSplit:'Bas du corps',upperA:'Haut du corps',upperB:'Haut du corps',push:'Poussée',pull:'Tirage',fullA:'Corps entier',fullB:'Corps entier',recovery:'Récupération active (facultative)',mobility:'Mobilité douce',endurance:'Endurance cardio',combined:'Renforcement et endurance'};
   for(let i=(current-1)*p.frequency;i<Math.min(p.total,current*p.frequency);i++){
     const kind=sessionKind(p,i);
     const name=(p.trial?'Séance d’essai':strideAtHome()&&stridePlannedRecovery(p,i)?groupNames.recovery:strideAtHome()&&strideHomeRhythm(p,i)==='training'?'Entraînement à la maison':groupNames[kind])||sessionName(p,i)||'Séance prévue';
     breakdown.set(name,(breakdown.get(name)||0)+1);
   }
   const phases=[];
   if(!p.trial)for(let w=1;w<=p.weeks;w++){
     const phase=cyclePhase(p,(w-1)*p.frequency);
     const previous=phases.at(-1);
     if(previous?.label===phase.label)previous.end=w;
     else phases.push({label:phase.label,start:w,end:w});
   }
   const method=p.trial?'Séance d’essai':strideAtHome()&&!strideJunior()?'Entraînement à la maison':trainingMethods[methodFor(p)]||'';
   sections[0]=[...(focus?[['Objectif principal',focus]]:[]),...(extras.length?[['Objectifs secondaires',extras.map(label).join(' · ')]]:[]),...(method?[['Format',method]]:[])];
   sections[1]=breakdown.size?[...breakdown].map(([n,count])=>[n,count+' '+(count===1?'créneau':'créneaux')]):[['Semaine actuelle','Aucun créneau prévu.']];
   sections[2]=phases.length?phases.map(({start,end,label})=>[start===end?'Semaine '+start:'Semaines '+start+' à '+end,label]):[['Séance d’essai','Pas de cycle de progression prévu.']];
   const latest=Array.isArray(p.changes)?p.changes.at(-1):'';
   sections[3]=[...(p.reason?[['Le choix de ton Coach',p.reason]]:[]),...(latest&&latest!==p.reason?[['Dernier ajustement',latest]]:[])];
   if(!sections[3].length)sections[3]=[['Le choix de ton Coach','Aucune explication enregistrée pour ce programme.']];
 }
 const tile=(value,name)=>'<div><strong>'+esc(String(value))+'</strong><small>'+esc(name)+'</small></div>';
 dlg.innerHTML=`<style>
 #strideProgramRoadmap[open]{inset:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));width:min(610px,calc(100vw - max(8px,env(safe-area-inset-left)) - max(8px,env(safe-area-inset-right))));height:min(565px,calc(100dvh - max(8px,env(safe-area-inset-top)) - max(8px,env(safe-area-inset-bottom))));max-height:none;max-width:none;box-sizing:border-box;margin:auto;padding:clamp(10px,2.4vmin,16px);border:1px solid var(--stride-border,#394641);border-radius:22px;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto minmax(0,1fr) auto;gap:8px;overflow:clip;box-shadow:0 20px 70px #0005;font-family:inherit}
 #strideProgramRoadmap :is(h2,h3,p,section,button){margin:0}
 #strideProgramRoadmap>*{min-width:0}
 #strideProgramRoadmap :is(p,small){color:inherit}
 #strideProgramRoadmap button{font-family:inherit;min-width:0;width:auto;min-height:44px;background:transparent;color:inherit;border:1px solid var(--stride-border,#394641);font-size:.76rem;line-height:1.15;padding:6px;border-radius:12px}
 #strideProgramRoadmap button:focus-visible{outline:2px solid var(--accent,#79bba4);outline-offset:-2px}
 #strideProgramRoadmap .os-rm-head{display:flex;gap:9px;align-items:center}
 #strideProgramRoadmap .os-rm-head button{width:44px;flex:none;font-size:1.65rem;line-height:.75}
 #strideProgramRoadmap .os-rm-head h2{color:inherit;font-size:clamp(1.11rem,3.8vmin,1.49rem);font-weight:820}
 #strideProgramRoadmap .os-rm-head small{display:block;color:inherit;opacity:.76;font-size:.67rem}
 #strideProgramRoadmap .os-rm-hero{position:relative;display:grid;gap:7px;min-width:0;background:color-mix(in srgb,var(--accent,#79bba4) 9%,transparent);border:1px solid var(--stride-border,#394641);border-radius:15px;padding:10px}
 #strideProgramRoadmap .os-rm-name{min-width:0;display:grid;grid-template-columns:30px minmax(0,1fr);align-items:center;gap:8px}
 #strideProgramRoadmap .os-rm-name svg{width:30px;height:30px;padding:4px;color:var(--accent,#79bba4);border:1px solid var(--stride-border,#394641);border-radius:9px}
 #strideProgramRoadmap .os-rm-name h3{color:inherit;font-size:clamp(.92rem,3.55vmin,1.25rem);line-height:1.22;font-weight:790;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
 #strideProgramRoadmap .os-rm-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;text-align:center}
 #strideProgramRoadmap .os-rm-metrics div{display:grid;gap:1px;border-inline-start:1px solid var(--stride-border,#394641)}
 #strideProgramRoadmap .os-rm-metrics div:first-child{border-inline-start:0}
 #strideProgramRoadmap .os-rm-metrics strong{color:inherit;font-size:clamp(1.03rem,4.2vmin,1.55rem);line-height:1.1;font-variant-numeric:tabular-nums}
 #strideProgramRoadmap .os-rm-metrics small{font-size:.63rem;opacity:.8}
 #strideProgramRoadmap .os-rm-tabs{position:static;inset:auto;z-index:auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;background:none;padding:0}
 #strideProgramRoadmap .os-rm-tabs button{font-size:clamp(.64rem,2.8vmin,.82rem);font-weight:650;padding:4px 2px}
 #strideProgramRoadmap button[aria-pressed=true]{border-color:var(--accent,#79bba4);background:color-mix(in srgb,var(--accent,#79bba4) 13%,transparent)}
 #strideProgramRoadmap .os-rm-body{min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:4px}
 #strideProgramRoadmap .os-rm-display{min-height:0;display:flex;flex-direction:column;justify-content:flex-start;justify-content:safe center;gap:5px;padding:6px 9px;border-radius:13px;border:1px solid var(--stride-border,#394641);background:color-mix(in srgb,currentColor 4%,transparent);font-size:.79rem;line-height:1.3}
 #strideProgramRoadmap .os-rm-item{display:grid;gap:2px;min-width:0;flex:none;overflow-wrap:anywhere}
 #strideProgramRoadmap .os-rm-item+.os-rm-item{padding-top:5px;border-top:1px solid var(--stride-border,#394641)}
 #strideProgramRoadmap .os-rm-item strong{font-size:.76rem;color:inherit}
 #strideProgramRoadmap .os-rm-item p{font-size:.79rem;color:inherit;opacity:.86;line-height:1.3}
 #strideProgramRoadmap .os-rm-pager{display:grid;grid-template-columns:44px 1fr 44px;gap:6px;text-align:center;align-items:center}
 #strideProgramRoadmap .os-rm-pager[hidden]{display:none}
 #strideProgramRoadmap .os-rm-pager button{height:44px;font-size:1.28rem}
 #strideProgramRoadmap .os-rm-pager button:disabled{opacity:.42}
 #strideProgramRoadmap .os-rm-pager output{font-size:.72rem}
 #strideProgramRoadmap .os-rm-footer{display:flex;gap:6px;min-width:0;align-items:stretch}
 #strideProgramRoadmap .os-rm-footer>*{flex:1}
 #strideProgramRoadmap .os-rm-footer small{font-size:.68rem;align-self:center;line-height:1.2}
 #strideProgramRoadmap .os-rm-priority{background:color-mix(in srgb,var(--accent,#79bba4) 15%,transparent);border-color:var(--accent,#79bba4)}
 @media(orientation:landscape) and (max-height:515px){
   #strideProgramRoadmap[open]{grid-template-columns:minmax(0,.92fr) minmax(0,1.08fr);grid-template-rows:auto auto minmax(0,1fr) auto;gap:7px}
   #strideProgramRoadmap .os-rm-head,#strideProgramRoadmap .os-rm-footer{grid-column:1/-1}
   #strideProgramRoadmap .os-rm-hero{grid-area:2/1/4/2;align-content:center}
   #strideProgramRoadmap .os-rm-tabs{grid-area:2/2}
   #strideProgramRoadmap .os-rm-body{grid-area:3/2}
 }
 </style>
 <header class="os-rm-head">${button('‹','aria-label="Retour" data-rm-close')}<div><small>Feuille de route du Coach</small><h2 id="strideProgramRoadmapTitle" tabindex="-1">Mon programme</h2></div></header>
 <section class="os-rm-hero"><div class="os-rm-name">${glyph}<h3 title="${esc(p?.name||'Ton prochain programme')}">${esc(p?.name||'Ton prochain programme')}</h3></div>${p?'<div class="os-rm-metrics">'+tile(p.weeks,p.weeks===1?'semaine':'semaines')+tile(p.total,strideRecoveryWeekSummary(p)?'créneaux':'séances')+tile(target||'—',Number(d.lastDuration)?'min / séance':'min · par défaut')+'</div>':''}</section>`;
 if(p){
   dlg.insertAdjacentHTML('beforeend','<div class="os-rm-tabs" role="group" aria-label="Dans mon programme">'+tabs.map((t,i)=>button(t,'data-rm-tab="'+i+'" aria-pressed="'+(i===0)+'"')).join('')+'</div><div class="os-rm-body"><div class="os-rm-display" aria-live="polite"></div><div class="os-rm-pager" hidden>'+button('‹','data-rm-prev aria-label="Lire la page précédente"')+'<output></output>'+button('›','data-rm-next aria-label="Lire la suite"')+'</div></div><footer class="os-rm-footer">'+
    (page==='journey'?'':button('Voir mon parcours','class="os-rm-priority" data-rm-journey'))+
    (d.active?'<small>Ajustements après la séance en cours.</small>':p.trial?'':p.completed>=p.total?button('Bilan du programme','data-rm-settings="bilan"'):button('Réglages','data-rm-settings="reglages"')+button('Réévaluer','data-rm-settings="reevaluer"'))+'</footer>');
 }else dlg.insertAdjacentHTML('beforeend','<div></div><div class="os-rm-display"><p>Choisis tes objectifs pour préparer un programme avec ton Coach.</p></div><footer class="os-rm-footer">'+button('Définir mes objectifs','class="os-rm-priority" data-rm-goals')+'</footer>');
 let section=0,chunk=0,pages=[];
 const display=dlg.querySelector('.os-rm-display'),pager=dlg.querySelector('.os-rm-pager');
 const renderItems=items=>{display.replaceChildren(...items.map(([heading,body])=>{
   const row=document.createElement('div'),h=document.createElement('strong'),p=document.createElement('p');
   row.className='os-rm-item';h.textContent=heading;p.textContent=body;row.append(h,p);return row;
 }))};
 function draw(){
   renderItems(pages[chunk]||[]);
   pager.querySelector('output').textContent=(chunk+1)+' / '+pages.length;
   pager.querySelector('[data-rm-prev]').disabled=chunk===0;
   pager.querySelector('[data-rm-next]').disabled=chunk>=pages.length-1;
 }
 function fit(){
   // Measure real wrapped text. Paginate on word boundaries rather than shrinking type or clipping copy.
   const rows=sections[section],fits=items=>{renderItems(items);const box=display.getBoundingClientRect();return display.scrollHeight<=display.clientHeight+1&&[...display.children].every(row=>{const r=row.getBoundingClientRect();return r.top>=box.top&&r.bottom<=box.bottom})};
   let full=dlg.querySelector('.os-rm-name h3').textContent;
   const title=dlg.querySelector('.os-rm-name h3');
   const needsFullTitle=section===0&&title.scrollHeight>title.clientHeight+1;
   const source=needsFullTitle?[['Intitulé du programme',full],...rows]:rows;
   pager.hidden=true;pages=[];
   if(fits(source)){pages=[source];chunk=0;draw();return;}
   pager.hidden=false;
   let bucket=[];
   for(const [heading,body] of source){
     if(fits([...bucket,[heading,body]])){bucket.push([heading,body]);continue;}
     if(bucket.length){pages.push(bucket);bucket=[];}
     if(fits([[heading,body]])){bucket=[[heading,body]];continue;}
     const words=String(body).match(/\S+\s*/gu)||[''];
     while(words.length){
       let lo=1,hi=words.length,max=0;
       while(lo<=hi){const mid=(lo+hi)>>1;if(fits([[heading,words.slice(0,mid).join('').trimEnd()]])){max=mid;lo=mid+1}else hi=mid-1;}
       if(!max&&words[0].length>12){const word=words.shift(),chars=Array.from(word);words.unshift(chars.slice(0,8).join(''),chars.slice(8).join(''));continue;}
       const piece=words.splice(0,max||1).join('').trimEnd();
       if(words.length)pages.push([[heading,piece]]);else bucket=[[heading,piece]];
     }
   }
   if(bucket.length)pages.push(bucket);
   chunk=Math.max(0,Math.min(chunk,pages.length-1));draw();
 }
 dlg.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-rm-close'))dlg.close();
   if(b.hasAttribute('data-rm-goals')){dlg.close();goalEditor(true);}
   if(b.hasAttribute('data-rm-journey')){dlg.close();show('journey');}
   if(b.dataset.rmSettings)strideRoadmapSettings(trigger,b.dataset.rmSettings);
   if(b.dataset.rmTab!==undefined){section=Number(b.dataset.rmTab);chunk=0;dlg.querySelectorAll('[data-rm-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fit();}
   if(b.hasAttribute('data-rm-prev')&&chunk>0){chunk--;draw();if(pager.querySelector('[data-rm-prev]').disabled)pager.querySelector('[data-rm-next]').focus();}
   if(b.hasAttribute('data-rm-next')&&chunk<pages.length-1){chunk++;draw();if(pager.querySelector('[data-rm-next]').disabled)pager.querySelector('[data-rm-prev]').focus();}
 });
 const observer=p?new ResizeObserver(fit):null;
 dlg.addEventListener('close',()=>{observer?.disconnect();dlg.remove();if(!document.querySelector('dialog[open]')&&trigger?.isConnected)trigger.focus()},{once:true});
 document.body.appendChild(dlg);dlg.showModal();dlg.querySelector('h2').focus();
 if(p){fit();observer.observe(dlg);}
}
