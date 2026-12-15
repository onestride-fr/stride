'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const now=1780000000000, stop=now-600, start=stop-300000;
const mark=when=>({reason:'restriction',healthReview:'health_review_required_v1',date:when});
const active=(over={})=>({start,stoppedAt:stop,partial:true,programId:'fixture',sessionNumber:1,logs:[],skipEvents:[mark(stop)],...over});
const close=(over={})=>active({end:stop,closureKind:'interrupted',...over});
function engine(src, variant){
 const functions=[];
 for(const n of ['strideHasDurableReview','strideHasSessionBoundReview','strideInterruptedForHealth','strideHistoryHealthSignal','strideRecentHealthSignal','strideCanResume']){
  const p=src.indexOf('function '+n+'(');
  if(p<0)continue;
  const end=n==='strideCanResume'?src.indexOf('\n',p):src.indexOf('\n}',p)+2;
  functions.push(src.slice(p,end));
 }
 const p=src.indexOf('function finish(){'),e=src.indexOf('\n',p);
 functions.push(src.slice(p,e));
 const events={resume:[], dialogs:[],history:[]};
 const context={d:{history:[],program:{id:'fixture',completed:0}},sessionStatus:h=>h.partial?'partial':'complete',
  strideRecoveryPasses:()=>[],journalSessionNumber:h=>h.sessionNumber,strideFeedbackRequiresReview:()=>false,strideResumeItems:()=>[1],
  strideCoachHealth:s=>({blocked:s==='native pain'}),strideMayAdvancePartial:()=>false,strideSharedJournalKind:()=>'Fictif',
  btn:(label,action)=>'['+label+':'+action+']',
  document:{getElementById:()=>null,createElement:()=>({showModal(){events.dialogs.push(this.innerHTML)}}),body:{appendChild(){}}}};
 vm.createContext(context);vm.runInContext(functions.join('\n'),context);
 return {c:context,events,variant};
}
let assertions=0;
function eq(actual,expected,label){assert.equal(actual,expected,label);assertions++}
const [stock,old,cand]=process.argv.slice(2).map((f,i)=>engine(fs.readFileSync(f,'utf8'),['stock','old','candidate'][i]));
for(const b of [stock,old,cand]){
 const {c}=b;
 const legacy=[close({skipEvents:[]}),close({skipEvents:[{reason:'fatigue'},{reason:'restriction',date:stop}]}),
  close({skipEvents:[mark(String(stop)),mark(null),mark(0)]})];
 for(const h of legacy){
  const before=JSON.stringify(h);c.d.history=[h];
  eq(c.strideCanResume(h),true,b.variant+' legacy resumable');
  eq(c.strideRecentHealthSignal(now),false,b.variant+' no health on legacy restriction/fatigue');
  eq(JSON.stringify(h),before,b.variant+' no writes');
 }
 for(const h of [close({skipEvents:[{reason:'pain'}]}),close({skipEvents:[{reason:'abandon',note:'native pain'}]}),close({logs:[{feel:'pain'}]})]){
  c.d.history=[h];
  eq(c.strideCanResume(h),false,b.variant+' native pain remains blocked');
  eq(c.strideRecentHealthSignal(now),true,b.variant+' native pain recognized');
 }
}
for(const h of [close(),close({stoppedAt:undefined})]){
 for(const b of [old,cand]){
  const {c}=b;c.d.history=[h];
  eq(c.strideCanResume(h),false,b.variant+' valid durable hold blocks reopen');
  eq(c.strideRecentHealthSignal(now),true,b.variant+' same-session stop is scoped correctly');
  eq(c.strideRecentHealthSignal(now+49*3600000),false,b.variant+' global lookback expires');
  eq(c.strideCanResume(h),false,b.variant+' hold itself survives lookback');
 }
}
const foreign=[close({skipEvents:[mark(now+10000)]}),close({skipEvents:[mark(start-1)]}),
 close({skipEvents:[mark(stop-1)]}),close({partial:false,closureKind:'finished'}),
 close({start:stop+1})];
for(const h of foreign){
 const before=JSON.stringify(h);
 old.c.d.history=[h];cand.c.d.history=[h];
 eq(old.c.strideRecentHealthSignal(now),true,'old false attribution reproduced');
 eq(cand.c.strideRecentHealthSignal(now),false,'foreign event not a recent health recommendation');
 eq(cand.c.strideCanResume(h),false,'explicit marked dossier remains fail-closed');
 eq(JSON.stringify(h),before,'history unchanged');
}
const cleanNew=close({partial:false,closureKind:'finished',skipEvents:[]});
cand.c.d.history=[foreign[0],cleanNew];
eq(cand.c.strideHistoryHealthSignal(cleanNew),false,'unrelated exercise history unchanged');
eq(cand.c.strideRecentHealthSignal(now),false,'independent session unaffected by detached event');
for(const b of [stock,old,cand]){
 b.c.d.active=close({partial:false,closureKind:'finished'});
 b.c.finish();const dialog=b.events.dialogs.at(-1);
 eq(dialog.includes('[Retour:'),b!==old,b.variant+' normal Bilan close');
 eq(dialog.includes('[Enregistrer mon bilan:'),true,b.variant+' native save available');
 b.c.d.active=close();b.c.finish();const partial=b.events.dialogs.at(-1);
 eq(partial.includes('[Continuer ma séance:'),b===stock,b.variant+' no false resume affordance');
 eq(partial.includes('[Enregistrer mon bilan:'),true,b.variant+' partial Bilan preserved');
}
console.log(JSON.stringify({assertions,markerBoundWitnesses:2,detachedWitnesses:foreign.length,normalAndPainParity:true,scope:'native JS functions and lightweight dialog mock; not Chromium or SW'}));