#!/usr/bin/env node
'use strict';
// Replay on OneStride Demo r231 source 883ef8ac015b8ea5d56116d8b87ee462c1a98f8f:
// node demo2/tests/experiments/r231-plateau-effort.cjs demo2/index.html
// --emit-index renders the candidate on stdout without editing the input.
// --emit-index never writes a file itself. No publication or use of real profiles.
// Plotkin et al. (2022), DOI 10.7717/peerj.14142: rep and load progression were
// viable in resistance-trained adults over eight weeks; this does not validate
// our 14-day product safeguard or establish a detraining/medical threshold.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const decisionMarker="  if(stable&&stableInContext)return {state:'stable_reps',minimum:stable.minimum,days:stable.days};";
const decisionUpdate=[
 "  if(stable&&stableInContext){",
 "   // An identical rep count need not mean identical effort. Only two new",
 "   // all-easy completed samples on the same dose can reopen the existing",
 "   // one-rep progression, never change the programmed range or load.",
 "   if(continuity&&a.allEasy&&b.allEasy&&b.kg>0)",
 "    return holdForSport?{state:'hold_external'}:{state:'reps',target:b.min+1,afterPlateau:true};",
 "   return {state:'stable_reps',minimum:stable.minimum,days:stable.days};",
 "  }"
].join('\n');
const cueMarker=" if(step.state==='reps')return 'Si le mouvement reste propre, essaie ";
const cueUpdate=" if(step.state==='reps'&&step.afterPlateau)return 'Tes deux derniers passages comparables étaient faciles au même nombre de répétitions. Si ton geste reste maîtrisé, tu peux essayer "+ 
 "'+strideRepsForDisplay(step.target,dose)+' avec la même charge. Rien n’est imposé.';\n"+cueMarker;
function replaceOnce(input,from,to){
  if(input.split(from).length!==2)throw new Error('Expected exactly one expected source patch marker');
  return input.replace(from,to);
}
const sourcePath=process.argv.slice(2).find(x=>!x.startsWith('--'))||'demo2/index.html';
const original=fs.readFileSync(sourcePath,'utf8');
const candidate=replaceOnce(replaceOnce(original,decisionMarker,decisionUpdate),cueMarker,cueUpdate);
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
 ['stable four normal',[25,18,11,4],{},'stable_reps','stable_reps'],
 ['new easy effort twice at identical reps',[25,18,11,4],{effort:['normal','normal','easy','easy']},'stable_reps','reps'],
 ['last passage only easy',[25,18,11,4],{effort:['normal','normal','normal','easy']},'stable_reps','stable_reps'],
 ['easy then normal again',[25,18,11,4],{effort:['normal','normal','easy','normal']},'stable_reps','stable_reps'],
 ['overlap holds new progression',[25,18,11,4],{effort:['normal','normal','easy','easy'],external:true},'stable_reps','hold_external'],
 ['fatigue guard',[25,18,11,4],{effort:['normal','normal','easy','easy'],fatigue:true},'recover','recover'],
 ['safety guard',[25,18,11,4],{effort:['normal','normal','easy','easy'],restriction:true},'unavailable','unavailable'],
 ['previous performance fell',[25,18,11,4],{effort:['normal','normal','easy','easy'],repTrail:[9,9,10,9]},'maintain','maintain'],
 ['load decision at top unchanged',[25,18,11,4],{effort:['normal','normal','easy','easy'],reps:12},'load','load'],
 ['scope excludes Maison',[25,18,11,4],{effort:['normal','normal','easy','easy'],home:true},'stable_reps','stable_reps'],
 ['scope excludes force goal',[25,18,11,4],{effort:['normal','normal','easy','easy'],secondary:['strength']},'stable_reps','stable_reps'],
 ['scope excludes active session',[25,18,11,4],{effort:['normal','normal','easy','easy'],active:true},'stable_reps','stable_reps'],
 ['rest mismatch holds recommendation',[25,18,11,4],{effort:['normal','normal','easy','easy'],oldRest:120,restIndex:3},'reference','reference'],
 ['changed goal clears stable cue and uses new data',[25,18,11,4],{effort:['normal','normal','easy','easy'],goalAgo:15},'reps','reps'],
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
    feedback:{difficulty:fx.feel||'normal',fatigue:'normal'},originalPrescription:i===0&&fx.oldMissing?{}:{[exercise]:i===(fx.restIndex??0)&&fx.oldRest?{...dose,rest:fx.oldRest}:dose},
    skips:i===0&&fx.oldSkipped?[exercise]:[],
    logs:[1,2,3].map(setNumber=>({k:exercise,setNumber,kg:35,status:'complete',reps:fx.repTrail?.[i]||fx.reps||9,feel:fx.effort?.[i]||fx.feel||'normal'}))}));
   const d={history,program:p,level,...(fx.active?{active:{coachRevision:229,prescription:{[exercise]:dose}}}:{})}, snapshot=JSON.stringify(d);
   const env={d,Date:class FixtureDate extends Date {static now(){return now;}},gymName:()=>gym,isTimed:()=>false,safeAvailable:()=>!fx.restriction,
    movementPatterns:{legpress:'squat'},recentPainPatterns:()=>new Set(),hardFatigue:()=>!!fx.fatigue,
    readinessState:()=>({factor:1}),strideExternalLocallyLoaded:()=>!!fx.external,muscleCredits:()=>({quads:1}),
    strideHistoryHealthSignal:()=>false,localDay:t=>new Date(t).toISOString().slice(0,10),dayNumber:s=>Date.parse(s)/day,
    strideDosePerSide:()=>false,strideJunior:()=>false,strideAtHome:()=>!!fx.home,strideHomeProgressionCue:()=>'',eventContext:()=>({factor:1}),
    strideHasModernCoachRules:()=>true,externalSportEvents:()=>fx.external?[{}]:[],cyclePhase:()=>({phase:'progress'}),strideRepsForDisplay:n=>n};
   const results=[original,candidate].map(code=>{
    const vmContext=vm.createContext({...env, k:exercise,dose,p,now,gym,events:env.externalSportEvents()});
    const result=vm.runInContext(getCode(code)+'\n({state:strideProgressionDecision(k,dose,now,gym,p,events).state,cue:strideProgressionCue(p,k,dose),target:strideProgressionDecision(k,dose,now,gym,p,events).target})',vmContext);
    assert.equal(JSON.stringify(d),snapshot,'no mutation of programme or historical data');
    return result;
   });
   assert.deepEqual(results.map(x=>x.state),[oldState,newState], name+' '+level+' '+weeks);
   if(newState==='return_to_anchor')assert.match(results[1].cue,/charge que tu maîtrises/);
   if(newState==='reps'&&oldState==='stable_reps'){assert.match(results[1].cue,/comparables étaient faciles/);assert.equal(results[1].target,10);}
   conclusions.push({name,level,weeks,before:results[0].state,after:results[1].state});
  }
 }
}
console.log(JSON.stringify({scenarios:conclusions.length,stateComparisons:2*conclusions.length,expectedChanges:conclusions.filter(x=>x.before!==x.after).length,
  scope:'VM exact r231 progression decision, cue and history helpers; synthetic examples, stubbed surrounding UI and context; no device run, no whole-cycle simulation.',
  summary:conclusions.filter(x=>x.level==='regular'&&x.weeks===8)},null,2));
