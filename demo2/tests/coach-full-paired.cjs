'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(path.resolve(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8');
const read=name=>h.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
const room=new Set(['press','row','leg','lat','ham','hip']);
const d={level:'regular',coachScreen:'none'},env={d,strideAge:()=>42,strideAtHome:()=>false,strideProgramLayout:p=>p.coachSplit,
coachScreenAllows:x=>x==='none',exercisePresent:k=>room.has(k),safeAvailable:k=>room.has(k),
strideRuntimeGymStrategy:()=> 'full-paired',weekKinds:()=>['fullA','fullB','fullA']};
const [recommend,template,kind]=vm.runInNewContext(['strideFullPairedContext','strideRecommendFullPaired','strideFullPairedTemplate','sessionKind'].map(read).join('\n')+'\n;[strideRecommendFullPaired,strideFullPairedTemplate,sessionKind]',env);
const p={id:'cycle',frequency:3,focus:'muscle',secondary:['balanced']};
assert(recommend(p));assert(recommend({...p,frequency:2}));
for(const x of [{frequency:1},{frequency:4},{coachSplit:'ppl'},{trial:true},{onceKind:'fullA'},{focus:'sport'},{secondary:['glutes']},{secondary:['endurance']},{eventDate:'2027-01-01'},{sports:'course'}])assert(!recommend({...p,...x}));
assert.deepEqual(Array.from({length:6},(_,i)=>kind(p,i)),['fullA','fullB','fullA','fullB','fullA','fullB']);
assert.deepEqual(Array.from(template(p,'fullA')).slice(0,4),['press','row','leg','ham']);
assert.deepEqual(Array.from(template(p,'fullB')).slice(0,4),['lat','press','hip','leg']);
room.delete('hip');assert(!recommend(p));assert.equal(template(p,'fullB'),null);room.add('hip');
d.coachScreen='hold';assert(!recommend(p));d.coachScreen='none';
d.painExcluded=['press'];assert(!recommend(p));delete d.painExcluded;
d.level='beginner';assert(!recommend(p));
console.log('Coach corps entier : alternance sur deux semaines, repères, niveau et exclusions.');

let evidence=[];Object.assign(env,{recordedSessions:()=>evidence,movementPatterns:{leg:'squat',hip:'hipExt'},strideSeriesLogged:z=>z.reps>0});
const knee=vm.runInNewContext(read('stridePairedKneeFirst')+';stridePairedKneeFirst',env);
const now=Date.UTC(2026,11,14,9),two={...p,frequency:2,completed:3};
assert(knee(two,'fullB',now));assert(!knee(p,'fullB',now));assert(!knee(two,'fullA',now));assert(!knee(two,'fullB',now,{futurePreview:true}));
const last={programId:p.id,sessionNumber:3,end:now-86400000,logs:[{k:'leg',reps:10,feel:'normal'}]};
evidence=[last];assert(!knee(two,'fullB',now));
for(const signal of [{sessionNumber:2},{programId:'ancien'},{once:true},{isSharedWorkout:true},{end:now+1},{logs:[{k:'leg',reps:10,feel:'pain'}]}]){
 evidence=[{...last,...signal}];assert(knee(two,'fullB',now));
}
console.log('Coach deux créneaux : dernière séance attendue, travail de genou effectivement journalisé et priorité sans réécriture.');
