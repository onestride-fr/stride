#!/usr/bin/env node
'use strict';
// Reproduce on Demo 1.0.177 r230, source commit 3609563c2df1a6bdc5dae0cc0f5659239e662468:
//   node demo2/tests/experiments/r230-hypertrophy-rest-evidence.cjs demo2/index.html
//   node demo2/tests/experiments/r230-hypertrophy-rest-evidence.cjs demo2/index.html --emit-index > candidate-index.html
// --emit-index never writes a file itself. No publication or use of real profiles.
// Plotkin et al. (2022), DOI 10.7717/peerj.14142: rep and load progression were
// viable in resistance-trained adults over eight weeks; this does not validate
// our 14-day product safeguard or establish a detraining/medical threshold.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const marker = ' if(unknownAssistance)return {state:\'reference\'};\n const [a,b]=profiles;';
const update = [
" if(unknownAssistance)return {state:'reference'};",
" // An adult gym hypertrophy cue must not inherit momentum from another",
" // plan, an old goal, an unknown prescription, or a gap at this exercise.",
" const continuity=!!program?.id&&!program.onceKind&&!program.trial&&!assisted&&",
"   ['muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(program.focus)&&",
"   !program.secondary?.includes('strength')&&!d.active&&!strideAtHome()&&!strideJunior();",
" const continuitySince=continuity?Math.max(Number(program.started)||0,Number(program.strideVolumeGoalChangedAt)||0):0;",
" const changedRest=h=>Number.isInteger(dose.rest)&&Number.isInteger(h.originalPrescription?.[k]?.rest)&&dose.rest!==h.originalPrescription[k].rest;",
" if(continuity){",
"  if(recent.some(({h})=>h.programId!==program.id||(h.end||h.start)<continuitySince||",
"     !Number.isInteger(h.originalPrescription?.[k]?.sets)||!range(h.originalPrescription?.[k]?.reps)))",
"   return {state:'reference',trainingContextChanged:true};",
"  if(recent.some(({h})=>changedRest(h)))return {state:'reference',recoveryPrescriptionChanged:true};",
"  const ts=recent.map(({h})=>h.end||h.start);",
"  if(now-ts.at(-1)>14*86400000||ts[1]-ts[0]>14*86400000)return {state:'return_to_anchor'};",
" }",
" const [a,b]=profiles;"
].join('\n');
const cueMarker = " if(step.state==='hold_external')return 'Tu as noté une activité difficile qui sollicitait déjà cette zone.";
const patchCue = [
" if(step.state==='return_to_anchor')return 'Après cette pause sur ce mouvement, retrouve la même technique avec une charge que tu maîtrises. On réévalue après deux passages rapprochés et comparables.';",
" if(step.state==='reference'&&step.recoveryPrescriptionChanged)return 'Le temps de repos prévu a changé sur ce mouvement. Retrouve tes repères avec ta charge habituelle si elle reste maîtrisée.';",
" if(step.state==='reference'&&step.trainingContextChanged)return 'Prends tes repères sur ce programme : les séries précédentes ne suffisent pas pour conseiller une hausse ici.';",
].join('\n')+'\n'+cueMarker;

