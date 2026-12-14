/* OneStride multi-recipient picker. Switch searches without losing checked identities. */
function strideRecipientPicker(dlg,{inputId,lookup,current,sendBatch,max=12,selectedLabel='Choisis une ou plusieurs personnes.'}){
 if(!document.getElementById('stride-recipient-picker-style')){
  const style=document.createElement('style');style.id='stride-recipient-picker-style';
  style.textContent=`
   .stride-recipient-grid{display:grid;gap:.45rem;margin-block:.6rem}
   .stride-recipient-grid button{display:flex;align-items:center;justify-content:space-between;text-align:left;gap:.6rem;width:100%;margin:0}
   .stride-recipient-grid button[aria-pressed=true]{border:2px solid var(--accent,currentColor)}
   .stride-recipient-picked{display:flex;flex-wrap:wrap;gap:.35rem;margin-block:.55rem}
   .stride-recipient-picked:empty{display:none}
   .stride-recipient-picked button{width:auto;margin:0;padding:.3rem .6rem;min-height:38px;overflow-wrap:anywhere}
   .stride-recipient-check{font-weight:750;color:var(--accent,currentColor)}
   .stride-share-mode{white-space:normal!important;text-wrap:balance;min-height:52px}
  `;document.head.append(style);
 }
 const input=dlg.querySelector('#'+inputId),status=dlg.querySelector('[data-share-status]'),result=dlg.querySelector('[data-share-results]');
 const pickedNode=dlg.querySelector('[data-share-picked]'),send=dlg.querySelector('[data-share-send]'),close=dlg.querySelector('[data-share-close]');
 if(!input||!status||!result||!pickedNode||!send||!close)return;
 const picked=new Map(),sent=new Set();let timer,busy=false,hits=[],version=0;
 function animateSelected(){
  pickedNode.replaceChildren();
  for(const [id,handle] of picked){
   const b=document.createElement('button');b.type='button';b.textContent=handle+' ×';b.disabled=busy;
   b.setAttribute('aria-label','Retirer '+handle+' de la sélection');
   b.onclick=()=>{picked.delete(id);refresh();};pickedNode.append(b);
  }
  send.disabled=busy||!picked.size;
  send.textContent=busy?'Envoi en cours…':picked.size>1?'Envoyer '+picked.size+' invitations':'Envoyer l’invitation';
 }
 function refresh(){
  animateSelected();result.replaceChildren();
  for(const hit of hits){
   if(!hit||typeof hit.id!=='string'||typeof hit.handle!=='string'||sent.has(hit.id))continue;
   const b=document.createElement('button');b.type='button';b.disabled=busy;
   b.setAttribute('aria-pressed',String(picked.has(hit.id)));
   const label=document.createElement('span');label.textContent=hit.handle;
   const check=document.createElement('span');check.className='stride-recipient-check';check.setAttribute('aria-hidden','true');check.textContent=picked.has(hit.id)?'✓':'＋';
   b.append(label,check);result.append(b);
   b.onclick=()=>{
    if(!current()||busy)return;
    if(picked.has(hit.id))picked.delete(hit.id);
    else if(picked.size>=max){status.textContent='Tu peux sélectionner jusqu’à '+max+' personnes par envoi.';return;}
    else picked.set(hit.id,hit.handle);
    status.textContent=picked.size?picked.size+' sélectionné'+(picked.size>1?'s':'')+'. Tu peux continuer la recherche.':selectedLabel;
    refresh();
   };
  }
 }
 input.addEventListener('input',()=>{
  clearTimeout(timer);const request=++version,t=input.value.trim();hits=[];refresh();
  if(t.length<2){status.textContent=picked.size?'Ta sélection est gardée. Tape au moins deux caractères.':'Tape au moins deux caractères.';return;}
  timer=setTimeout(async()=>{
   if(!current()||busy||request!==version)return;status.textContent='Recherche…';
   try{
    const rows=await lookup(t);
    if(!current()||busy||request!==version)return;
    hits=Array.isArray(rows)?rows:[];refresh();
    status.textContent=hits.some(hit=>!sent.has(hit.id))?selectedLabel:'Aucun autre identifiant ne correspond.';
   }catch(e){if(current()&&request===version)status.textContent=e?.message||'Recherche indisponible.';}
  },280);
 });
 send.addEventListener('click',async()=>{
  if(!current()||busy||!picked.size)return;
  busy=true;input.disabled=true;close.disabled=true;++version;clearTimeout(timer);refresh();status.textContent='Envoi des invitations…';
  let failed=[];
  try{
   const batch=[...picked].map(([id,handle])=>({id,handle}));
   const outcomes=await sendBatch(batch);
   if(!current())return;
   const ok=[];
   for(const hit of batch){
    const x=outcomes.find(v=>v.id===hit.id);
    if(x?.ok){sent.add(hit.id);picked.delete(hit.id);ok.push(hit.handle);}
    else failed.push(hit.handle+(x?.error?' : '+x.error:''));
   }
   status.textContent=(ok.length?(ok.length===1?'Invitation envoyée à ':'Invitations envoyées à ')+ok.join(', ')+'. ':'')+
     (failed.length?'À réessayer : '+failed.join(' ; '):'Tu peux commencer sans attendre.');
  }catch(e){if(current())status.textContent=e?.message||'Les invitations n’ont pas pu être confirmées. Réessaie.';}
  finally{busy=false;if(dlg.isConnected){input.disabled=false;close.disabled=false;refresh();}}
 });
 close.addEventListener('click',()=>{if(!busy)dlg.close()});
 dlg.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 dlg.addEventListener('close',()=>{clearTimeout(timer);dlg.remove();},{once:true});
 refresh();
}
function strideRecipientPickerMarkup(inputId){
 return '<label>Rechercher un identifiant<input id="'+inputId+'" type="search" maxlength="40" placeholder="Ex. Claire" autocomplete="off"></label>'+
  '<p data-share-status role="status">Tape le début d’un identifiant.</p><div class="stride-recipient-picked" data-share-picked aria-label="Personnes sélectionnées"></div>'+
  '<div class="stride-recipient-grid" data-share-results></div><button type="button" class="primary" data-share-send disabled>Envoyer l’invitation</button>'+
  '<button type="button" data-share-close>Fermer</button>';
}
function stridePrepareChoices(canShare){
 if(!canShare)return btn('Préparer cette séance','strideSaveOnce()',true);
 return '<button class="stride-share-mode" type="button" onclick="strideSaveOnce()"><b>Préparer pour moi</b><small>Sans invitation</small></button>'+
  '<button class="stride-share-mode" type="button" onclick="strideSaveOnce(true)"><b>Préparer et partager</b><small>Avec un ou plusieurs utilisateurs OneStride</small></button>';
}

