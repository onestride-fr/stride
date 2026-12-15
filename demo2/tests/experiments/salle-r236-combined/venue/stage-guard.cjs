'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [base,target]=process.argv.slice(2);
let source=fs.readFileSync(base,'utf8');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'105ab4bc4a44b6f3fc3bfee0a934eba041f70d4d5ddb2e1e621bc9e01ac05286');
const replace=(a,b)=>{assert.equal(source.split(a).length,2,a);source=source.replace(a,()=>b);};
replace('if(kind===\'lowerB\'&&p.frequency===4&&[\'muscle\',\'balanced\'].includes(p.focus)&&p.completed===3&&d.level===\'regular\'&&','let strideAutoLyingCurl=false;\nif(kind===\'lowerB\'&&p.frequency===4&&[\'muscle\',\'balanced\'].includes(p.focus)&&p.completed===3&&d.level===\'regular\'&&');
replace('if(variation){strideLowerRows=variation;warnings.push("Après le leg curl assis','if(variation){strideAutoLyingCurl=true;strideLowerRows=variation;warnings.push("Après le leg curl assis');
replace('if(row.techniqueIntro)details[row.k].techniqueIntro=true;',`if(strideAutoLyingCurl&&row.k==='lyingham')details[row.k].strideConfirmedVenueVariant='lying-curl-v1';
  if(row.techniqueIntro)details[row.k].techniqueIntro=true;`);
replace(' delete copy.onceKg;',' delete copy.onceKg;\n delete copy.strideConfirmedVenueVariant;\n delete copy.strideVariantVenueReset;');
replace('function stridePrefillWorkSet(a,k){',`function stridePrefillWorkSet(a,k){
 if(k==='lyingham'&&a?.prescription?.[k]?.strideVariantVenueReset===true){
  // A new venue is a new apparatus even if the movement ID is identical.
  return (a.logs||[]).filter(z=>strideIsMemorySet(z,k)&&z.gym===a.gym).at(-1)||null;
 }`);
replace('function strideResumePlan(h,remaining){',`function strideResumePlan(h,remaining,changed=false){`);
replace(' return remaining.map(x=>{\n  if(safeAvailable(x.k))return {item:x,key:x.k};',` return remaining.map(x=>{
  const variant=x.k==='lyingham'&&h.originalPrescription?.[x.k]?.strideConfirmedVenueVariant==='lying-curl-v1';
  if(changed&&variant){
   if(available(x.k)&&!safeAvailable(x.k))return {item:x,key:null,restricted:true};
   if(exercisePresent(x.k)&&safeAvailable(x.k))return {item:x,key:x.k,variantStationReset:true,confirmedAtResume:true};
   const src=h.originalPrescription[x.k],dose={...src,sets:x.target};
   const key=equivalents(x.k,[...used]).find(k=>exercisePresent(k)&&safeAvailable(k)&&
    movementPatterns[k]===movementPatterns[x.k]&&muscleFor(k)===muscleFor(x.k)&&
    !x.timed&&!isTimed(k)&&strideReplacementDose(x.k,k,dose,x.actual))||null;
   if(!key)return {item:x,key:null,variantNeedsEquipment:true};
   used.add(key);
   return {item:x,key,variantFallback:true,confirmedAtResume:true};
  }
  if(safeAvailable(x.k))return {item:x,key:x.k};`);
replace('const remaining=strideResumeItems(h),adapted=strideResumePlan(h,remaining);','const remaining=strideResumeItems(h),adapted=strideResumePlan(h,remaining,changed);');
replace("if(adapted.some(x=>x.restricted))return alert('Restrictions de sécurité modifiées : conserve le journal et génère une séance adaptée.');",`if(adapted.some(x=>x.restricted))return alert('Restrictions de sécurité modifiées : conserve le journal et génère une séance adaptée.');
 if(adapted.some(x=>x.variantNeedsEquipment))return alert('Le leg curl allongé n’est pas confirmé ici et aucun équivalent compatible n’est confirmé. Vérifie le matériel de cette salle, ou reprends dans la salle d’origine. Tes séries déjà validées restent au journal.');`);
replace('const details=adapted.filter(x=>x.key!==x.item.k).map(x=>strideExerciseTitle(x.item.k)',`const details=adapted.filter(x=>x.key!==x.item.k).map(x=>strideExerciseTitle(x.item.k)`);
replace(" if(!confirm(message))return;\n if(d.active||d.history[i]!==h||gymName()!==venue||!coachScreenAllows(d.coachScreen)||readinessState().level==='stop'||adapted.some(x=>x.key&&!safeAvailable(x.key)))",` const stationNote=adapted.some(x=>x.variantStationReset)?'\\n\\nLeg curl allongé confirmé dans cette salle. Choisis une charge pour ce poste : celle de l’autre salle n’est pas préremplie.':'';
 if(!confirm(message+stationNote))return;
 if(d.active||d.history[i]!==h||gymName()!==venue||!coachScreenAllows(d.coachScreen)||readinessState().level==='stop'||adapted.some(x=>x.key&&(!safeAvailable(x.key)||x.confirmedAtResume&&!exercisePresent(x.key))))`);
replace('for(const {item:x,key} of adapted){','for(const {item:x,key,variantStationReset} of adapted){');
replace('   if(!x.timed&&dose.strideForceRole&&a.resumeEvents.some(z=>z.fromGym!==z.toGym)){',`   if(variantStationReset||h.prescription?.[key]?.strideVariantVenueReset===true)a.prescription[key].strideVariantVenueReset=true;
   if(!x.timed&&dose.strideForceRole&&a.resumeEvents.some(z=>z.fromGym!==z.toGym)){`);
fs.writeFileSync(target,source,{flag:'wx'});

