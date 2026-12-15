/* Démo : lot matériel, à publier uniquement avec les images validées. */
globalThis.StrideGymExpansion=(()=>{
 'use strict';
 const gear=[
  ['smith','Barre guidée (Smith machine)','Machines'],
  ['fixedbar','Barres libres à poids fixe / barre EZ libre','Charges libres']
 ];
 const entries={
  farmcarry:{name:'Marche du fermier avec haltères',muscles:'Gainage et prise',pattern:'core',requires:[['dumbbells']],seconds:40,guide:[
   'Prends un haltère léger dans chaque main et choisis un passage plat et dégagé.',
   'Marche à petits pas réguliers, buste droit et épaules de niveau. Repose les haltères avec contrôle quand le chrono se termine.',
   'Évite de te pencher, de hausser les épaules ou de bloquer ta respiration. Ne tourne pas brusquement avec les charges.']},
  sideplank:{name:'Gainage latéral',muscles:'Gainage',pattern:'antiRotate',requires:[[]],seconds:40,guide:[
   'Allonge-toi sur le côté, coude sous l’épaule et jambes allongées. Tu peux plier les genoux pour faciliter le geste.',
   'Décolle le bassin et garde les épaules, le bassin et les jambes alignés. Fais environ la moitié du temps de chaque côté.',
   'Évite de tourner le buste ou de laisser le bassin s’affaisser. Arrête si l’épaule devient douloureuse.']},

  'reverse-lunge':{name:'Fente arrière au poids du corps',muscles:'Cuisses et fessiers',pattern:'squat',requires:[[]],reps:'8 par côté',guide:[
   'Place-toi debout, pieds écartés à largeur de bassin. Choisis une surface plane et un appui stable si nécessaire.',
   'Recule un pied, plie les deux genoux en gardant le pied avant en appui, puis repousse le sol pour revenir debout. Fais les deux côtés avant de valider la série.',
   'Évite de laisser le genou avant rentrer vers l’intérieur ou de rebondir sur le genou arrière.']},
  'split-squat':{name:'Squat bulgare sur banc',muscles:'Cuisses et fessiers',pattern:'squat',requires:[['bench']],reps:'8 par côté',guide:[
   'Mets le dessus du pied arrière sur un banc stable et avance suffisamment le pied avant.',
   'Fléchis la jambe avant et remonte avec contrôle, sans quitter l’appui du pied avant. Fais les deux côtés avant de valider la série.',
   'Évite de pousser avec la jambe arrière et de chercher une amplitude douloureuse.']},
  rdl:{name:'Soulevé de terre roumain à la barre',muscles:'Ischio-jambiers et fessiers',pattern:'hinge',requires:[['barbell']],guide:[
   'Debout, tiens une barre libre devant les cuisses. Garde les genoux légèrement fléchis et les pieds stables.',
   'Recule les hanches en gardant la barre près des jambes. Arrête la descente quand tu ne peux plus reculer les hanches sans arrondir le dos, puis redresse-toi.',
   'Ne cherche pas à poser la barre au sol. Évite de cambrer en haut et commence avec une charge facile à contrôler.']},
  smithsquat:{name:'Squat à la barre guidée',muscles:'Cuisses et fessiers',pattern:'squat',requires:[['smith']],guide:[
   'Règle les butées et la hauteur de la barre avant de charger. Pose la barre sur le haut du dos, pas sur la nuque.',
   'Fléchis les hanches et les genoux avec les pieds bien en appui. Descends à une amplitude confortable, puis remonte sans à-coup.',
   'Ne décolle pas les talons et ne force pas la profondeur. Apprends à raccrocher la barre à vide avant la première série.']},
  smithbench:{name:'Développé couché à la barre guidée',muscles:'Pectoraux',pattern:'pushH',requires:[['smith','bench']],guide:[
   'Centre un banc plat sous la barre et règle les butées de sécurité. Vérifie à vide que la trajectoire permet de descendre vers le bas des pectoraux.',
   'Pieds stables, descends lentement en gardant les poignets au-dessus des coudes, puis repousse la barre avec contrôle.',
   'Évite le rebond, les poignets cassés et l’amplitude douloureuse. Apprends à raccrocher à vide.']},
  barpullover:{name:'Pull-over à la barre sur banc',muscles:'Dos',pattern:'pullover',requires:[['bench','fixedbar'],['bench','barbell']],guide:[
   'Allonge-toi sur un banc plat, tête soutenue et pieds stables. Tiens une barre libre légère à deux mains au-dessus de la poitrine.',
   'Abaisse la barre en arc vers l’arrière, coudes légèrement fléchis et presque fixes. Remonte par le même trajet, sans élan.',
   'Ne creuse pas le bas du dos et ne force pas les épaules. Si les coudes se plient fortement, ce n’est plus le même geste.']}
 };
 const hasGear=(k,available)=>entries[k]?.requires.some(group=>group.every(available))??false;
 const families=[
  ['lat','cablelatbar'],['pullover','straightpull','barpullover'],
  ['press','smithbench','barbench','dbpress'],['leg','smithsquat','hack','belt'],['reverse-lunge','split-squat'],['rdl','kbdead'],['sideplank','farmcarry']
 ];
 const conflicts=(a,b)=>a===b||families.some(group=>group.includes(a)&&group.includes(b));
 function resolve(template,safe,alternatives){
  const out=[];
  for(const k of template){
   if(out.some(prev=>conflicts(k,prev)))continue;
   const candidate=safe(k)?k:alternatives(k,[...out,...template]).find(x=>!out.some(y=>conflicts(x,y))&&
      !template.some(y=>y!==k&&safe(y)&&conflicts(x,y)));
   if(candidate&&!out.some(prev=>conflicts(candidate,prev)))out.push(candidate);
  }
  return out;
 }
 function vary(template,{kind,frequency,eligible,trial,beginner}){
  if(trial||frequency<2)return template;
  const list=[...template];
  const replace=(base,candidates)=>{
   const at=list.indexOf(base);
   if(at<0)return;
   const variant=candidates.find(k=>eligible(k)&&!list.includes(k));
   if(variant)list[at]=variant;
  };
  if(kind==='fullB'||kind==='upperB'){
   replace('press',beginner?['smithbench','dbpress']:['smithbench','barbench','dbpress']);
  }
  if(kind==='lowerB'||kind==='fullB'){
   replace('leg',['smithsquat','hack',...(beginner?['reverse-lunge']:['split-squat','reverse-lunge'])]);
   if(list.includes('ham')){
    replace('ham',['rdl']);
   }else if(eligible('rdl')&&!list.some(k=>conflicts(k,'rdl'))){
    const at=list.indexOf('hip');
    list.splice(at<0?list.length:at+1,0,'rdl');
   }
  }
  if(['pull','upperB'].includes(kind)&&eligible('barpullover')&&
      !list.some(k=>conflicts(k,'barpullover'))){
   // Accessoire : ne déplace ni le tirage ni les exercices de base.
   const at=list.findIndex(k=>['curl','tri','pal'].includes(k));
   list.splice(at<0?list.length:at,0,'barpullover');
  }
  return list;
 }
 return {gear,entries,hasGear,conflicts,resolve,vary};
})();

