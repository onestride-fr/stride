'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8'),mod=require(path.resolve(root,'stride-coach-safety.js'));
const fn=n=>s.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))[0];
const context={strideCoachHealth:mod.inspect};
vm.createContext(context);
vm.runInContext(['strideFeedbackRequiresReview','strideInterruptedForHealth','strideHistoryHealthSignal'].map(fn).join('\n'),context);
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
assert.match(s,/function strideVolumeEvidence[\s\S]*?strideHistoryHealthSignal\(session\)/);
assert.match(s,/function strideProgressionDecision[\s\S]*?strideHistoryHealthSignal\(h\)/);
console.log('Coach historique : 11 cas de signal relus sans écrire, volume, charge et endurance raccordés.');
