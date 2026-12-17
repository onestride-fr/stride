function strideJourneyPager(panel){
 return '<div class="ux266-pager" aria-label="Pagination"><button type="button" data-ux-prev aria-label="Page précédente">‹</button><output aria-live="polite"></output><button type="button" data-ux-next aria-label="Page suivante">›</button></div>';
}
function strideJourneyPage(rows,delta=0,focusIndex=-1){
 const pager=rows.nextElementSibling;
 if(!pager?.classList.contains('ux266-pager')||!rows.getClientRects().length)return;
 const small=innerHeight<680||innerWidth<365,landscape=matchMedia('(orientation:landscape) and (max-height:550px)').matches;
 const limit=rows.hasAttribute('data-ux-options')?1:landscape?1:small?2:4;
 const count=rows.children.length,pages=Math.max(1,Math.ceil(count/limit));
 const current=Math.max(0,Math.min(pages-1,focusIndex>=0?Math.floor(focusIndex/limit):Number(rows.dataset.uxPage||0)+delta));
 rows.dataset.uxPage=current;
 Array.from(rows.children).forEach((el,k)=>el.classList.toggle('ux266-offpage',k<current*limit||k>=(current+1)*limit));
 pager.hidden=pages<=1;
 const prev=pager.querySelector('[data-ux-prev]'),next=pager.querySelector('[data-ux-next]');
 prev.onclick=()=>strideJourneyPage(rows,-1);next.onclick=()=>strideJourneyPage(rows,1);
 prev.disabled=current===0;next.disabled=current===pages-1;
 pager.querySelector('output').textContent=(current+1)+' / '+pages;
}
function strideJourneySetTab(name){
 const root=app.querySelector('.ux266-journey');if(!root)return;
 for(const el of root.querySelectorAll('[data-ux-panel]'))el.hidden=el.dataset.uxPanel!==name;
 for(const b of root.querySelectorAll('[data-ux-tab]'))b.setAttribute('aria-pressed',String(b.dataset.uxTab===name));
 for(const list of root.querySelectorAll('[data-stride-journey-week-rows],[data-ux-itinerary],[data-ux-options]'))strideJourneyPage(list);
}
function strideJourneyCompactPreview(dlg){
 const list=dlg.querySelector('[data-stride-route-list]');if(!list)return;
 dlg.classList.add('ux266-preview');
 list.insertAdjacentHTML('afterend',strideJourneyPager('exercise'));
 const commands=Array.from(dlg.children).filter(el=>el!==list&&el!==list.nextElementSibling&&!el.matches('header'));
 let index=0,toolbar=document.createElement('div');
 toolbar.className='ux266-preview-toolbar';
 const mayOrganize=!!list.querySelector('[data-route-handle]');
 toolbar.innerHTML='<button type="button" aria-pressed="true">Exercices</button><button type="button" aria-pressed="false">Consignes</button>'+(mayOrganize?'<button type="button" aria-pressed="false">Organiser</button>':'');
 const notes=document.createElement('div');notes.className='ux266-preview-notes';notes.hidden=true;
 const page=document.createElement('div');page.className='ux266-preview-note';notes.append(page);
 const update=()=>{commands.forEach((el,k)=>{if(!el.matches('[data-stride-route-status]'))el.hidden=k!==index;});notes.querySelector('output').textContent=(index+1)+' / '+commands.length;notes.querySelector('[data-ux-prev]').disabled=index===0;notes.querySelector('[data-ux-next]').disabled=index===commands.length-1;};
 for(const el of commands){if(el.matches('[data-stride-route-status]')){el.classList.add('ux266-only-sr');continue;}page.append(el);}
 notes.insertAdjacentHTML('beforeend',strideJourneyPager('notes'));
 notes.querySelector('[data-ux-prev]').onclick=()=>{if(index>0){index--;update()}};
 notes.querySelector('[data-ux-next]').onclick=()=>{if(index<commands.length-1){index++;update()}};
 const [ex,more,sort]=toolbar.children;
 const pick=mode=>{const isNotes=mode==='info',isSort=mode==='sort';notes.hidden=!isNotes;list.hidden=isNotes;list.nextElementSibling.hidden=isNotes;ex.setAttribute('aria-pressed',String(mode==='view'));more.setAttribute('aria-pressed',String(isNotes));sort?.setAttribute('aria-pressed',String(isSort));dlg.classList.toggle('ux266-sorting',isSort);if(!isNotes)strideJourneyPage(list);};
 ex.onclick=()=>pick('view');more.onclick=()=>pick('info');if(sort)sort.onclick=()=>pick('sort');
 dlg.querySelector('header').after(toolbar);dlg.append(notes);update();
 function addArrows(){
  for(const handle of list.querySelectorAll('[data-route-handle]')){
   if(handle.parentElement.querySelector('[data-ux-order]'))continue;
   const box=document.createElement('span');box.className='ux266-order';box.dataset.uxOrder='';
   for(const [key,mark,label] of [['ArrowUp','↑','Monter cet exercice'],['ArrowDown','↓','Descendre cet exercice']]){
    const b=document.createElement('button');b.type='button';b.textContent=mark;b.setAttribute('aria-label',label);
    b.onclick=()=>{const from=Number(handle.dataset.routeHandle);const to=from+(key==='ArrowUp'?-1:1);const next=list.querySelector('[data-route-handle="'+to+'"]');if(!next)return;handle.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}));const repl=list.querySelector('[data-route-handle="'+to+'"]');if(repl){strideJourneyPage(list,0,Array.from(list.children).indexOf(repl.closest('.stride-route-preview-row')||repl.parentElement));repl.focus({preventScroll:true});}};
    box.append(b);
   }
   handle.after(box);
  }
  strideJourneyPage(list);
 }
 const updates=new MutationObserver(entries=>{if(entries.some(x=>x.target===list))addArrows()});updates.observe(list,{childList:true});
 dlg.addEventListener('close',()=>updates.disconnect(),{once:true});addArrows();
}
if(typeof window!=='undefined')window.addEventListener('resize',()=>{for(const list of document.querySelectorAll('.ux266-journey [data-stride-journey-week-rows],.ux266-journey [data-ux-itinerary],.ux266-journey [data-ux-options],.ux266-preview [data-stride-route-list]'))strideJourneyPage(list)});
function journeyMarkup(p,a,h){
 const tabs=[['today','Aujourd’hui'],...(p&&p.weeks?[['weeks','Semaines']]:[]),...(a?[['itinerary','Exercices']]:[]),['options','Options']];
 const title=routeHeader('Mon parcours','');
 let today='',items=[];
 if(a){
  items=journalExercises(a);
  const done=items.filter(x=>x.status==='complete').length;
  today='<small>'+(a.once?'SÉANCE PONCTUELLE':'SÉANCE EN COURS')+'</small><h2>'+esc(a.sessionName||'Ta séance')+'</h2><p>'+done+' / '+items.length+' exercices terminés</p><progress max="'+Math.max(1,items.length)+'" value="'+done+'"></progress>'+btn(a.partial||a.i>=a.plan.length?'Accéder au bilan':'Reprendre la séance',"show('train')",true);
 }else if(d.strideOnce&&!d.strideOnce.done){
  const q=d.strideOnce;today='<small>HORS PROGRAMME</small><h2>'+esc(strideDemoShareTitle(q)||'Séance ponctuelle prête')+'</h2>'+btn('Voir les exercices','stridePreviewPreparedOnce()');
 }else if(p&&p.completed<p.total){
  today='<small>PROCHAINE SÉANCE</small><h2>'+esc(sessionName(p,p.completed))+'</h2><p>Séance '+(p.completed+1)+' / '+p.total+' · '+strideRouteTarget()+' min</p>'+btn('Voir et organiser les exercices','strideUpcomingSession('+p.completed+',this)');
 }else{
  today=p?'<small>CYCLE TERMINÉ</small><h2>'+esc(p.name||'Ton programme')+'</h2>'+btn('Bilan et prochain programme','strideProgramRoadmap(this)',true):'<h2>Aucun programme en cours</h2>'+btn('Mes objectifs','goalEditor()',true);
 }
 if(p)today+='<div class="ux266-progress"><progress value="'+p.completed+'" max="'+Math.max(1,p.total)+'"></progress><p>'+esc(strideCompletionSummary(p,'étapes validées'))+' · semaine '+(strideJourneyCurrentWeek(p)+1)+' / '+p.weeks+'</p></div>';
 const itinerary=a?items.map(x=>{const current=a.plan[a.i],pending=a.plan.slice(a.i).includes(x.k),state=x.k===current&&!a.partial?'current':pending&&!a.partial&&x.status!=='complete'?'future':x.status;return strideJourneyExercise(x,state,({current:'En cours',future:'À venir',complete:'Terminé',partial:'Partiel',skipped:'Non réalisé',unknown:'Non vérifiable'})[state])}).join(''):'';
 return '<div class="ux266-journey">'+title+'<div class="ux266-tabs" role="group" aria-label="Vues du Parcours">'+tabs.map(([id,label])=>'<button type="button" data-ux-tab="'+id+'" onclick="strideJourneySetTab(this.dataset.uxTab)">'+label+'</button>').join('')+'</div>'+
 '<section class="journey-summary" data-ux-panel="today">'+today+'</section>'+
 (p&&p.weeks?'<div data-ux-panel="weeks" hidden>'+strideJourneyWeekBrowser(p,a,h)+'</div>':'')+
 (a?'<section class="journey-summary" data-ux-panel="itinerary" hidden><div data-ux-itinerary>'+itinerary+'</div>'+strideJourneyPager('itinerary')+'</section>':'')+
 '<section class="journey-summary" data-ux-panel="options" hidden><div data-ux-options><div>'+
 (p?btn('Mon programme','strideProgramRoadmap(this)'):'')+btn('Accéder au Journal',"show('history')")+'</div>'+
 (a?.coachNotes?.length?'<section class="journey-summary"><h2>Adaptations du Coach</h2>'+a.coachNotes.map(x=>'<p>'+esc(x)+'</p>').join('')+'</section>':'')+
 strideDemoReadyCards()+'</div>'+strideJourneyPager('options')+'</section></div>';
}
function strideJourneyReadJournalActivities(){
 const recent=externalSportEvents().slice().sort((x,y)=>y.date-x.date).slice(0,3);
 return '<details class="ux266-activity"><summary>Activités hors OneStride</summary>'+
 (recent.length?recent.map(x=>'<p>'+esc(externalSportNames[x.type]||x.type)+' · '+esc(x.minutes)+' min · '+esc(sessionDate(x.date))+'</p>').join(''):'<p>Aucune activité extérieure enregistrée.</p>')+
 '<p>L’ajout depuis le Journal n’est pas encore disponible.</p></details>';
}
