/* Parcours session sheet, not applied to recovery/Journal exercise cards. */
function strideParcoursSessionSheet(dlg,{source=null,name='',status='',state='future',ordinal=null,active=false}={}){
 const list=dlg.querySelector('[data-stride-route-list]'),head=dlg.querySelector('header');
 if(!list||!head)return false; // Any blocked/safety-only screen keeps its original structure.
 dlg.classList.remove('ux266-preview','ux266-sorting');dlg.classList.add('os-session-sheet');
 if(active)dlg.dataset.osSheetActive='';
 dlg.setAttribute('aria-labelledby','osSheetTitle');
 head.classList.add('os-sheet-head');
 const back=head.querySelector('button');if(!back)return false;
 const smallLabel=source?.matches('.os-par-row')?source.querySelector('small')?.textContent.trim():null;
 const sourceStatus=smallLabel||status;
 const sourceState=source?.matches('.os-par-row')?['future','next','active','part','done','past'].find(s=>source.classList.contains('os-par-'+s)):null;
 const stateClass=sourceState||state;
 const sourceBadge=source?.matches('.os-par-row')?source.querySelector(':scope > i')?.textContent:null;
 const cleanName=source?.matches('.os-par-row')?source.querySelector('b')?.textContent.trim():null;
 const title=cleanName||((Number.isInteger(ordinal)&&ordinal>0?'Séance '+ordinal+' · ':'')+name);
 const card=document.createElement('div');card.className='os-par-row os-par-'+stateClass+' os-sheet-session';
 card.innerHTML='<i aria-hidden="true">'+esc(sourceBadge||({active:'▶',next:'→',part:'◐',future:'○'})[stateClass]||'○')+'</i>'+
   '<div><h2 tabindex="-1" id="osSheetTitle">'+esc(title)+'</h2><small>'+esc(sourceStatus)+'</small></div>';
 const sourceTitle=source?.matches('.os-par-row')?source.querySelector('b'):null;
 if(sourceTitle){
  const from=getComputedStyle(sourceTitle),to=card.querySelector('h2').style;
  for(const name of ['fontFamily','fontSize','fontWeight','lineHeight'])to[name]=from[name];
 }
 head.replaceChildren(back,card);
 // Some touch browsers suppress the click after an earlier captured drag. A fresh
 // short tap on the original back button may still close this exact sheet.
 let backTap=null;
 back.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&e.isPrimary&&e.button===0)backTap={id:e.pointerId,x:e.clientX,y:e.clientY};
 });
 back.addEventListener('pointercancel',()=>{backTap=null});
 back.addEventListener('pointerup',e=>{
  const tap=backTap;backTap=null;
  if(!tap||tap.id!==e.pointerId||e.pointerType!=='touch'||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>8||
    !back.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
  // Wait for the normal native click first; this is a fallback, not a second route.
  setTimeout(()=>{if(dlg.isConnected&&dlg.open&&back.isConnected)dlg.close()},100);
 });
 const notes=document.createElement('details');notes.className='os-sheet-notes';
 const summary=document.createElement('summary');summary.textContent='Infos sur cette séance';notes.append(summary);
 const protectedActions=[];
 for(const node of [...dlg.children]){
  if(node===head||node===list)continue;
  if(node.hasAttribute('data-stride-route-status')){node.classList.add('ux266-only-sr');continue;}
  if(node.matches('button')&&node.textContent.trim()==='Fermer'&&!node.hasAttribute('data-stride-pass-recovery')){node.remove();continue;}
  if(node.matches('[data-stride-pass-recovery],[role="alert"]')){protectedActions.push(node);continue;}
  // Existing contextual notices are still readable in the same page. Their handlers remain bound.
  notes.append(node);
 }
 const body=document.createElement('div');body.className='os-sheet-layout';dlg.append(body);body.append(list);
 for(const a of protectedActions)body.append(a);
 if(notes.children.length>1)body.append(notes);
 list.setAttribute('aria-label','Tous les exercices, dans l’ordre de la séance');
 function decorate(){
  for(const [i,row] of [...list.children].entries()){
   row.style.setProperty('--os-sheet-number','"'+(i+1)+'"');
   row.setAttribute('data-os-position',i+1);
   const renderer=row.querySelector(':scope > .journey-step');
   if(renderer){
    renderer.classList.add('os-sheet-exercise');
    const contents=renderer.querySelector(':scope > div');
    const primary=contents?.querySelector('small:not(.stride-muscle-label)');
    if(primary&&renderer.tagName==='BUTTON'){
     const full=renderer.dataset.consultPrimary||primary.textContent.trim();
     const [dose,...notes]=full.split(' · ');
     if(notes.length&&dose){
      // The exact prescription, including repère/cues, is intact in the common exercise sheet.
      primary.textContent=dose;
      primary.title=full;
     }
    }
   }
   const handle=row.querySelector('[data-route-handle]');
   if(handle){
    handle.setAttribute('aria-describedby','osSheetKeyHelp');
    handle.innerHTML='<svg viewBox="0 0 16 24" fill="currentColor" aria-hidden="true"><circle cx="6" cy="6" r="1.15"/><circle cx="10" cy="6" r="1.15"/><circle cx="6" cy="12" r="1.15"/><circle cx="10" cy="12" r="1.15"/><circle cx="6" cy="18" r="1.15"/><circle cx="10" cy="18" r="1.15"/></svg>';
   }
  }
  dlg.dataset.osCount=String(list.children.length);
 }
 const keyHelp=document.createElement('span');keyHelp.id='osSheetKeyHelp';keyHelp.className='ux266-only-sr';
 keyHelp.textContent='Glisse avec la poignée. Au clavier : flèche haute rapproche du début, flèche basse rapproche de la fin.';
 dlg.append(keyHelp);
 function fit(){
  if(!dlg.isConnected||!dlg.open)return;
  dlg.removeAttribute('data-os-overflow');
  dlg.toggleAttribute('data-os-dense',list.children.length>=9&&innerWidth<380);
  dlg.toggleAttribute('data-os-two-cols',innerWidth>=560&&innerWidth>innerHeight);
  const over=()=>dlg.scrollHeight>dlg.clientHeight+1||list.scrollWidth>list.clientWidth+1;
  if(over()&&innerWidth>=310&&!dlg.hasAttribute('data-os-two-cols')){
   const singleHeight=dlg.scrollHeight;dlg.setAttribute('data-os-two-cols','');
   if(over()&&dlg.scrollHeight>=singleHeight)dlg.removeAttribute('data-os-two-cols');
  }
  if(over())dlg.setAttribute('data-os-overflow','');
 }
 decorate();fit();
 const observer=new MutationObserver(records=>{
  if(records.some(r=>r.target===list)){decorate();fit();}
 });
 observer.observe(list,{childList:true});
 window.addEventListener('resize',fit);
 notes.addEventListener('toggle',fit);
 dlg.addEventListener('close',()=>{observer.disconnect();window.removeEventListener('resize',fit)},{once:true});
 card.querySelector('h2').focus({preventScroll:true});
 return true;
}
