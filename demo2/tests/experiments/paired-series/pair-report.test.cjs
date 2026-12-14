'use strict';
const assert=require('node:assert/strict');
const {pairJournalReport}=require('./pair-report.cjs');
const a={k:'dbpress',pairTicket:'fixture-1',pairRound:1,setNumber:1,reps:10,kg:22,repetitionBasis:'total',status:'complete'};
const b={...a,k:'dbrow',reps:9,kg:18,repetitionBasis:'per_side'};
const prior={k:'dbrow',reps:7,kg:20}; // legacy side basis unknown
const inputs=[prior,a,b],before=JSON.stringify(inputs);
const r=pairJournalReport(inputs);
assert.equal(r.completedPairSets,2);assert.equal(r.totalRepetitions,28);
assert.equal(r.blocks[0].rounds[0].steps.find(x=>x.exercise==='dbrow').repsEntered,9);
assert.equal(JSON.stringify(inputs),before);
assert.deepEqual(pairJournalReport([a,b,a]),{ok:false,reason:'duplicate_pair_log'});
assert.deepEqual(pairJournalReport([a,{...b,repetitionBasis:'total'}]),{ok:false,reason:'invalid_pair_log'});
assert.deepEqual(pairJournalReport([{...a,loadKind:'assistance'}]),{ok:false,reason:'invalid_pair_log'});
assert.equal(pairJournalReport([b]).completedPairSets,1); // partial results valid
assert.equal(pairJournalReport([a,{...a,pairTicket:'fixture-2'}]).completedPairSets,2);
assert.equal(pairJournalReport([prior]).completedPairSets,0);
console.log('Résumé isolé : une entrée de série par validation, reps par côté explicites, doublons refusés et historique inchangé.');
