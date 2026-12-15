'use strict';
let strideSharedReportsReady=false;
const strideContributionKey='stride-officiel-catalogue-contribution-v1';
async function strideCatalogueRequest(p_action,p_gym,p_equipment,p_code){
 const response=await fetch(syncURL+'rpc/stride_v1_catalogue_change',{
  method:'POST',signal:AbortSignal.timeout(8000),headers:{apikey:syncKey,'Content-Type':'application/json'},
  body:JSON.stringify({p_code,p_action,p_gym,p_equipment})
 });
 if(!response.ok){const e=new Error('Contribution non enregistrée');e.status=response.status;throw e}
 return response.json();
}
let strideContributionSetup;
function strideCatalogueInstallation(){
 if(strideContributionSetup)return strideContributionSetup;
 strideContributionSetup=(async()=>{
  // Keep the same identity across profiles and across visits on this installation.
  let id=localStorage.getItem(strideContributionKey);
  if(!/^[a-f0-9]{48}$/.test(id||'')){
   id=Array.from(crypto.getRandomValues(new Uint8Array(24)),b=>b.toString(16).padStart(2,'0')).join('');
   localStorage.setItem(strideContributionKey,id);
  }
  if(await strideCatalogueRequest('enrol',null,null,id)!=='ok')throw Error('Inscription indisponible');
  return id;
 })().catch(e=>{strideContributionSetup=undefined;throw e});
 return strideContributionSetup;
}
function stridePreserveConfirmedAbsence(facilities,rows){
 for(const row of rows){
  const g=facilities.get(row?.gym);
  if(!g||row.status!=='absent')continue;
  if(!g.absent.includes(row.exercise))g.absent.push(row.exercise);
  g.present=g.present.filter(k=>k!==row.exercise);
 }
}
function strideApplyReportedAbsence(facilities,rows){
 if(!Array.isArray(rows))return;
 for(const row of rows){
  const g=facilities.get(row?.gym),key=row?.equipment_key;
  if(g&&!g.archived&&typeof key==='string'&&row.status==='review')(g.reportReview??=[]).push(key);
 }
}
function strideContributionDialog(action,gym,key,reopen,workoutToken){
 document.getElementById('strideCatalogueDialog')?.remove();
 const dlg=document.createElement('dialog');dlg.id='strideCatalogueDialog';
 const title={gym:'Partager cette salle',present:'Confirmer un équipement présent',absent:'Signaler une absence'}[action];
 const name=key?(key.startsWith('eq_')?equipmentCatalog.find(e=>e[0]===key.slice(3))?.[1]||key:strideExerciseTitle(key)):'';
 const descriptions={
  gym:'Ce nom de salle sera visible par tous sur STRIDE officielle. Aucun inventaire local ni donnée de ton profil ne sera envoyé. Ne publie pas de salle de test ni d’adresse personnelle.',
  present:'Confirme uniquement un équipement que tu as vu dans cette salle.',
  absent:'Le premier signalement met la machine « À vérifier ». Si elle est encore introuvable lors d’une autre séance, signale-la de la même façon.'
 };
 dlg.innerHTML='<h2>'+title+'</h2>'+(gym?'<p><b>'+esc(strideGymLabel(gym))+'</b>'+(name?' · '+esc(name):'')+'</p>':'')+'<p>'+descriptions[action]+'</p><form><p role="status"></p><button class="primary" type="submit">'+(action==='gym'?'Publier au catalogue':'Envoyer')+'</button><button type="button" data-close>Fermer</button></form>';
 const f=dlg.querySelector('form'),state=dlg.querySelector('[role=status]'),submit=f.querySelector('[type=submit]');
 let changed=false;
 dlg.querySelector('[data-close]').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{dlg.remove();if(changed&&reopen)reopen()},{once:true});
 f.onsubmit=async e=>{
  e.preventDefault();if(submit.disabled)return;
  submit.disabled=true;
  state.textContent='Envoi…';
  try{
   const installation=await strideCatalogueInstallation();
   const request=action==='absent'&&workoutToken?'absent:'+workoutToken:action;
   const result=await strideCatalogueRequest(request,gym,key,installation);
   if(action==='gym'?(typeof result!=='string'||!result.includes(' — ')):!({present:['present','absent'],absent:['review','absent']}[action]||[]).includes(result))throw new Error('Résultat inattendu');
   if(action==='gym'&&result!==gym){
    // Use the canonical remote entry going forward; keep historical venue IDs intact.
    for(const entry of Object.values(profiles.items))if(entry.data?.gym===gym&&!entry.data.active)entry.data.gym=result;
    if(d.gym===gym&&!d.active)d.gym=result;
    if(gyms[gym]&&!gyms[gym].shared&&!Object.values(profiles.items).some(p=>p.data?.gym===gym))delete gyms[gym];
    gymQueue=gymQueue.filter(q=>q.name!==gym||q.k).map(q=>q.name===gym?{...q,name:result}:q);
    localStorage.setItem(queueKey,JSON.stringify(gymQueue));save();
   }
   // Do not display success against a read that started before the write.
   if(syncBusy)await syncBusy;
   await syncGyms();
   changed=true;
   if(!dlg.isConnected)return;
   state.textContent=action==='gym'?'Salle publiée au catalogue officiel.':result==='present'?'Équipement enregistré comme présent.':result==='review'?'À vérifier. Ta séance a été adaptée.':result==='absent'?'Absence confirmée dans le catalogue.':'Signalement enregistré.';
   submit.remove();
  }catch(err){
   if(!dlg.isConnected)return;
   state.textContent='Le catalogue n’a pas confirmé le changement. Réessaie quand tu es en ligne.';
  }finally{submit.disabled=false;}
 };
 document.body.appendChild(dlg);dlg.showModal();
}
function strideReportAbsenceDialog(gym,equipment,workout){
 if(!gyms[gym]?.shared||gyms[gym]?.archived)return;
 if(workout&&!/^[a-f0-9]{32}$/.test(workout.catalogueVisit||'')){
  workout.catalogueVisit=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  if(d.active===workout)save();
 }
 strideContributionDialog('absent',gym,equipment,undefined,workout?.catalogueVisit);
}
function strideOfficialShareControls(){
 const gym=gymName(),hasGym=gym!==strideHome&&Object.hasOwn(gyms,gym)&&!gyms[gym]?.archived;
 const publish=hasGym&&!gyms[gym].shared?btn('Partager cette salle au catalogue',"strideContributionDialog('gym',gymName(),null,dashboardSettings)"):'';
 return publish;
}
function strideOfficialInventoryStatus(key,status){
 const gym=gymName();
 if(!['present','absent'].includes(status)||!gyms[gym]?.shared||gyms[gym]?.archived||!strideSharedReportsReady){inventoryStatus(key,status);return;}
 if(status==='present')inventoryStatus(key,status);
 strideContributionDialog(status,gym,key,gymInventory,d.active?.catalogueVisit);
}
