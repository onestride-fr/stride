const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const src=fs.readFileSync(process.argv[2],'utf8');
const start='function strideDosePlannedEvidence(', end='function strideVolumeEvidence(';
const body=src.slice(src.indexOf(start),src.indexOf(end));
assert(body.includes('strideTechniqueWasSubstituted')); assert(body.includes('return strideVolumeEvidence'));
let pair=[],substituted=false;
const ctx=vm.createContext({strideRecentAttemptDays:()=>pair, strideTechniqueWasSubstituted:()=>substituted,strideVolumeEvidence:()=>3});
vm.runInContext(body+'\nthis.fn=strideDosePlannedEvidence;',ctx);
const fresh=()=>[1,2].map(i=>({h:{closureKind:'finished',programId:'p',originalPlan:['cablepress'],feedback:{fatigue:'medium'},originalPrescription:{cablepress:{sets:3,rest:90}}},logs:[1,2,3].map(setNumber=>({setNumber,gym:'A',loadKind:'load'}))}));
const call=()=>ctx.fn({id:'p'},'cablepress',2000,'A',false);
pair=fresh();assert.equal(call(),3);
for(const corrupt of [
 p=>p.pop(),p=>p[0].logs.push({setNumber:4,gym:'A'}),p=>p[0].h.originalPrescription.cablepress.rest=60,
 p=>p[0].logs[0].gym='B',p=>p[0].h.originalPlan=['press'],p=>p[0].h.programId='other',
 p=>p[0].h.closureKind='partial',p=>p[0].h.feedback.fatigue='high',p=>p[0].logs[0].loadKind='assistance'
]){pair=fresh();corrupt(pair);assert.equal(call(),0);}
pair=fresh();substituted=true;assert.equal(call(),0);
console.log('CH14 exact gate: 1 comparable pair accepted; 10 unsuitable pairs refused');