const stableMarker="  const stable=program?.id&&strideStableRepEvidence(program,k,now,gym,sets,strideDosePerSide(dose),{low,high});";
const stableUpdate=[
 "  const stable=program?.id&&strideStableRepEvidence(program,k,now,gym,sets,strideDosePerSide(dose),{low,high});",
 "  // Old-goal or pre-hiatus logs cannot explain a plateau in the new context.",
 "  // This is a cue-specific evidence check; the separate volume calculator is unchanged.",
 "  const stableAttempts=continuity&&stable?strideRecentAttemptDays(k,now,4):[];",
"  const recentStableTimes=stableAttempts.map(({h})=>h.end||h.start);",
 "  const stableInContext=!continuity||!stable||recentStableTimes.length===4&&",
 "   !stableAttempts.some(({h})=>changedRest(h))&&",
"   recentStableTimes.every((at,i)=>at>=continuitySince&&(!i||at-recentStableTimes[i-1]<=14*86400000));"
].join('\n');
function replaceOnce(input,from,to){
  if(input.split(from).length!==2)throw new Error('Expected exactly one expected source patch marker');
  return input.replace(from,to);
}
const sourcePath=process.argv.slice(2).find(x=>!x.startsWith('--'))||'demo2/index.html';
const original=fs.readFileSync(sourcePath,'utf8');
const candidate=replaceOnce(replaceOnce(replaceOnce(replaceOnce(original,marker,update),cueMarker,patchCue),stableMarker,stableUpdate),"  if(stable)return {state:'stable_reps'","  if(stable&&stableInContext)return {state:'stable_reps'");
if(process.argv.includes('--emit-index')){fs.writeFileSync(1,candidate);process.exit(0);}
function body(code,head,next){
 const a=code.indexOf(head),b=code.indexOf('\nfunction '+next+'(',a);
 assert.ok(a>=0&&b>a,head);
 return code.slice(a,b);
}
function getCode(code){return [
 body(code,'function recordedSessions(', 'weeklyCounts'),
 body(code,'function strideRecentAttemptDays(', 'strideVolumeEvidence'),
 body(code,'function strideStableRepEvidence(', 'plannedSets'),
 body(code,'function strideProgressionDecision(', 'strideAssistanceCue'),
 code.slice(code.indexOf('function strideProgressionCue('),code.indexOf('const strideHomeStrengthLimitText')),
].join('\n');}
const day=86400000, base=Date.UTC(2026,0,1), exercise='legpress', gym='fixture-gym';
const rows=[
 // Name, days ago, fixture overrides, baseline state, candidate state
 ['same-load advance reps',[14,7],{},'reps','reps'],
 ['new load allowed after two easy passes',[14,7],{reps:12,feel:'easy'},'load','load'],
 ['post-pause needs a second fresh exposure',[25,5],{},'reps','return_to_anchor'],
 ['after two exposures do not hold progression',[10,3],{},'reps','reps'],
 ['old history but no change in workout',[25,17],{},'reps','return_to_anchor'],
 ['one sample from another program',[14,7],{oldId:'other-program'},'reps','reference'],
 ['old goal below the new cutoff',[14,7],{goalAgo:10},'reps','reference'],
 ['prior rest 120 versus prescribed 90',[14,7],{oldRest:120},'reps','reference'],
 ['old dose missing',[14,7],{oldMissing:true},'reps','reference'],
 ['different device/gym does not compare',[14,7],{oldGym:'other-gym'},'reference','reference'],
 ['fatigue beats progression',[14,7],{fatigue:true},'recover','recover'],
 ['health restriction beats progression',[14,7],{restriction:true},'unavailable','unavailable'],
 ['old skipped attempt never positive',[14,7],{oldSkipped:true},'reference','reference'],
 ['older rest mismatch must not explain plateau',[25,18,11,4],{oldRest:120},'stable_reps','reps'],
 ['old-goal plateau expires once two fresh passages are logged',[25,18,11,4],{goalAgo:15},'stable_reps','reps'],
 ['stable comparable four-pass plateau',[25,18,11,4],{},'stable_reps','stable_reps'],
 ['hard overlapping activity preserves rest',[14,7],{external:true},'hold_external','hold_external'],
 ['return boundary 14 days',[21,7],{},'reps','reps'],
 ['one exposure not enough',[7],{},'reference','reference'],
 ['home unchanged',[25,5],{home:true},'reps','reps'],
 ['active workout does not adopt candidate',[25,5],{active:true},'reps','reps'],
 ['strength unchanged',[25,5],{secondary:['strength']},'reps','reps'],
];
const conclusions=[];
for(const weeks of [4,8,12]){
 for(const level of ['beginner','regular','advanced']){
  for(const [name,days,fx,oldState,newState] of rows){
   const now=base+weeks*7*day;
   const p={id:'training',focus:'muscle',secondary:fx.secondary||[],started:base,frequency:2,weeks,completed:weeks*2-2,
    strideVolumeGoalChangedAt:fx.goalAgo?now-fx.goalAgo*day:0};
   const dose=Object.freeze({sets:3,reps:'8–12',rest:90,minutes:6});
   const history=days.map((ago,i)=>({end:now-ago*day,gym:i===0&&fx.oldGym||gym,programId:i===0&&fx.oldId||p.id,
    feedback:{difficulty:fx.feel||'normal',fatigue:'normal'},originalPrescription:i===0&&fx.oldMissing?{}:{[exercise]:i===0&&fx.oldRest?{...dose,rest:fx.oldRest}:dose},
    skips:i===0&&fx.oldSkipped?[exercise]:[],
    logs:[1,2,3].map(setNumber=>({k:exercise,setNumber,kg:35,status:'complete',reps:fx.reps||9,feel:fx.feel||'normal'}))}));
   const d={history,program:p,level,...(fx.active?{active:{coachRevision:229,prescription:{[exercise]:dose}}}:{})}, snapshot=JSON.stringify(d);
   const env={d,Date:class FixtureDate extends Date {static now(){return now;}},gymName:()=>gym,isTimed:()=>false,safeAvailable:()=>!fx.restriction,
    movementPatterns:{legpress:'squat'},recentPainPatterns:()=>new Set(),hardFatigue:()=>!!fx.fatigue,
    readinessState:()=>({factor:1}),strideExternalLocallyLoaded:()=>!!fx.external,muscleCredits:()=>({quads:1}),
    strideHistoryHealthSignal:()=>false,localDay:t=>new Date(t).toISOString().slice(0,10),dayNumber:s=>Date.parse(s)/day,
    strideDosePerSide:()=>false,strideJunior:()=>false,strideAtHome:()=>!!fx.home,strideHomeProgressionCue:()=>'',eventContext:()=>({factor:1}),
    strideHasModernCoachRules:()=>true,externalSportEvents:()=>fx.external?[{}]:[],cyclePhase:()=>({phase:'progress'}),strideRepsForDisplay:n=>n};
   const results=[original,candidate].map(code=>{
    const vmContext=vm.createContext({...env, k:exercise,dose,p,now,gym,events:env.externalSportEvents()});
    const result=vm.runInContext(getCode(code)+'\n({state:strideProgressionDecision(k,dose,now,gym,p,events).state,cue:strideProgressionCue(p,k,dose)})',vmContext);
    assert.equal(JSON.stringify(d),snapshot,'no mutation of programme or historical data');
    return result;
   });
   assert.deepEqual(results.map(x=>x.state),[oldState,newState], name+' '+level+' '+weeks);
   if(newState==='return_to_anchor')assert.match(results[1].cue,/charge que tu maîtrises/);
   if(newState==='reference'&&oldState==='reps')assert.match(results[1].cue,fx.oldRest?/repos prévu a changé/:/séries précédentes/);
   conclusions.push({name,level,weeks,before:results[0].state,after:results[1].state});
  }
 }
}
console.log(JSON.stringify({scenarios:conclusions.length,stateComparisons:2*conclusions.length,expectedChanges:conclusions.filter(x=>x.before!==x.after).length,
  scope:'VM exact r230 progression decision, cue and history helpers; synthetic examples, stubbed surrounding UI and context; no device run, no whole-cycle simulation.',
  summary:conclusions.filter(x=>x.level==='regular'&&x.weeks===8)},null,2));
