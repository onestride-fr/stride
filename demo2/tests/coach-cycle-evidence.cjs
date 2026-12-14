'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=n=>{const code=html.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))?.[0];assert(code,n);return code};
const now=Date.now(),day=86400000,gym='Salle',k='dbrow';let entries=[];
const api=vm.runInNewContext(require('./coach-history-source.cjs')(html)+'\n'+['strideComparableProgramSample','performanceHistory','performanceTrend','progressionAdvice','cycleMetrics'].map(read).join('\n')+'\n;({performanceHistory,performanceTrend,progressionAdvice,cycleMetrics})',{
 strideCoachHealth:require(path.resolve(root,'stride-coach-safety.js')).inspect,
 recordedSessions:()=>entries.slice().sort((a,b)=>a.end-b.end),
 localDay:a=>new Date(a).toISOString().slice(0,10),dayNumber:s=>Math.floor(Date.parse(s)/day),gymName:()=>gym,hardFatigue:()=>false,readinessState:()=>({factor:1})});
const make=(ago,programId='cycle',options={})=>({
 end:now-ago*day,programId,logs:[1,2,3].map(setNumber=>({k,reps:10,kg:15,setNumber,gym,feel:'easy',status:'complete'})),
 gym,feedback:{difficulty:'normal'},...options});
const side={originalPrescription:{[k]:{reps:'8–10 par côté'}}};
const cases=[
 {h:[make(18,'ancien'),make(10,'ancien'),make(3)],count:1,compare:0,perSide:undefined,accepted:3},
 {h:[make(18,'cycle'),make(10,'cycle'),make(3,'cycle',side)],count:3,compare:0,perSide:true,accepted:1},
 {h:[make(18,'cycle'),make(10,'cycle',side),make(3,'cycle',side)],count:3,compare:1,perSide:true,accepted:2},
 {h:[make(18,'cycle',side),make(10,'cycle'),make(3,'cycle',side)],count:3,compare:0,perSide:true,accepted:1},
 {h:[make(18,'cycle',side),make(10,'cycle',side),make(3,'cycle')],count:3,compare:0,perSide:true,accepted:0},
 {h:[make(18,'cycle',side),make(10,'cycle',{...side,once:{}}),make(3,'cycle',{...side,isSharedWorkout:true}),make(1,'cycle',{...side,supplemental:true})],count:1,compare:0,perSide:true,accepted:1},
 {h:[make(18,'cycle',side),make(10,'cycle',{...side,skipEvents:[{k,reason:'replacement'}]}),make(3,'cycle',{...side,feedback:{note:'J’ai mal au genou'}})],count:3,compare:0,perSide:true,accepted:1}
];
for(const {h,count,compare,perSide,accepted} of cases){entries=h;const before=JSON.stringify(entries),m=api.cycleMetrics('cycle',gym);assert.equal(m.sessions,count);assert.equal(m.comparable.length,compare);assert.equal(api.performanceHistory(k,now,gym,{perSide}).length,accepted);assert.equal(JSON.stringify(entries),before);}
entries=[make(5.1,'cycle',{...side,feedback:{difficulty:'hard'}}),make(5,'cycle',side),make(1,'cycle',side)];
assert.equal(api.performanceHistory(k,now,gym,{perSide:true})[0].hard,true);
entries=[make(15,'cycle',side),make(9,'cycle',side)];
assert.equal(api.progressionAdvice(k,10,3,now,gym,{reps:'8–10'}).state,'new');
assert.equal(api.progressionAdvice(k,10,3,now,gym,{reps:'8–10 par côté'}).state,'increase');
console.log('Coach bilan de cycle : 10 vérifications de périmètre, dose, récupération et intégrité.');