/* OneStride Démo: shares are scoped to this browser's local profiles. No network. */
'use strict';

let strideDemoCheckVideo=null;
function strideDemoIdKey(value){return String(value??'').trim().normalize('NFC').toLocaleLowerCase('fr-FR')}
function strideDemoIdValid(input,current){
 const key=strideDemoIdKey(input.value);
 const changed=key!==strideDemoIdKey(profiles.items[current]?.name);
 const taken=changed&&Object.entries(profiles.items).some(([id,p])=>id!==current&&strideDemoIdKey(p.name)===key);
 const error=!key?'Renseigne ton identifiant.':taken?'Identifiant déjà utilisé. Choisis-en un autre.':'';
 input.setCustomValidity(error);
 if(error){input.reportValidity();return false}
 return true;
}
function strideDemoShareTitle(q){
 const names=Array.isArray(q?.sharedRecipients)?q.sharedRecipients.filter(x=>typeof x==='string'):[];
 return names.length?'Séance ponctuelle partagée avec '+names.join(', '):'';
}
function strideDemoShares(data=d){return Array.isArray(data?.strideDemoShares)?data.strideDemoShares:[]}
function strideDemoFindShare(id){return strideDemoShares().find(x=>x.id===id)}
function strideDemoOnceTarget(q){
 const template=document.createElement('template');template.innerHTML=routeDuration();
 return Number(document.getElementById('duration')?.value||template.content.querySelector('select')?.value)||strideDefaultDuration();
}
function strideDemoPlan(spec,q,target){
 const fields=['sets','reps','rest','minutes','holdSeconds','intensity'];
 const mediaFields=['id','title','seconds','lang','minAge','maxAge','gear','approved','junior','sportJunior','catalog','intensity','kind','format','start'];
 const pick=(obj,keys)=>Object.fromEntries(keys.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,structuredClone(obj[k])]));
 return {plan:[...spec.plan],details:Object.fromEntries(spec.plan.map(k=>[k,pick(spec.details[k],fields)])),
  videoMeta:Object.fromEntries(spec.plan.filter(k=>spec.videoMeta?.[k]).map(k=>[k,pick(spec.videoMeta[k],mediaFields)])),
  kind:spec.kind,duration:spec.duration,target,effortApplied:spec.effortApplied,focus:q.focus,effort:strideOnceEffort(q),
  easy:q.easy===true};
}
function strideDemoSharedHealthIssue(){
 const readiness=readinessState();
 if(readiness.level==='stop')
  return readiness.reasons?.[0]||'Le Coach ne propose pas de nouvelle séance actuellement.';
 if(!coachScreenAllows(d.coachScreen))
  return 'Le Coach suspend les nouvelles séances. Vérifie tes restrictions avant de reprendre.';
 return '';
}
function strideDemoSharedCheck(plan){
 const healthIssue=strideDemoSharedHealthIssue();
 if(healthIssue)return healthIssue;
 if(strideJunior()&&(['push','strong'].includes(plan.effort)||plan.duration>strideMax()))
  return 'Cette séance ne correspond pas aux limites de ton profil.';
 for(const video of Object.values(plan.videoMeta||{}))strideRegisterVideo(video);
 const prev=strideOncePlanning,prevVideo=strideDemoCheckVideo;
 strideOncePlanning=plan;strideDemoCheckVideo=plan.videoMeta;
 try{
  const blocked=plan.plan.filter(k=>!safeAvailable(k));
  return blocked.length?'Séance non lancée : exercice incompatible avec ton matériel ou tes restrictions ('+blocked.map(k=>E[k]?.[0]||k).join(', ')+').':'';
 }finally{strideOncePlanning=prev;strideDemoCheckVideo=prevVideo}
}
function strideDemoSenderSpec(q){
 const plan=q.sharedPlan,error=strideDemoSharedCheck({...plan,noArm:q.noArm,noJump:q.noJump});
 const details=structuredClone(plan.details);
 for(const k of plan.plan){if(Object.hasOwn(q.sharedOwnKg||{},k))details[k].onceKg=q.sharedOwnKg[k]}
 return strideRouteOrdered({...structuredClone(plan),details,valid:!error,warnings:error?[error]:[]},strideRouteOnceKey(q,plan.target),'preserve');
}
function strideDemoSharePicker(){
 const q=d.strideOnce;
 if(!q||q.done||d.active)return;
 const target=q.sharedPlan?.target||strideDemoOnceTarget(q);
 const preview=q.sharedPlan?strideDemoSenderSpec(q):strideOncePrescription(target,q,true);
 if(!preview.valid)return alert('Prépare une séance compatible avant de la partager.');
 const plan=q.sharedPlan||strideDemoPlan(preview,q,target),from=profiles.current;
 document.getElementById('strideUpcomingSession')?.close();
 document.getElementById('strideSharePicker')?.remove();
 const dlg=document.createElement('dialog');dlg.id='strideSharePicker';
 dlg.innerHTML='<h2>Inviter des utilisateurs OneStride</h2><p>Dans la Démo, le partage reste entre les profils de cet appareil.</p>'+strideRecipientPickerMarkup('strideShareQuery');
 document.body.append(dlg);dlg.showModal();
 const current=()=>dlg.isConnected&&profiles.current===from&&d.strideOnce===q&&!d.active;
 strideRecipientPicker(dlg,{inputId:'strideShareQuery',current,
  lookup(t){
   const key=strideDemoIdKey(t);
   return Object.entries(profiles.items).filter(([id,p])=>id!==from&&strideDemoIdKey(p.name).startsWith(key))
    .sort((a,b)=>a[1].name.localeCompare(b[1].name,'fr')).map(([id,p])=>({id,handle:p.name}));
  },
  async sendBatch(batch){
   if(!current())return [];
   const snapshots=[],outcomes=[];
   const oldPlan=q.sharedPlan,oldKg=q.sharedOwnKg,oldDuration=q.duration,oldRecipients=q.sharedRecipients;
   for(const hit of batch){
    const p=profiles.items[hit.id];
    if(!p||!p.data||hit.id===from){outcomes.push({id:hit.id,ok:false,error:'Profil introuvable.'});continue}
    const shares=strideDemoShares(p.data);
    if(!shares.some(x=>x.sender===from&&x.sourceId===q.id)){
     snapshots.push([p,p.data.strideDemoShares]);
     p.data.strideDemoShares=[...shares,{id:crypto.randomUUID(),sourceId:q.id,sender:from,senderName:profiles.items[from].name,plan:structuredClone(plan),status:'pending',created:Date.now()}];
    }
    outcomes.push({id:hit.id,ok:true});
   }
   if(!outcomes.some(x=>x.ok))return outcomes;
   q.sharedPlan=plan;q.sharedRecipients=[...new Set([...(q.sharedRecipients||[]),...batch.filter(x=>outcomes.some(o=>o.id===x.id&&o.ok)).map(x=>x.handle)])];
   q.duration=target;q.sharedOwnKg??=Object.fromEntries(plan.plan.filter(k=>Number.isFinite(preview.details[k]?.onceKg)).map(k=>[k,preview.details[k].onceKg]));
   try{persistProfiles()}catch{
    for(const [p,shares] of snapshots)p.data.strideDemoShares=shares;
    q.sharedPlan=oldPlan;q.sharedOwnKg=oldKg;q.duration=oldDuration;q.sharedRecipients=oldRecipients;
    throw Error('Impossible d’enregistrer les invitations sur cet appareil.');
   }
   render();return outcomes;
  }
 });

}
function strideDemoInvitePrompt(){
 if(!profiles.current||document.body.dataset.page==='welcome'||document.querySelector('dialog[open]'))return;
 const share=strideDemoShares().find(x=>x.status==='pending');
 if(!share)return;
 const dlg=document.createElement('dialog');dlg.id='strideShareInvite';
 dlg.innerHTML='<h2>Invitation OneStride</h2><p>'+esc(share.senderName)+' souhaite partager une séance ponctuelle avec toi.</p>'+
  btn('Accepter','strideDemoAnswerShare("'+share.id+'",true)',true)+btn('Refuser','strideDemoAnswerShare("'+share.id+'",false)');
 dlg.addEventListener('cancel',e=>e.preventDefault());
 document.body.append(dlg);dlg.showModal();
}
function strideDemoAnswerShare(id,accept,returnToProgram=false){
 const x=strideDemoFindShare(id);
 if(!x||d.active&&returnToProgram||(!['pending','refused'].includes(x.status)&&!(returnToProgram&&!accept&&x.status==='accepted'))||!accept&&x.status==='refused')return;
 const previous=structuredClone(x);
 x.status=accept?'accepted':'refused';x.answered=Date.now();
 try{persistProfiles()}catch{Object.assign(x,previous);if(!Object.hasOwn(previous,'answered'))delete x.answered;return alert('Impossible d’enregistrer ta réponse sur cet appareil.')}
 document.getElementById('strideShareInvite')?.remove();
 document.getElementById('strideSharePreview')?.close();
 if(accept)strideSharedHomeSet(x.id);else render();
}
function strideDemoRemoveRefusal(id){
 const x=strideDemoFindShare(id);
 if(x?.status!=='refused'||!confirm('Supprimer cette invitation refusée du Journal ?'))return;
 const previous=strideDemoShares();
 d.strideDemoShares=previous.filter(share=>share!==x);
 try{persistProfiles()}catch{d.strideDemoShares=previous;return alert('Impossible de supprimer cette invitation sur cet appareil.')}
 render();
}
function strideDemoReadyCards(){
 return strideDemoShares().filter(x=>x.status==='accepted').map(x=>
  '<section class="journey-summary"><small>HORS PROGRAMME</small><h2>Séance ponctuelle partagée avec '+esc(x.senderName)+'</h2>'+
  '<p>'+esc(strideSharedDurationText(x.plan.target,Math.round(x.plan.duration)))+'</p>'+
  btn('Voir les exercices','strideDemoPreviewShare("'+x.id+'")')+
  (d.active?'<p>Termine ta séance en cours pour commencer celle-ci.</p>':
   btn('Afficher sur l’accueil','strideSharedHomeSet("'+x.id+'")'))+'</section>').join('');
}
function strideDemoPreviewShare(id){
 const x=strideDemoFindShare(id);
 if(!x||!['accepted','refused'].includes(x.status))return;
 document.getElementById('strideSharePreview')?.remove();
 const dlg=document.createElement('dialog');dlg.id='strideSharePreview';
 const key=strideRouteSharedKey(id,x.plan.target);
 const spec=strideRouteOrdered({...x.plan,valid:true},key,'preserve');
 const error=strideDemoSharedCheck(spec);
 const editable=x.status==='accepted'&&!error&&!d.active&&spec.plan.filter(k=>!strideRouteFixed(k)).length>1;
 const entries=strideRouteList(strideRouteRows(spec,editable),editable);
 dlg.innerHTML='<h2>Séance ponctuelle partagée</h2><p>Par '+esc(x.senderName)+' · '+esc(strideSharedDurationText(x.plan.target,Math.round(x.plan.duration)))+'</p>'+
  (error?'<p role="status" data-stride-share-safety>'+esc(error)+'</p>':'')+entries+
  (x.status==='refused'?btn('Accepter','strideDemoAnswerShare("'+id+'",true)',true):'')+
  btn('Fermer','this.closest("dialog").close()');
 dlg.addEventListener('close',()=>dlg.remove(),{once:true});document.body.append(dlg);if(editable)strideRouteBindEditor(dlg,spec,key);dlg.showModal();
}
function strideDemoStartShare(id){
 const x=strideDemoFindShare(id);
 if(!x||x.status!=='accepted')return;
 if(d.active)return alert('Termine ta séance en cours avant de lancer celle-ci.');
 const healthIssue=strideDemoSharedHealthIssue();if(healthIssue)return alert(healthIssue);
 if(!confirmInitialCoachScreen())return;
 if(d.strideGymConfirmed!==true||gyms[d.gym]?.archived){document.getElementById('strideSharePreview')?.close();strideConfirmExistingGym();return}
 const spec=strideRouteOrdered({...x.plan,valid:true},strideRouteSharedKey(id,x.plan.target),'preserve'),error=strideDemoSharedCheck(spec);
 if(error)return alert(error);
 const details=structuredClone(spec.details);
 for(const k of spec.plan){
  const personal=stridePrefillLastSet(k);
  if(Number.isFinite(personal?.kg))details[k].onceKg=personal.kg;
 }
 d.active={sharedPeer:x.senderName,once:{focus:spec.focus,easy:spec.easy,effort:spec.effort,effortApplied:spec.effortApplied,shared:true,incomingId:id},supplemental:true,
  coachNotes:[],plan:[...spec.plan],originalPlan:[...spec.plan],originalPrescription:structuredClone(details),prescription:details,sessionKind:spec.kind,
  sessionName:'Séance ponctuelle partagée',videoMeta:structuredClone(spec.videoMeta),i:0,s:0,logs:[],start:Date.now(),mins:spec.duration,
  targetMinutes:spec.target,plannedMinutes:spec.duration,gym:gymName(),rest:0,skips:[],deferred:[],programId:null,sets:2};
 x.status='started';
 try{persistProfiles()}catch{d.active=null;x.status='accepted';return alert('Impossible d’enregistrer le départ sur cet appareil.')}
 document.getElementById('strideSharePreview')?.close();show('train');
}
function strideDemoRefusalRows(){
 const rows=strideDemoShares().filter(x=>x.status==='refused').sort((a,b)=>b.answered-a.answered);
 return rows.length?'<details class="journalgroup" open><summary><b>Invitations refusées</b><span>'+rows.length+'</span></summary>'+
  rows.map(x=>'<button class="sessiontile compactjournal" data-stride-refusal="'+x.id+'" onclick="strideDemoPreviewShare(&quot;'+x.id+'&quot;)"><span class="sessionicon status-cancelled">×</span><span class="sessioninfo"><strong>Séance ponctuelle partagée</strong><span class="journalstatus cancelled">Refusée</span><small>Par '+esc(x.senderName)+' · '+esc(sessionDate(x.answered))+'</small></span><span class="sessionchevron">›</span></button>').join('')+'</details>':'';
}
