'use strict';
/*
QA UNIQUEMENT — pas d'activation, de mutation de profils ou de diffusion.
Rejouer depuis la racine : node demo2/tests/experiments/custom-workout-blueprint/r241-manual-reader-proof.cjs
Base native : 4d0027cbf51b46f5b28989e5eebe2af0dd8474e7, index.html blob 2bb1d61ebff4c151386932bf3020ba20df73f656.
Admission reprise de af235cff65c4ede24b1a5302103b99d21fe26baf et intégrée au script pour la reproductibilité.
Le lecteur n'est pas chargé ni modifié par l'application ; seuls les corps de fonctions natifs sont extraits et adaptés dans le banc.
Vérifié en V8 avec stubs de DOM, d'horloge, d'éligibilité et de stockage, sans navigateur réel.
Restent indispensables avant activation : résoudre lieu/éligibilité et intégrité des données à l'ouverture ET à chaque reprise;
intégrer la commande de lancement et la classification/reprise Journal pérennes (reopenSession actuel exige un programme);
tester en navigateur les valeurs visibles, la conservation de la charge 0 et les modifications d'exercice/guide;
tester stockage/rafraîchissement, affichage de reprise et clôture de bout en bout avec profils fictifs.
Les doses hétérogènes, circuits et doublons restent non représentables dans ce lecteur ; jamais rabattus silencieusement.
*/
const adapt=(()=>{const module={exports:{}};
'use strict';
// Deliberately unsigned, QA-only; never installs an active session.
module.exports=function qaManualReader(before, args, recheck, now) {
 const result=recheck(before,args);
 if(!result.admissible)return result;
 if(!Number.isFinite(now)||!result.plan.length)return {admissible:false,launchEnabled:false,reason:'clock'};
 return {admissible:true,launchEnabled:false,active:{strideManualReaderQaV1:true,
  manualTitle:result.title,sessionKind:'manual',programId:null,manualModelId:result.modelId,
  gym:result.venueRef,start:now,plan:[...result.plan],prescription:JSON.parse(JSON.stringify(result.details)),
  manualRules:JSON.parse(JSON.stringify(result.manualRules)),i:0,s:0,rest:0,logs:[],skips:[]}};
};

return module.exports;})();
const stage=(()=>{const module={exports:{}};
'use strict';
const runtime=function strideManualReaderQaRule(a,k){
 if(a?.strideManualReaderQaV1!==true)return null;
 if(a.sessionKind!=='manual'||a.programId!==null||a.once||a.isSharedWorkout||a.gym!==gymName()||
 !Object.hasOwn(a.manualRules||{},k)||!Object.hasOwn(a.prescription||{},k))throw new Error('Unsupported QA manual reader state');
 return a.manualRules[k];
};
module.exports=function buildForHarness(html){
 const once=(needle,replacement)=>{
  if(html.indexOf(needle)<0||html.indexOf(needle)!==html.lastIndexOf(needle))throw Error('Missing/ambiguous native anchor: '+needle);
  html=html.replace(needle,replacement);
 };
 once('function strideWorkSetRepDefault(a,k,entry,fallback){',runtime.toString()+'\nfunction strideWorkSetRepDefault(a,k,entry,fallback){\n if(strideManualReaderQaRule(a,k))return {reps:Number(a.prescription[k].reps)||fallback};');
 once('function stridePrefillWorkSet(a,k){','function stridePrefillWorkSet(a,k){\n const manual=strideManualReaderQaRule(a,k);if(manual)return Object.hasOwn(manual,"plannedKg")?{kg:manual.plannedKg}:null;');
 once('if(!coachScreenAllows(d.coachScreen)||readinessState().level===\'stop\'||!safeAvailable(k)){a.partial=true;', 'if(!coachScreenAllows(d.coachScreen)||readinessState().level===\'stop\'||!safeAvailable(k)||(a.strideManualReaderQaV1===true&&a.gym!==gymName())){a.partial=true;');
 once("const dose=exerciseDose(k);a.s++;if(timed&&!hold||a.s>=dose.sets){a.i++;resumeDeferred(a)}a.rest=timed&&!hold?0:Date.now()+strideCoachRestAfterSet(a,k,dose,a.logs.at(-1))*1000;",
  "const dose=exerciseDose(k),manual=strideManualReaderQaRule(a,k);a.s++;const last=timed&&!hold||a.s>=dose.sets;if(last){a.i++;resumeDeferred(a)}if(manual){const seconds=last?(a.i<a.plan.length?manual.restAfter:0):manual.restBetween;a.rest=seconds?Date.now()+seconds*1000:0}else a.rest=timed&&!hold?0:Date.now()+strideCoachRestAfterSet(a,k,dose,a.logs.at(-1))*1000;");
 once("feedback.stopReason!=='pain'&&(!a.prescription||['recovery','endurance','mobility','guided'].includes(a.sessionKind)||a.logs.some(z=>z.reps>0&&!isTimed(z.k))","feedback.stopReason!=='pain'&&(!a.prescription||['recovery','endurance','mobility','guided'].includes(a.sessionKind)||a.strideManualReaderQaV1===true&&a.logs.some(z=>z.durationSeconds>0&&z.status==='complete'&&!strideComplementaryPhase(z.k))||a.logs.some(z=>z.reps>0&&!isTimed(z.k))");
 once("if(!a.once&&!strideJunior()&&!p?.trial)d.coachLevel", "if(!a.once&&!a.strideManualReaderQaV1&&!strideJunior()&&!p?.trial)d.coachLevel");
 const part=(first,last)=>{
  const i=html.indexOf(first),j=html.indexOf(last,i+first.length);
  if(i<0||j<0)throw Error('Native section not found: '+first);
  return html.slice(i,j).trim();
 };
 return [
  part('function strideManualReaderQaRule','function strideStationMemoryVenue'),
  part('function stridePrefillWorkSet','function stridePrefillLastSet'),
  part('function log(){','function strideSkipComplementaryPhase'),
  part('function commitFeedback(', 'function chart('),
  part('function strideTimedSeries(', 'function strideEffortClockMarkup('),
  part('function exerciseDose(', 'function muscleGroup('),
  part('function resumeDeferred(', 'function skip(')
 ].join('\n');
};

return module.exports;})();
const run=(()=>{const module={exports:{}};
'use strict';
module.exports=function run(html,stage,adapter,admission,A){
 let now=100000,venue='Maison',safe=true;
 const native=stage(html),d={active:null,history:[],program:{id:'main',completed:4,total:12},coachLevel:2,strideOnce:{pending:1}};
 let persisted, view;
 const inputs={kg:{value:'17'}, reps:{value:'7'}, feel:{value:'hard'},fd:{value:'normal'},ff:{value:'normal'},fp:{value:'good'}, fn:{value:''},feedbackdialog:{remove(){}}};
 const dep={d,Date:{now:()=>now},gymName:()=>venue,coachScreenAllows:()=>true,readinessState:()=>({level:'normal'}),safeAvailable:()=>safe,
  document:{getElementById:k=>inputs[k]},isTimed:k=>k==='bike',strideAtHome:()=>true,strideIsAssistanceEntry:()=>false,confirm:()=>true,
  alert:()=>{},save:()=>{persisted=JSON.stringify(d)},render:()=>{},timedMinutes:{},strideTimerNearlyDone:(t,at)=>at>=t.end,
  strideHasModernCoachRules:()=>false,strideJunior:()=>false,strideBonusOriginalDone:()=>false,strideMayAdvancePartial:()=>false,strideOptionalWorkVerified:()=>true,
  interpretFeedback:()=>({}),show:k=>{view=k},strideCoachRestAfterSet:()=>90};
 const live=Function(...Object.keys(dep),native+'\nreturn {log,commitFeedback,strideEffortSeconds,strideActiveEffort,strideWorkSetRepDefault,stridePrefillWorkSet};')(...Object.values(dep));
 const exercise=(k,mode,series,restAfter)=>({exercise:k,occurrence:k,mode,series,restAfter});
 const plank=exercise('plank','timed',[{seconds:42,rest:0},{seconds:42,rest:0}],19);
 const push=exercise('push','reps',[{reps:8,rest:17,kg:15},{reps:8,rest:17,kg:15}],45);
 const args={owner:'fake',revision:1,modelId:'fixture',venue:{id:'home',ref:venue,selectable:true},active:null,adult:true,safetyClear:true,
 catalogue:{plank:{native:'hold'},push:{native:'reps'}},eligible:()=>true,
 registry:{owner:'fake',version:1,revision:1,models:[{id:'fixture',venueRef:venue,draft:{version:1,title:'QA',venueId:'home',exercises:[plank,push]}}]}};
 const p=admission.previewManual(args), prepare=(a=args)=>adapter(p,a,admission.recheckManual,now);
 A(prepare({...args,active:{}}).reason==='active');
 A(prepare({...args,venue:{id:'home',ref:'Autre',selectable:true}}).reason==='venue');
 A(prepare({...args,safetyClear:false}).reason==='safety');
 A(prepare({...args,registry:{...args.registry,version:3}}).reason==='version');
 const edit=(exercises,extra={})=>({...args,registry:{...args.registry,models:[{...args.registry.models[0],draft:{...args.registry.models[0].draft,exercises,...extra}}]}});
 A(prepare(edit([plank,{...plank,occurrence:'copy'}])).reason==='occurrence_ids_required');
 A(prepare(edit([plank,push],{circuits:[]})).reason==='shape_or_version');
 A(prepare(edit([plank,{...push,series:[{reps:8,rest:17,kg:15},{reps:9,rest:17,kg:16}]}])).reason==='per_set_dose_required');
 A(prepare(edit([plank,{...push,restAfter:33}])).reason==='snapshot_changed');
 const prepared=prepare(); A(prepared.launchEnabled===false&&d.active===null);
 d.active=prepared.active;
 function timed(k,seconds){
  A(live.strideEffortSeconds(k)===seconds);
  d.active.cardioTimer={k,index:d.active.i,series:d.active.s,start:now,end:now+seconds*1000};
  now+=seconds*1000;live.log();
  A(d.active.logs.at(-1).durationSeconds===seconds&&d.active.logs.at(-1).plannedSeconds===seconds);
 }
 timed('plank',42);A(d.active.rest===0&&d.active.s===1);
 timed('plank',42);A(d.active.rest===now+19000&&d.active.i===1);
 d.active=JSON.parse(persisted).active;
 A(d.active.i===1&&d.active.logs.length===2&&d.active.rest===now+19000);
 now+=19000;
 A(live.strideWorkSetRepDefault(d.active,'push',{reps:13},10).reps===8);
 A(live.stridePrefillWorkSet(d.active,'push').kg===15);
 live.log();A(d.active.logs.at(-1).reps===7&&d.active.logs.at(-1).kg===17);
 A(d.active.rest===now+17000&&d.active.s===1);
 A(live.stridePrefillWorkSet(d.active,'push').kg===15);
 now+=17000;live.log();A(d.active.rest===0&&d.active.i===2);
 live.commitFeedback();live.commitFeedback();
 A(d.history.length===1&&d.active===null&&view==='history');
 A(!d.history[0].partial&&d.history[0].logs.length===4&&d.history[0].sessionKind==='manual');
 A(d.program.completed===4&&d.coachLevel===2&&d.strideOnce.pending===1);
 d.active=prepare().active; safe=false;live.log();A(d.active.partial&&d.active.skipEvents.at(-1).reason==='restriction'&&d.active.logs.length===0);
 safe=true;d.active=prepare().active;venue='Autre';live.log();A(d.active.partial&&d.active.logs.length===0);
};

return module.exports;})();
const admission=(()=>{const module={exports:{}};
'use strict';
// Proof of admission only; never installs d.active or writes profile/storage.
const ID=/^[A-Za-z0-9_-]{1,60}$/;
const exactKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const has=(o,k)=>Object.hasOwn(o,k);
const stop=reason=>Object.freeze({admissible:false,launchEnabled:false,reason});
const freeze=o=>{for(const x of Object.values(o))if(x&&typeof x==='object')freeze(x);return Object.freeze(o);};

function previewManual({registry,owner,revision,modelId,venue,catalogue,eligible,active,adult,safetyClear}={}){
 if(typeof owner!=='string'||!ID.test(owner)||typeof modelId!=='string'||!ID.test(modelId)||
    !registry||registry.owner!==owner)return stop('profile');
 if(registry.version!==1)return stop('version');
 if(!Number.isSafeInteger(revision)||revision<1||registry.revision!==revision)return stop('revision');
 if(active!==null)return stop('active');
 if(adult!==true||safetyClear!==true)return stop('safety');
 if(!Array.isArray(registry.models)||registry.models.length>12)return stop('registry');
 const found=registry.models.filter(x=>x?.id===modelId);
 if(found.length!==1)return stop('model');
 const [{draft,venueRef}]=found;
 if(!exactKeys(draft,['version','title','venueId','exercises'])||draft.version!==1)return stop('shape_or_version');
 if(!venue||typeof venue.ref!=='string'||!venue.ref.trim()||venue.ref!==venueRef||
    typeof draft.venueId!=='string'||!ID.test(draft.venueId)||venue.id!==draft.venueId||
    venue.selectable!==true)return stop('venue');
 if(typeof draft.title!=='string'||!draft.title.trim()||draft.title.length>80||
    !Array.isArray(draft.exercises)||draft.exercises.length<1||draft.exercises.length>24)return stop('shape');
 if(!catalogue||typeof catalogue!=='object'||typeof eligible!=='function')return stop('catalogue');
 const occurrences=new Set(),seen=new Set(),plan=[],details=Object.create(null),manualRules=Object.create(null);
 for(let i=0;i<draft.exercises.length;i++){
  const x=draft.exercises[i];
  if(!exactKeys(x,['exercise','occurrence','mode','series','restAfter'])||typeof x.occurrence!=='string'||
     !ID.test(x.occurrence)||occurrences.has(x.occurrence)||typeof x.exercise!=='string'||!ID.test(x.exercise))return stop('shape');
  const k=x.exercise;
  if(seen.has(k))return stop('occurrence_ids_required');
  if(!has(catalogue,k))return stop('removed_exercise');
  const native=catalogue[k]?.native;
  if(!['reps','hold','cardio'].includes(native)||x.mode!==(native==='reps'?'reps':'timed'))return stop('exercise_mode');
  try{if(eligible(k,venue.ref)!==true)return stop('unavailable');}catch{return stop('unavailable');}
  const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  if(!Array.isArray(x.series)||!integer(x.series.length,1,10)||!integer(x.restAfter,0,600))return stop('dose');
  const durationKey=native==='reps'?'reps':'seconds',s=x.series[0],allowed=(v)=>exactKeys(v,has(v??{},'kg')?['rest',durationKey,'kg']:['rest',durationKey]);
  for(const z of x.series){
   if(!allowed(z)||!integer(z.rest,0,600)||!integer(z[durationKey],1,native==='reps'?50:1800)||
      (has(z,'kg')&&(native!=='reps'||!Number.isFinite(z.kg)||z.kg<0||z.kg>400)))return stop('dose');
   if(z.rest!==s.rest||z[durationKey]!==s[durationKey]||has(z,'kg')!==has(s,'kg')||z.kg!==s.kg)return stop('per_set_dose_required');
  }
  if(native==='cardio'&&x.series.length!==1)return stop('cardio_series_unsupported');
  occurrences.add(x.occurrence);seen.add(k);plan.push(k);
  details[k]={sets:x.series.length,rest:s.rest,...(native==='reps'?{reps:String(s.reps)}:
     native==='hold'?{holdSeconds:s.seconds}:{minutes:s.seconds/60})};
  // Separate explicit intent until shared player supports exact manual targets.
  manualRules[k]={restBetween:s.rest,restAfter:x.restAfter,...(has(s,'kg')?{plannedKg:s.kg}:{})};
 }
 return freeze({admissible:true,launchEnabled:false,owner,revision,modelId,venueRef,title:draft.title,plan,details,manualRules,
  report:'shared_player_manual_dose_not_connected'});
}

function recheckManual(before,args){
 const after=previewManual(args);
 if(!after.admissible)return after;
 if(!before?.admissible||JSON.stringify(before)!==JSON.stringify(after))return stop('snapshot_changed');
 return after;
}
module.exports={previewManual,recheckManual};

return module.exports;})();
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const bytes=fs.readFileSync(process.argv[2]||'demo2/index.html');
const sha=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
assert.equal(sha,'2bb1d61ebff4c151386932bf3020ba20df73f656','Use the exact r241 index.html');
let count=0;
run(bytes.toString('utf8'),stage,adapt,admission,v=>{count++;assert.ok(v,'Assertion '+count)});
console.log(count+' assertions passed against r241 '+sha);