function strideInstallGymExpansion(){const extension=globalThis.StrideGymExpansion;
 if(!extension)return;
 const media=Object.fromEntries(Object.keys(extension.entries)
  .map(id=>[id,strideAvatarAtlasEntry(id)]).filter(([,entry])=>entry?.images.length>=2));
 if(!Object.keys(media).length)return;
 const originalAvailable=available,originalEquivalents=equivalents;
 const originalBudget=strideSeriesBudget,originalPrescription=coachPrescription;
 const originalTemplate=sessionTemplate,originalMedia=strideMannequinEntry,originalAbsence=strideQuickAbsent;
 equipmentCatalog.push(...extension.gear);
 for(const [id,entry] of Object.entries(extension.entries)){
  if(!Object.hasOwn(media,id))continue;
  E[id]=[entry.name,entry.muscles,entry.seconds?entry.seconds+' s':entry.reps||'10–12',entry.guide.join(' '),'floor'];
  movementPatterns[id]=entry.pattern;
  if(entry.seconds)timedMinutes[id]=entry.seconds/60;
  techniqueGuides[id]=[...entry.guide];
  // Bloquer seulement une famille de matériel explicitement absente.
  equipmentDeps[id]=entry.requires.reduce((common,set)=>common.filter(eq=>set.includes(eq)),entry.requires[0]);
 }
 const isNew=id=>Object.hasOwn(extension.entries,id);
 const gearAvailable=id=>extension.hasGear(id,equipmentAvailable);
 available=function(id){
  return originalAvailable(id)&&(!isNew(id)||(!strideAtHome()&&!strideJunior()&&Object.hasOwn(media,id)&&gearAvailable(id)));
 };
 strideMannequinEntry=function(id){return media[id]||originalMedia(id)};
 equivalents=function(id,exclude=[]){
  if(extension.entries[id]?.seconds)return [];
  const existing=originalEquivalents(id,exclude).filter(x=>!extension.entries[x]?.seconds);
  if(strideAtHome()||strideJunior())return existing;
  return existing.filter(k=>!exclude.some(x=>x!==id&&extension.conflicts(k,x)));
 };
 resolveGymTemplate=function(template){return extension.resolve(template,safeAvailable,equivalents)};
 sessionTemplate=function(p,i){
  const list=originalTemplate(p,i);
  if(strideAtHome()||strideJunior())return list;
  return extension.vary(list,{kind:sessionKind(p,i),frequency:Number(p.frequency)||1,eligible:safeAvailable,trial:p.trial,beginner:d.level==='beginner'});
 };
 strideSeriesBudget=function(p,pool,now,opts){
  return originalBudget(p,pool,now,opts).map(row=>{
   const reps=extension.entries[row.k]?.reps;
   return reps?{...row,reps}:row;
  });
 };
 coachPrescription=function(mins,p,now=Date.now(),opts={}){
  const created=originalPrescription(mins,p,now,opts);
  if(!created.valid||created.supplemental||strideAtHome()||strideJunior()||p.trial||opts.chooseTraining||
     !(created.remaining>=2)||readinessState(now).factor<1||hardFatigue(now))return created;
  if(!['lowerB','upperB','fullB'].includes(created.kind))return created;
  const recent=recentMuscles(now);
  if(recent.has('core')||created.plan.some(k=>Object.hasOwn(muscleCredits(k),'core')))return created;
  const alt=(created.kind==='lowerB'?['sideplank']:['farmcarry','sideplank'])
   .find(k=>safeAvailable(k));
  if(!alt)return created;
  return {...created,plan:[...created.plan,alt],details:{...created.details,[alt]:{
   sets:1,rest:0,reps:'',minutes:timedMinutes[alt],intensity:alt==='sideplank'?'Change de côté à mi-temps.':'Marche avec une charge facile à contrôler.'}},
   remaining:created.remaining-2,
   warnings:(created.warnings||[]).filter(w=>!w.startsWith('Séance plus courte')||created.remaining-2>=8)};
 };
 strideQuickAbsent=function(a,k){
  if(k!=='barpullover'||!media[k])return originalAbsence(a,k);
  if(d.active!==a||a.plan[a.i]!==k||!strideQuickHasEquipment(k))return;
  const deps=['bench','fixedbar','barbell'].filter(equipmentAvailable);
  const choices=[['Cet exercice','Signaler uniquement ce mouvement.',()=>strideReplaceAndReport(a,k,k)],
   ...deps.map(eq=>[equipmentCatalog.find(x=>x[0]===eq)?.[1]||eq,'Signaler cet équipement dans la salle.',()=>strideReplaceAndReport(a,k,'eq_'+eq)])];
  strideQuickModal('Quel matériel est absent ?','Sélectionne précisément le matériel manquant.',choices);
 };
}
// Independently approved Home-only pilot. The dormant, wider gym hook is not
// installed here: activating it would reschedule many unrelated programmes.
function strideInstallHomeLunge(){
 const id='reverse-lunge',entry=globalThis.StrideGymExpansion?.entries[id],media=strideAvatarAtlasEntry(id);
 if(!entry||media?.images?.length<2||!media?.images?.length||Object.hasOwn(E,id))return;
 E[id]=[entry.name,entry.muscles,entry.reps,entry.guide.join(' '),'floor'];
 movementPatterns[id]=entry.pattern;
 techniqueGuides[id]=[...entry.guide];
 const before=available;
 available=function(k){
  if(k!==id)return before(k);
  return strideAtHome()&&strideAge()>=18&&['regular','advanced'].includes(d.level)&&!(d.excluded||[]).includes(id);
 };
}

// Controlled barbell hinge pilot. Do not start the old global expansion hook.
function strideInstallGymBarbellHinge(){
 const id='rdl',entry=globalThis.StrideGymExpansion?.entries[id],media=strideAvatarAtlasEntry(id);
 if(!entry||!media?.images?.length||media.images.length<2||Object.hasOwn(E,id))return;
 E[id]=[entry.name,entry.muscles,'8–12',entry.guide.join(' '),'floor'];
 movementPatterns[id]=entry.pattern;
 techniqueGuides[id]=[...entry.guide];
 equipmentDeps[id]=['barbell'];
 const before=available;
 available=function(k){
  if(k!==id)return before(k);
  return !strideAtHome()&&!strideJunior()&&strideAge()>=18&&d.level==='advanced'&&
    equipmentAvailable('barbell')&&exercisePresent(id)&&
    !(gyms[gymName()]?.absent||[]).includes(id)&&!(d.excluded||[]).includes(id);
 };
 // This is a strategy choice, not a way to silently swap another programme's
 // hinge or to reuse a load from a different exercise.
 const alternatives=equivalents;
 equivalents=function(k,exclude=[]){return alternatives(k,exclude).filter(x=>x!==id);};
}
