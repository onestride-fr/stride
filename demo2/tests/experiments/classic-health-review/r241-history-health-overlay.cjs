'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8'),mod=require(path.resolve(root,'stride-coach-safety.js'));
const context={strideCoachHealth:mod.inspect};
vm.createContext(context);
vm.runInContext(require('./coach-history-source.cjs')(s),context);
for(const [event,expected] of [
 [null,false],[{logs:null,skipEvents:{}},false],[{logs:[null],skipEvents:[null]},false],
 [{logs:[{feel:'pain'}]},true],[{logs:[{reason:'pain'}]},true],[{logs:[{feel:'hard'}]},false],
 [{skipEvents:[{reason:'pain'}]},true],[{skipEvents:[{reason:'replacement',note:'Mon épaule me fait mal'}]},true],
 [{skipEvents:[{reason:'abandon',note:'J’ai mal dormi'}]},false],
 [{skipEvents:[{reason:'replacement',note:'Je n’ai pas de douleur'}]},false],
 [{feedback:{note:'Je viens de me faire mal',interpretation:{pain:false}}},true]
]){
 context.input=event;const old=JSON.stringify(event);
 assert.equal(!!vm.runInContext('strideHistoryHealthSignal(input)',context),expected,old);
 assert.equal(JSON.stringify(event),old);
}
assert.match(s,/sessions:recordedSessions\(\).filter\(h=>!strideHistoryHealthSignal\(h\)\)/);
assert.match(s,/function strideVolumeEvidence[\s\S]*?strideRecentAttemptDays\(k,now\)/);
assert.match(s,/function strideProgressionDecision[\s\S]*?strideRecentAttemptDays\(k,now\)/);
assert.match(s,/function strideRecentAttemptDays[\s\S]*?strideHistoryHealthSignal\(h\)/);
console.log('Coach historique : 11 cas de signal relus sans écrire, volume, charge et endurance raccordés.');
if(s.includes('function strideHasSessionBoundReview(')){
 const when=1_780_000_000_000,marker=date=>({reason:'restriction',healthReview:'health_review_required_v1',date});
 const bound={start:when-60000,end:when,partial:true,logs:[],skipEvents:[marker(when)]};
 for(const [sample,related] of [
  [bound,true],[{...bound,stoppedAt:when},true],[{...bound,partial:false},false],
  [{...bound,skipEvents:[marker(when+1)]},false],[{...bound,skipEvents:[marker(when-60001)]},false],
 ]){
  context.input=sample;const old=JSON.stringify(sample);
  assert.equal(!!vm.runInContext('strideHistoryHealthSignal(input)',context),related);
  assert.equal(vm.runInContext('strideInterruptedForHealth(input)',context),true);
  assert.equal(JSON.stringify(sample),old);
 }
 console.log('Coach historique classique : 5 cas marqueur borné/détaché, garde de reprise et absence d’écriture.');
}

