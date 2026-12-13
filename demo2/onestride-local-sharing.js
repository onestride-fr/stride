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
function strideDemoSharedCheck(plan){
 if(!coachScreenAllows(d.coachScreen)||readinessState().level==='stop')
  return 'Le coach suspend les nouvelles séances. Vérifie tes restrictions avant de reprendre.';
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
 dlg.innerHTML='<h2>Partager la séance</h2><p>Dans la démo, tu peux inviter un autre profil de cet appareil.</p><label>Rechercher un identifiant<input id="strideShareQuery" autocomplete="off"></label><div id="strideShareResults"></div>'+btn('Annuler','this.closest("dialog").close()');
 const query=dlg.querySelector('input'),results=dlg.querySelector('#strideShareResults');
 const lookup=()=>{
  results.replaceChildren();
  const key=strideDemoIdKey(query.value);
  if(!key)return;
  const matches=Object.entries(profiles.items).filter(([id,p])=>id!==from&&strideDemoIdKey(p.name).startsWith(key))
   .sort((a,b)=>a[1].name.localeCompare(b[1].name,'fr'));
  if(!matches.length){results.textContent='Aucun identifiant correspondant.';return}
  matches.forEach(([id,p])=>{
   const b=document.createElement('button');b.type='button';b.textContent=p.name;
   b.onclick=()=>{
    results.replaceChildren();
    const label=document.createElement('p');label.textContent='Inviter '+p.name+' à faire cette séance ?';
    const send=document.createElement('button');send.type='button';send.className='primary';send.textContent='Envoyer l’invitation';
    send.onclick=()=>{
     if(profiles.current!==from||d.strideOnce!==q||d.active||profiles.items[id]!==p)return;
     const shares=strideDemoShares(p.data);
     if(shares.some(x=>x.sender===from&&x.sourceId===q.id)){label.textContent='Une invitation a déjà été envoyée à '+p.name+'.';send.remove();return}
     const oldShares=p.data.strideDemoShares,oldPlan=q.sharedPlan,oldKg=q.sharedOwnKg,oldDuration=q.duration,oldRecipients=q.sharedRecipients;
     p.data.strideDemoShares=[...shares,{id:crypto.randomUUID(),sourceId:q.id,sender:from,senderName:profiles.items[from].name,plan:structuredClone(plan),status:'pending',created:Date.now()}];
     q.sharedPlan=plan;q.sharedRecipients=[...new Set([...(q.sharedRecipients||[]),p.name])];q.duration=target;q.sharedOwnKg??=Object.fromEntries(plan.plan.filter(k=>Number.isFinite(preview.details[k]?.onceKg)).map(k=>[k,preview.details[k].onceKg]));
     try{persistProfiles()}catch{
      p.data.strideDemoShares=oldShares;q.sharedPlan=oldPlan;q.sharedOwnKg=oldKg;q.duration=oldDuration;q.sharedRecipients=oldRecipients;
      label.textContent='Impossible d’enregistrer l’invitation sur cet appareil.';return;
     }
     label.textContent='Invitation envoyée à '+p.name+'. Tu peux lancer ta séance sans attendre sa réponse.';
     query.disabled=true;send.remove();dlg.querySelector('button[onclick]').textContent='Fermer';render();
    };
    results.append(label,send);
   };
   results.append(b);
  });
 };
 query.addEventListener('input',lookup);
 dlg.addEventListener('close',()=>dlg.remove(),{once:true});
 document.body.append(dlg);dlg.showModal();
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
function strideDemoAnswerShare(id,accept){
 const x=strideDemoFindShare(id);
 if(!x||!['pending','refused'].includes(x.status)||!accept&&x.status==='refused')return;
 const previous=structuredClone(x);
 x.status=accept?'accepted':'refused';x.answered=Date.now();
 try{persistProfiles()}catch{Object.assign(x,previous);if(!Object.hasOwn(previous,'answered'))delete x.answered;return alert('Impossible d’enregistrer ta réponse sur cet appareil.')}
 document.getElementById('strideShareInvite')?.remove();
 document.getElementById('strideSharePreview')?.close();
 if(accept)show('home');else render();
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
  '<p>≈ '+Math.round(x.plan.duration)+' min</p>'+
  btn('Voir les exercices','strideDemoPreviewShare("'+x.id+'")')+
  (d.active?'<p>Termine ta séance en cours pour commencer celle-ci.</p>':
   btn('Commencer la séance partagée','strideDemoStartShare("'+x.id+'")',true))+'</section>').join('');
}
function strideDemoPreviewShare(id){
 const x=strideDemoFindShare(id);
 if(!x||!['accepted','refused'].includes(x.status))return;
 for(const v of Object.values(x.plan.videoMeta||{}))strideRegisterVideo(v);
 document.getElementById('strideSharePreview')?.remove();
 const dlg=document.createElement('dialog');dlg.id='strideSharePreview';
 const key=strideRouteSharedKey(id,x.plan.target);
 const spec=strideRouteOrdered({...x.plan,valid:true},key,'preserve');
 const editable=x.status==='accepted'&&!d.active&&spec.plan.filter(k=>!strideRouteFixed(k)).length>1;
 const entries=strideRouteList(strideRouteRows(spec,editable),editable);
 dlg.innerHTML='<h2>Séance ponctuelle partagée</h2><p>Par '+esc(x.senderName)+' · ≈ '+Math.round(x.plan.duration)+' min</p>'+entries+
  (x.status==='refused'?btn('Accepter','strideDemoAnswerShare("'+id+'",true)',true):!d.active?btn('Commencer la séance partagée','strideDemoStartShare("'+id+'")',true):'')+
  btn('Fermer','this.closest("dialog").close()');
 dlg.addEventListener('close',()=>dlg.remove(),{once:true});document.body.append(dlg);if(editable)strideRouteBindEditor(dlg,spec,key);dlg.showModal();
}
function strideDemoStartShare(id){
 const x=strideDemoFindShare(id);
 if(!x||x.status!=='accepted')return;
 if(d.active)return alert('Termine ta séance en cours avant de lancer celle-ci.');
 if(!confirmInitialCoachScreen())return;
 if(d.strideGymConfirmed!==true||gyms[d.gym]?.archived){document.getElementById('strideSharePreview')?.close();strideConfirmExistingGym();return}
 const spec=strideRouteOrdered({...x.plan,valid:true},strideRouteSharedKey(id,x.plan.target),'preserve'),error=strideDemoSharedCheck(spec);
 if(error)return alert(error);
 const details=structuredClone(spec.details);
 for(const k of spec.plan){
  const personal=stridePrefillLastSet(k);
  if(Number.isFinite(personal?.kg))details[k].onceKg=personal.kg;
 }
 d.active={once:{focus:spec.focus,easy:spec.easy,effort:spec.effort,effortApplied:spec.effortApplied,shared:true,incomingId:id},supplemental:true,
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
