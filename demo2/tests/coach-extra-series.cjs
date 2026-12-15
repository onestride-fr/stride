'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const fn=n=>{const code=html.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))?.[0];assert(code,n);return code};
const t=Date.UTC(2026,11,15,12),k='stepup',d={history:[]},a={plan:[k,'row'],start:t,i:0,s:0,mins:20,logs:[],prescription:{[k]:{sets:3,reps:'8–10 par côté',rest:90,minutes:10},row:{sets:3,reps:'8–12',rest:90,minutes:8}},originalPrescription:{[k]:{sets:3,reps:'8–10 par côté'}}};
const app={d,t,k,a,document:{getElementById:()=>null},strideCoachHealth:require(path.resolve(root,'stride-coach-safety.js')).inspect,
 readinessState:()=>({factor:1}),eventContext:()=>({factor:1}),externalExposure:()=>({hard:false,muscles:[]}),coachScreenAllows:()=>true,safeAvailable:()=>true,
 hardFatigue:()=>false,plannedSets:()=>3,recentMuscles:()=>new Set(),muscleCredits:()=>({legs:1}),weeklyCounts:()=>({}),goalCap:()=>20,isTimed:()=>false,gymName:()=>'Salle fictive',exerciseDose:q=>a.prescription[q]};
vm.createContext(app);
vm.runInContext(require('./coach-history-source.cjs')(html)+'\n'+['strideRecentHealthSignal','strideSetAdjustmentAdvice','strideSeriesMinutes','strideRecordSetAdjustment'].map(fn).join('\n')+'\nfunction doseCost(n,rest){return Math.ceil(1.5+n*.75+n*rest/60)}',app);
const cases=[
 [[],false],
 [[{end:t-1000,feedback:{stopReason:'pain'},logs:[]}],true],
 [[{stoppedAt:t-1000,feedback:{note:'Pas de douleur au repos, mais à l’effort.',interpretation:{pain:false,healthKind:'denial'}},logs:[]}],true],
 [[{end:t-3*86400000,feedback:{stopReason:'pain'},logs:[]}],false],
 [[{end:t+1000,feedback:{stopReason:'pain'},logs:[]}],false],
 [[{end:t-1000,feedback:{note:'Je n’ai pas de douleur'},logs:[]}],false]
];
for(const [history,blocked] of cases){
 d.history=history;const baseline=JSON.stringify(d.history),active=JSON.stringify(a);
 const got=vm.runInContext('strideSetAdjustmentAdvice(a,k,{},4,t)',app);assert.equal(got.blocked,blocked);
 if(!blocked)assert(got.warnings.some(w=>w.includes('durée')));
 assert.equal(JSON.stringify(d.history),baseline);assert.equal(JSON.stringify(a),active);
}
vm.runInContext('strideRecordSetAdjustment(a,k,a.prescription[k],4,t,[])',app);
assert.equal(a.prescription[k].minutes,13);assert.equal(a.originalPrescription[k].sets,3);
assert.equal(a.logs.length,0);
console.log('Coach série supplémentaire : 6 dossiers santé sans modification, durée des deux côtés et prescription d’origine préservée.');
