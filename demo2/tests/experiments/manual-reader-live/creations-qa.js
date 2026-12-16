/* QA-only bridge from the real Goals dialog to the native session reader. */
const strideManualCreationKey=()=> 'stride-qa-manual-creations-v1:'+profiles.current;
const strideManualCreationMessages={
  active:'Termine ou reprends ta séance en cours avant de lancer cette création.',
  unavailable:'Un exercice ou son matériel n’est pas disponible ou compatible avec tes restrictions.',
  venue:'Sélectionne le lieu d’origine dans ton profil.',
  safety:'Les conditions actuelles ne permettent pas de lancer cette séance.',
  profile:'Ce modèle ne correspond pas à ce profil.',
  context_changed:'Ton profil ou le matériel du lieu a changé. Rouvre l’aperçu avant de lancer.',
  snapshot_changed:'Cette création a changé. Rouvre son aperçu avant de la lancer.',
};
function strideManualCreationData(){
 if(!strideManualQa())return null;
 try{return JSON.parse(localStorage.getItem(strideManualCreationKey())||'null');}catch{return null;}
}
function strideManualCreationArgs(id){
 const registry=strideManualCreationData(),owner=profiles.current;
 const catalogue=Object.fromEntries(Object.keys(E).filter(k=>!strideComplementaryPhase(k)&&!['assistdip','assistpull'].includes(k)&&
   (strideTimedSeries(k)||!strideUsesEffortClock(k))).map(k=>[k,{native:strideTimedSeries(k)?'hold':'reps'}]));
 return {registry,owner,revision:registry?.revision,modelId:id,venue:{id:d.gym===strideHome?'home':'gym',ref:d.gym,selectable:strideManualQaVenue(d.gym)},
  catalogue,eligible:(k,v)=>strideManualQaSafe(k,v)&&(v!==strideHome||(strideHomeDeps[k]||[]).every(strideGear)),
  active:d.active??null,adult:strideAge()>=18,safetyClear:strideManualQaHealth()};
}
function strideManualCreationMount(dlg){
 if(!strideManualQa()||dlg.dataset.onboarding==='yes')return;
 const panel=document.createElement('section'), heading=document.createElement('h3'), status=document.createElement('p');
 panel.setAttribute('aria-label','Mes créations');heading.textContent='Mes créations';status.setAttribute('role','status');
 const chooser=document.createElement('div'), preview=document.createElement('div');
 panel.append(heading,chooser,preview,status);dlg.querySelector('form')?.prepend(panel);
 if(!panel.isConnected)dlg.prepend(panel);
 const button=(name,onClick)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=onClick;return b;};
 const explain=x=>strideManualCreationMessages[x.reason]||'Séance non compatible. Reviens à la liste pour actualiser l’aperçu.';
 const list=()=>{
  preview.replaceChildren();chooser.replaceChildren();status.textContent='';
  const registry=strideManualCreationData();
  if(registry?.owner!==profiles.current||!Array.isArray(registry?.models)||registry.models.length>12){
   status.textContent='Aucune création accessible sur ce profil.';return;
  }
  for(const model of registry.models){
   if(typeof model?.id!=='string'||typeof model?.draft?.title!=='string')continue;
   chooser.append(button('Voir '+model.draft.title,()=>showPreview(model.id)));
  }
 };
 const showPreview=id=>{
  preview.replaceChildren();status.textContent='';
  const {previewManual,recheckManual}=strideManualCreationModule;
  const before=previewManual(strideManualCreationArgs(id));
  if(!before.admissible){status.textContent=explain(before);return;}
  const ownerBefore=profiles.current;
  const profileBefore=localStorage.getItem(profileKey), gymBefore=localStorage.getItem(gymKey);
  const renderedRegistry=localStorage.getItem(strideManualCreationKey());
  const title=document.createElement('h4');title.textContent=before.title;
  const venue=document.createElement('p');venue.textContent='Lieu : '+before.venueRef;
  const items=document.createElement('ul');
  for(const id of before.plan){const item=document.createElement('li'),dose=before.details[id],rules=before.manualRules[id];
   item.textContent=(E[id]?.[0]||id)+' : '+dose.sets+' série(s), '+(dose.holdSeconds?dose.holdSeconds+' s':dose.reps+' répétitions')+
    (Object.hasOwn(rules,'plannedKg')?' · '+rules.plannedKg+' kg':'')+' · repos '+rules.restBetween+' s / '+rules.restAfter+' s';
   items.append(item);
  }
  let spent=false;
  const launch=button('Confirmer et lancer',()=>{
   if(spent)return;
   if(profiles.current!==ownerBefore||renderedRegistry!==localStorage.getItem(strideManualCreationKey())){
    status.textContent=explain({reason:'snapshot_changed'});launch.disabled=true;return;
   }
   const after=recheckManual(before,strideManualCreationArgs(id));
   if(!after.admissible){status.textContent=explain(after);launch.disabled=true;return;}
   if(profileBefore!==localStorage.getItem(profileKey)||gymBefore!==localStorage.getItem(gymKey)){
    status.textContent=explain({reason:'context_changed'});launch.disabled=true;return;
   }
   spent=true;launch.disabled=true;
   if(!strideManualQaLaunch(()=>recheckManual(before,strideManualCreationArgs(id)))){
    spent=false;launch.disabled=false;status.textContent='Impossible de lancer la séance. Rien n’a été enregistré.';return;
   }
   dlg.close();dlg.remove();
  });
  preview.append(title,venue,items,launch,button('Annuler l’aperçu',list));
 };
 list();
}
