'use strict';
const assert=require('node:assert/strict');
const {evidence,rowMetadata}=require('./journal-evidence.cjs');
const {assessVariant,SOURCE}=require('./variant-policy.cjs');
const now=Date.parse('2026-12-15T10:00:00Z');
function fixture(end=now-3600000,day='2026-12-15'){
 const venue='Salle QA',exercise='press',owner='synthetic';
 const rows=[1,2].map(n=>({k:exercise,reps:12,kg:35,setNumber:n,status:'complete',feel:'normal',gym:venue}));
 const row={k:exercise,status:'complete',rows};
 const workout={programId:'cycle',end,gym:venue,logs:rows,originalPrescription:{press:{sets:2,reps:'8–12'}}};
 const context={owner,currentOwner:owner,active:false,ageKnownAdult:true,safetyClear:true,venue,programId:'cycle',goalRevision:'muscle-1',goalRevisionVerified:true};
 const native={sessionCheck:'complete',healthCheck:'clear',localDay:day,timed:false,perSide:false,unit:'reps'};
 const form={workoutEnd:end,exercise,owner,setup:'station-a-seat-3',technique:'controlled-self-report',tempo:'controlled-self-report',rir:3};
 return {input:{workout,row,context,native,now},form};
}
const checks=[
 ['normal feel not enough', (_,f)=>delete f.technique],['easy not enough',(x,f)=>{x.row.rows.forEach(z=>z.feel='easy');delete f.technique;}],
 ['manual tempo missing',(_,f)=>delete f.tempo],['unknown remaining reps',(_,f)=>delete f.rir],
 ['too hard',(_,f)=>f.rir=0],['no setup',(_,f)=>delete f.setup],['HTML setup denied',(_,f)=>f.setup='<script>'],
 ['other profile',(x)=>x.context.currentOwner='another'],['stale dialog',(_,f)=>f.workoutEnd--],
 ['active session',(x)=>x.context.active=true],['unknown age',(x)=>delete x.context.ageKnownAdult],
 ['safety unknown',(x)=>delete x.context.safetyClear],['pain',(x)=>x.native.healthCheck='unsure'],
 ['recorded pain',(x)=>x.row.rows[1].feel='pain'],['only one good series',(x)=>x.row.rows[1].reps=9],
 ['stale report',(x)=>x.now+=10*86400000],['duplicate series',(x)=>x.row.rows[1].setNumber=1],
 ['incomplete series',(x)=>x.row.rows[1].status='partial'],['hidden load change',(x)=>x.row.rows[1].kg=30],
 ['assisted counterweight',(x)=>x.row.rows[1].loadKind='assistance'],['not from same gym',(x)=>x.row.rows[1].gym='Other'],
 ['substitution',(x)=>x.workout.skipEvents=[{k:'press',reason:'replacement'}]],['resumed',(x)=>x.workout.resumeEvents=[{}]],
 ['no original dose',(x)=>delete x.workout.originalPrescription],['mode uses timers',(x)=>x.native.timed=true],
 ['unilateral dose',(x)=>x.native.perSide=true],['shared workout',(x)=>x.workout.isSharedWorkout=true],
 ['point session',(x)=>x.workout.once={focus:'muscle'}],['partial closure',(x)=>x.native.sessionCheck='partial'],
 ['unverified goal epoch',(x)=>x.context.goalRevisionVerified=false],['missing goal epoch',(x)=>delete x.context.goalRevision],
 ['stale gym',(x)=>x.context.venue='Other'],['load nil',(x)=>delete x.row.rows[1].kg]
];
for(const [name,bad] of checks){const x=fixture();bad(x.input,x.form);assert.equal(evidence(x.input,x.form).ok,false,name);}
const history=[];
for(const [hours,day] of [[25,'2026-12-14'],[1,'2026-12-15']]){
 const x=fixture(now-hours*3600000,day),copy=JSON.stringify(x);assert.equal(rowMetadata(x.input).ok,true);
 const result=evidence(x.input,x.form);assert(result.ok&&result.persisted===false&&result.activateVariant===false);
 assert.equal(JSON.stringify(x),copy);history.push(result.draft);
}
const current={...history.at(-1),environment:'gym',active:false,optIn:true,ageKnownAdult:true,safetyClear:true,recoveryClear:true,remainingMinutes:2,dose:history.at(-1)};
const base={active:true,reviewed:true,pattern:'pushH',subtype:'machine',unit:'reps'};
const input={context:current,history,now,items:{press:{...base,rank:1},fictitious:{...base,rank:2,active:false,allowed:true,available:true,mediaVerified:true,environments:['gym']}},
 edges:[{from:'press',to:'fictitious',reviewed:true,kind:'one-step-hard',source:SOURCE.acsm,explain:'Synthetic stress test only',deltaMinutes:0}]};
assert.equal(assessVariant(input).kind,'stay','still not active');
input.items.fictitious.active=true;
const offered=assessVariant(input);
assert.equal(offered.kind,'offer-only');assert.equal(offered.autoApply,false);assert.equal(offered.requiresConsent,true);
console.log(JSON.stringify({exclusions:checks.length,completeDrafts:history.length,integratedPolicyRefusalThenOffer:true,neverApplied:true,persistence:false}));
