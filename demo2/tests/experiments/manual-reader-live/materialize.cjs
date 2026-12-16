'use strict';
/* QA materializer: reads a pinned exact Pages source; no screens, public build or profile edits. */
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const p=fs.readFileSync(process.argv[2]);
const sha=crypto.createHash('sha1').update('blob '+p.length+'\0').update(p).digest('hex');
assert.equal(sha,"527bddd43ce2e23b3d6ee41512eafbc25790b26e");
let html=p.toString('utf8');
for(const [from,to] of [
 [
  "function stridePrefillWorkSet(a,k){",
  "function stridePrefillWorkSet(a,k){\n if(strideIsManualQa(a)){const r=a.manualRules[k];return r&&Object.hasOwn(r,'plannedKg')?{kg:r.plannedKg}:null;}"
 ],
 [
  "function strideWorkSetRepDefault(a,k,entry,fallback){",
  "function strideWorkSetRepDefault(a,k,entry,fallback){\n if(strideIsManualQa(a))return {reps:Number(a.prescription[k]?.reps)||fallback};"
 ],
 [
  "const dose=exerciseDose(k);a.s++;if(timed&&!hold||a.s>=dose.sets){a.i++;resumeDeferred(a)}a.rest=timed&&!hold?0:Date.now()+strideCoachRestAfterSet(a,k,dose,a.logs.at(-1))*1000;",
  "const dose=exerciseDose(k),manual=strideIsManualQa(a)?a.manualRules[k]:null;a.s++;const last=timed&&!hold||a.s>=dose.sets;if(last){a.i++;resumeDeferred(a)}if(manual){const seconds=last?(a.i<a.plan.length?manual.restAfter:0):manual.restBetween;a.rest=seconds?Date.now()+seconds*1000:0}else a.rest=timed&&!hold?0:Date.now()+strideCoachRestAfterSet(a,k,dose,a.logs.at(-1))*1000;"
 ],
 [
  "if(!coachScreenAllows(d.coachScreen)||readinessState().level==='stop'||!safeAvailable(k)){a.partial=true;a.stoppedAt=Date.now();a.rest=0;captureInterruptedTimer(a,'restriction',a.stoppedAt);",
  "if(!coachScreenAllows(d.coachScreen)||readinessState().level==='stop'||!safeAvailable(k)||strideIsManualQa(a)&&(!strideManualQaValid(a)||!strideManualQaHealth()||!strideManualQaVenue(a.gym)||!strideManualQaSafe(k,a.gym))){a.partial=true;a.stoppedAt=Date.now();a.rest=0;captureInterruptedTimer(a,'restriction',a.stoppedAt);"
 ],
 [
  "function strideCanResume(h){",
  "function strideCanResume(h){if(strideIsManualQa(h))return strideManualQaResumable(h);"
 ],
 [
  "reopenSession=function(i){\n const h=d.history[i];",
  "reopenSession=function(i){\n const h=d.history[i];if(strideIsManualQa(h))return strideManualQaReopen(i,h);"
 ],
 [
  "function strideRestExtraSetContext(a,now=Date.now(),allowElapsed=false){",
  "function strideRestExtraSetContext(a,now=Date.now(),allowElapsed=false){if(strideIsManualQa(a))return null;"
 ],
 [
  "function strideActiveRestSlots(a,plan=a.plan){",
  "function strideActiveRestSlots(a,plan=a.plan){if(strideIsManualQa(a))return [];"
 ],
 [
  "function journalProgramLabel(x){",
  "function journalProgramLabel(x){if(strideIsManualQa(x))return 'Hors programme';"
 ],
 [
  "function journalSessionLabel(x){",
  "function journalSessionLabel(x){if(strideIsManualQa(x))return 'Séance personnalisée · '+sessionStatusLabel(x);"
 ],
 [
  "if(!a.once&&!strideJunior()&&!p?.trial)d.coachLevel",
  "if(!a.once&&!strideIsManualQa(a)&&!strideJunior()&&!p?.trial)d.coachLevel"
 ],
 [
  "feedback.stopReason!=='pain'&&(!a.prescription||",
  "feedback.stopReason!=='pain'&&(!a.prescription||strideIsManualQa(a)&&a.logs.some(z=>z.status==='complete'&&z.durationSeconds>0)||"
 ],
 [
  "function strideFinalExtraContext(a){",
  "function strideFinalExtraContext(a){if(strideIsManualQa(a))return null;"
 ],
 [
  "function strideBonusEligible(a){",
  "function strideBonusEligible(a){if(strideIsManualQa(a))return false;"
 ],
 [
  "function strideIsAssistanceEntry(a,k){",
  "\nconst strideManualQaOwner='manual-reader-fixture-v2';\nconst strideManualQa=()=>location.protocol==='http:'&&location.hostname==='127.0.0.1'&&profiles.current===strideManualQaOwner;\nconst strideIsManualQa=a=>strideManualQa()&&a?.strideManualQaVersion===1&&a.sessionKind==='manual'&&a.programId===null&&!a.once&&!a.supplemental&&!a.isSharedWorkout;\nfunction strideManualQaVenue(venue){\n return d.strideGymConfirmed===true&&d.gym===venue&&\n  (venue===strideHome||Object.hasOwn(gyms,venue)&&!gyms[venue]?.archived);\n}\nfunction strideManualQaSafe(k,venue){\n return Object.hasOwn(E,k)&&safeAvailable(k)&&(venue===strideHome?(strideHomeDeps[k]||[]).every(strideGear):exercisePresent(k)||!strideQuickHasEquipment(k)&&!strideStationVenueBound(k));\n}\nfunction strideManualQaHealth(now=Date.now()){\n return !strideJunior()&&coachScreenAllows(d.coachScreen)&&readinessState(now).level!=='stop'&&!strideRecentHealthSignal(now);\n}\nfunction strideManualQaValid(a){\n const int=(n,lo,hi)=>Number.isInteger(n)&&n>=lo&&n<=hi;\n if(!strideIsManualQa(a)||typeof a.manualId!=='string'||!a.manualId||!Array.isArray(a.plan)||!int(a.plan.length,1,24)||new Set(a.plan).size!==a.plan.length||\n    !int(a.i,0,a.plan.length)||!Array.isArray(a.logs)||!a.prescription||!a.manualRules)return false;\n if(Object.keys(a.prescription).length!==a.plan.length||Object.keys(a.manualRules).length!==a.plan.length)return false;\n if(!a.plan.every(k=>{\n  if(!Object.hasOwn(E,k)||!Object.hasOwn(a.prescription,k)||!Object.hasOwn(a.manualRules,k)||['assistpull','assistdip'].includes(k)||strideComplementaryPhase(k))return false;\n  const dose=a.prescription[k],r=a.manualRules[k],hold=strideTimedSeries(k);\n  return (hold||!strideUsesEffortClock(k))&&int(dose?.sets,1,10)&&r&&int(r.restBetween,0,600)&&int(r.restAfter,0,600)&&\n   (hold?int(dose.holdSeconds,1,1800)&&!Object.hasOwn(r,'plannedKg'):\n    /^\\d{1,2}$/.test(dose.reps)&&int(Number(dose.reps),1,50)&&\n    (!Object.hasOwn(r,'plannedKg')||Number.isFinite(r.plannedKg)&&r.plannedKg>=0&&r.plannedKg<=400));\n }))return false;\n return a.i===a.plan.length?a.s===0:int(a.s,0,a.prescription[a.plan[a.i]].sets-1);\n}\nfunction strideManualQaCommit(oldRaw,active,history=d.history){\n if(!strideManualQa()||!oldRaw||oldRaw!==localStorage.getItem(profileKey)||profiles.items[profiles.current]?.data!==d)return false;\n let old;try{old=JSON.parse(oldRaw);}catch{return false;}\n if(old.current!==profiles.current)return false;\n const saved=old.items?.[profiles.current]?.data;\n if(!saved||JSON.stringify(saved.active??null)!==JSON.stringify(d.active??null)||JSON.stringify(saved.history)!==JSON.stringify(d.history))return false;\n const item=profiles.items[profiles.current],data={...d,active,history};\n try{localStorage.setItem(profileKey,JSON.stringify({...profiles,items:{...profiles.items,[profiles.current]:{...item,data}}}));}catch{return false;}\n d.active=active;d.history=history;\n return true;\n}\nfunction strideManualQaLaunch(prepare){\n if(!strideManualQa()||d.active||!strideManualQaHealth()||typeof prepare!=='function')return false;\n const raw=localStorage.getItem(profileKey);\n const admitted=prepare();\n if(!admitted?.admissible||admitted.launchEnabled!==false||admitted.owner!==profiles.current||!strideManualQaVenue(admitted.venueRef))return false;\n const a={strideManualQaVersion:1,sessionKind:'manual',programId:null,manualId:crypto.randomUUID(),sessionName:admitted.title,\n  gym:admitted.venueRef,start:Date.now(),plan:[...admitted.plan],originalPlan:[...admitted.plan],prescription:structuredClone(admitted.details),\n  originalPrescription:structuredClone(admitted.details),manualRules:structuredClone(admitted.manualRules),\n  coachRevision:strideCoachRevision,i:0,s:0,rest:0,logs:[],skips:[],deferred:[]};\n if(!strideManualQaValid(a)||!a.plan.every(k=>strideManualQaSafe(k,a.gym))||!strideManualQaCommit(raw,a))return false;\n show('train');return true;\n}\nfunction strideManualQaResumable(h){\n return strideManualQaValid(h)&&!d.active&&h.partial===true&&h.i<h.plan.length&&h.logs.length>0&&\n  Number.isSafeInteger(h.end)&&h.end>=h.start&&!h.shortened&&!(h.skips||[]).length&&!(h.deferred||[]).length&&\n  !Object.keys(h.pendingSets||{}).length&&\n  h.logs.every(z=>z.status==='complete'&&z.reason==null&&z.feel!=='pain')&&!strideInterruptedForHealth(h)&&\n  !strideFeedbackRequiresReview(h.feedback)&&!['fatigue','pain'].includes(h.feedback?.stopReason)&&\n  strideManualQaVenue(h.gym)&&strideManualQaHealth()&&h.plan.slice(h.i).every(k=>strideManualQaSafe(k,h.gym));\n}\nfunction strideManualQaReopen(i,h){\n if(!strideManualQaResumable(h))return alert('Reprise non disponible : vérifie ton lieu et tes restrictions. Ton journal est conservé.');\n const raw=localStorage.getItem(profileKey);\n if(!confirm('Reprendre cette séance personnalisée ? Tes séries déjà validées restent enregistrées.'))return;\n if(d.history[i]!==h||!strideManualQaResumable(h))return alert('La situation a changé. Ton journal est conservé.');\n const a=structuredClone(h);a.rest=0;a.partial=false;\n a.pausedMs=(a.pausedMs||0)+Math.max(0,Date.now()-a.end);\n delete a.end;delete a.stoppedAt;delete a.closureKind;delete a.feedback;delete a.cardioTimer;\n if(!strideManualQaCommit(raw,a,d.history.filter((_,j)=>i!==j)))return alert('Impossible d’enregistrer la reprise. Ton journal est conservé.');\n show('train');\n}\n\nfunction strideIsAssistanceEntry(a,k){"
 ],
["function commitFeedback(advancePartial=false){let a=d.active;if(!a)return;","function commitFeedback(advancePartial=false){let a=d.active;if(!a)return;\n const manualArchiveBefore=strideIsManualQa(a)?structuredClone(a):null;\n const manualArchiveRaw=manualArchiveBefore?localStorage.getItem(profileKey):null;"],
["d.history.push(archived);d.active=null;if(a.once?.incomingId){","if(manualArchiveBefore){\n for(const k of Object.keys(a))delete a[k];Object.assign(a,manualArchiveBefore);\n if(!strideManualQaCommit(manualArchiveRaw,null,[...d.history,archived]))return alert('Impossible d’enregistrer le bilan. La séance reste ouverte et le journal est inchangé.');\n document.getElementById('feedbackdialog')?.remove();show('history');return;\n}\nd.history.push(archived);d.active=null;if(a.once?.incomingId){"],
["(sessionStatus(x)!=='complete'&&!x.supplemental&&!d.active&&x.programId===d.program?.id&&!strideFeedbackRequiresReview(x.feedback)&&!x.logs.some(z=>z.feel==='pain')&&strideResumeItems(x).length?btn(x.logs.length?'Reprendre cette séance':'Rattraper cette séance','reopenSession('+i+')',true):'')","((strideIsManualQa(x)?strideManualQaResumable(x):(sessionStatus(x)!=='complete'&&!x.supplemental&&!d.active&&x.programId===d.program?.id&&!strideFeedbackRequiresReview(x.feedback)&&!x.logs.some(z=>z.feel==='pain')&&strideResumeItems(x).length))?btn(x.logs.length?'Reprendre cette séance':'Rattraper cette séance','reopenSession('+i+')',true):'')"],
["if(!strideCanResume(h))for(const b of el.querySelectorAll('button'))if(b.getAttribute('onclick')==='reopenSession('+i+')')b.remove()};","if(!strideCanResume(h))for(const b of el.querySelectorAll('button'))if(b.getAttribute('onclick')==='reopenSession('+i+')')b.remove();\n if(strideIsManualQa(h)&&h.partial&&!strideManualQaResumable(h)){\n  const note=document.createElement('p');note.className='coach-inline-note';note.dataset.manualResumeRefusal='';\n  note.textContent=d.active?'Termine la séance active avant de reprendre.':\n   !strideManualQaVenue(h.gym)?'Choisis le lieu d’origine pour reprendre.':\n   !strideManualQaHealth()||h.plan?.slice(h.i).some(k=>!strideManualQaSafe(k,h.gym))?'Vérifie les restrictions et le matériel avant de reprendre.':\n   'Cette séance ne peut pas être reprise sans modifier ce qui a déjà été enregistré.';\n  el.querySelector('.sessionhero')?.append(note);\n }\n};"],
["id=x.once?'stride-once':x.programId||'legacy';","id=strideIsManualQa(x)?'stride-manual-qa':x.once?'stride-once':x.programId||'legacy';"],
["lastDate='',once=id==='stride-once';return '<details class=\"journalgroup\" '+(current||once?'open':'')+'>'+(once?","lastDate='',once=id==='stride-once',manual=id==='stride-manual-qa';return '<details class=\"journalgroup\" '+(current||once||manual?'open':'')+'>'+(manual?'<summary><small>HORS PROGRAMME</small><b>Séances personnalisées</b><span>'+rows.length+'</span></summary>':once?"],
["<strong>'+(x.once?esc(x.sessionName||'Séance ponctuelle'):x.supplemental?'","<strong>'+(strideIsManualQa(x)?esc(x.sessionName||'Séance personnalisée'):x.once?esc(x.sessionName||'Séance ponctuelle'):x.supplemental?'"]
]){
 assert.equal(html.split(from).length,2,'Ambiguous native anchor: '+from.slice(0,70));
 html=html.replace(from,()=>to);
}

if(process.argv[3]){
 const module=fs.readFileSync(process.argv[3],'utf8'),ui=fs.readFileSync(require('node:path').join(__dirname,'creations-qa.js'),'utf8');
 const anchor="function strideIsAssistanceEntry(a,k){",hook="strideSyncLayoutEditor(dlg,true);dlg.addEventListener('change',()=>strideSyncLayoutEditor(dlg));dlg.showModal()}";
 assert.equal(html.split(anchor).length,2);assert.equal(html.split(hook).length,2);
 html=html.replace(anchor,()=> "const strideManualCreationModule=(()=>{const module={exports:{}};\n"+module+"\nreturn module.exports;})();\n"+ui+"\n"+anchor);
 html=html.replace(hook,()=>hook.replace("dlg.showModal()","strideManualCreationMount(dlg);dlg.showModal()"));
}
process.stdout.write(html);
