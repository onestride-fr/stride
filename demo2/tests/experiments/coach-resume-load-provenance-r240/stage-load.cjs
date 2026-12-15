'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [source,out]=process.argv.slice(2);
let s=fs.readFileSync(source,'utf8');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert(['908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed','56bd482dc0ac27b85ca315d6a373d7f06520f2614e279ab96df03c60c4dc84dc'].includes(sha(s)));
function edit(a,b){assert.equal(s.split(a).length,2,a);s=s.replace(a,b);}
const start='function stridePrefillWorkSet(a,k){';
edit(start,`// QA: current-workout load has a different provenance from work already credited to the session.
function strideQaResumedVenueLoad(a,k){
 if(location.hostname!=='127.0.0.1'||!a?.gym||a.once||a.isSharedWorkout||
    !Array.isArray(a.resumeEvents)||!a.resumeEvents.some(e=>e?.toGym===a.gym&&e?.fromGym&&e.fromGym!==a.gym))return undefined;
 const assistance=strideIsAssistanceEntry(a,k);
 if(!assistance&&!strideStationVenueBound(k))return undefined;
 const kind=assistance?'assistance':null,venue=a.gym;
 const current=(Array.isArray(a.logs)?a.logs:[]).filter(z=>z?.gym===venue&&strideIsMemorySet(z,k)&&(!kind||z.loadKind===kind)).at(-1);
 const m=strideOwnMemorySlot(a,k,venue,kind);
 if(strideStaleSetEntry(a,m))return current||{staleLoad:m.entry.kg,staleDate:m.stamp};
 return m?.entry||current||null;
}

`+start);
const base=" if(a?.coachRevision&&strideHasModernCoachRules(a.coachRevision,97)&&!a.once&&!a.isSharedWorkout){";
edit(base,` const resumedVenueLoad=strideQaResumedVenueLoad(a,k);
 if(resumedVenueLoad!==undefined)return resumedVenueLoad;
`+base);
fs.writeFileSync(out,s);console.log(sha(s));
