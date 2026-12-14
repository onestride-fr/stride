'use strict';
const assert=require('node:assert/strict');
const {chooseForceRoles:f}=require('./phase.cjs');
const now=Date.UTC(2026,11,14,9),day=86400000;
for(const weeks of [4,5,6,8,12])for(const slot of ['upperA','upperB']){
 const plan={pilot:true,level:'advanced',age:42,focus:'strength',frequency:4,slot,weeks,week:weeks-1,safeContext:true,stationConfirmed:true,sets:3,programId:'cycle',venue:'gym',station:'press',start:now-50*day,now,techniqueAvailable:true};
 const recent={programId:plan.programId,venue:'gym',station:'press',unit:'reps',timestamp:now-4*day,day:'test-day-2',finished:true,healthClear:true,series:3,effort:'normal',reachedTop:true,reps:'6–8',kg:40};
 const oldest={...recent,day:'test-day-1',timestamp:now-8*day};
 const planCases=[{pilot:false},{level:'regular'},{age:16},{focus:'muscle'},{frequency:3},{slot:'fullA'},{week:1},{week:weeks},{week:weeks+1},{safeContext:false},{stationConfirmed:false},{sets:4},{sessionAlreadyStarted:true},{programId:null}];
 const badHistory=[{programId:'other'},{venue:'other'},{station:'other'},{unit:'assistance'},{timestamp:now-29*day},{timestamp:now+1},{day:recent.day},{finished:false},{healthClear:false},{series:2},{effort:'hard'},{reachedTop:false},{reps:'8–12'},{kg:42}];
 const expected=f({plan,exposures:[oldest,recent]});
 assert.deepEqual(expected,{role:slot==='upperA'?'force':'technique',phase:'entry',sets:3,reps:slot==='upperA'?'5–7':'8–10',mayAutoChangeLoad:false});
 for(const change of planCases)assert.equal(f({plan:{...plan,...change},exposures:[oldest,recent]}),null);
 for(const change of badHistory)assert.equal(f({plan,exposures:[{...oldest,...change},recent]}),null);
 assert.equal(f({plan,exposures:[recent]}),null);
 if(slot==='upperB')assert.equal(f({plan:{...plan,techniqueAvailable:false},exposures:[oldest,recent]}),null);
}
console.log('Pilote deux rôles Force : dix parcours à 4/5/6/8/12 semaines ; 295 contrôles négatifs, hors application.');
const plan={pilot:true,level:'advanced',age:42,focus:'strength',frequency:4,slot:'upperA',weeks:8,week:6,safeContext:true,stationConfirmed:true,sets:3,programId:'cycle',venue:'gym',station:'press',start:now-50*day,now,techniqueAvailable:true};
const activation={week:5,timestamp:now-10*day,programId:'cycle',venue:'gym',station:'press'};
const a={programId:'cycle',venue:'gym',station:'press',unit:'reps',timestamp:now-6*day,day:'A',finished:true,healthClear:true,series:3,effort:'normal',role:'force',reps:'5–7',kg:40,reachedTarget:true};
const b={...a,timestamp:now-2*day,day:'B',role:'technique',reps:'8–10',kg:35};
assert.equal(f({plan,activation,exposures:[a,b]}).phase,'continue');
assert.equal(f({plan:{...plan,slot:'upperB'},activation,exposures:[a,b]}).reps,'8–10');
for(const change of [{role:'force'},{day:'A'},{reachedTarget:false},{finished:false},{programId:'other'},{venue:'other'},{healthClear:false},{effort:'hard'},{series:2},{timestamp:now-11*day}]){
 assert.equal(f({plan,activation,exposures:[a,{...b,...change}]}),null);
}
console.log('Pilote : deux transitions documentées après activation, dix refus si le dernier repère ne confirme plus la phase.');
const prior={...a,timestamp:now-13*day,day:'baseline',role:null, reps:'6–8',reachedTop:true};
assert.equal(f({plan:{...plan,slot:'upperB'},activation,exposures:[prior,a]}).phase,'bridge');
assert.equal(f({plan:{...plan,slot:'upperA'},activation,exposures:[prior,a]}),null);
assert.equal(f({plan:{...plan,slot:'upperB'},activation:{...activation,firstTechniqueDone:true},exposures:[prior,a]}),null);
console.log('Pilote : première séance technique traitée sans exiger une séance technique antérieure.');
