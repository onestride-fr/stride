const vm=require('node:vm');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=__dirname, scratch=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'stride-fixture-')), source=scratch+'/tiny-baseline.js';
fs.writeFileSync(source,'function coachPrescription(mins,p,now=Date.now(),opts={}){return stock;}');
execFileSync(process.execPath,[root+'/stage-intrawweek-pairs.cjs', source]);
const policy=fs.readFileSync(source,'utf8');
const when=1700000000000;
const cases={
 pass:{},
 no_station:{equipment:false},
 active:{active:true},
 missing_prior_set:{reps:0},
 duplicate_logged_set:{repeatSetNumber:true},
 wrong_logged_status:{skipSet:true},
 invalid_logged_set:{outOfRange:true},
 different_gym:{gym:'Autre'},
 prior_day_too_old:{end:when-7*864e5},
 no_prior_hip:{removeHip:true},
 no_current_ham:{currentWithoutHam:true},
 partial:{close:'partial'},
 increase_due:{advice:'increase'},
 cross_format:{format:false},
 restricted:{restrictions:['restriction fictive']},
 already_advanced:{advanced:true},
 lower_first:{kind:'lowerA'},
 same_day_double:{duplicate:true},
 no_media:{media:[]}
};
for(const [id,x] of Object.entries(cases)){
 const gym='Salle artificielle';
 const set=(k,i)=>({k,gym,reps:k==='calf'&&i===3?(x.reps??10):10,feel:'normal',setNumber:k==='calf'&&i===3?(x.repeatSetNumber?2:x.outOfRange?4:i):i,status:k==='calf'&&i===3&&x.skipSet?'skipped':'complete'});
 const baseline={valid:true,kind:x.kind??'lowerB',plan:['hip',...(x.currentWithoutHam?[]:['ham']),'calf',...(x.duplicate?['calf']:[]),'abduct'],details:{hip:{sets:3},ham:{sets:3},calf:{k:'calf',sets:3,reps:'10–15',rest:75,minutes:8,...(x.advanced?{techniqueIntro:true}:{})},abduct:{sets:2}},warnings:[]};
 const p={id:'p',completed:8,frequency:3,focus:'glutes',secondary:['upper']};
 const rec={programId:p.id,sessionNumber:7,gym:x.gym??gym,end:x.end??(when-4*864e5),closureKind:x.close??'finished',originalPlan:['calf','ham',...(x.removeHip?[]:['hip'])],logs:[set('calf',1),set('calf',2),set('calf',3),set('ham',1),...(x.removeHip?[]:[set('hip',1)])]};
 const o={stock:baseline,location:{hostname:'127.0.0.1'},d:{program:p,level:'regular',theme:'green',strideGymConfirmed:true,active:x.active??false,coachRestrictions:x.restrictions??[]},window:{qaNeutralEnabled:true,STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290:{'emerald-h':{entries:{seatedcalf:x.media??[1,2]}}}},
 strideAtHome:()=>false,strideJunior:()=>false,strideAge:()=>42,coachScreenAllows:()=>true,strideRecentHealthSignal:()=>false,readinessState:()=>({factor:1}),hardFatigue:()=>false,externalExposure:()=>({muscles:new Set()}),eventContext:()=>({stage:'none'}),recordedSessions:()=>[rec],gymName:()=>gym,strideHistoryHealthSignal:()=>false,strideSeriesLogged:z=>z.reps>0,strideTheme:()=> 'green',stridePowerCharacter:()=> 'male',exercisePresent:k=>k!=='seatedcalf'||x.equipment!==false,safeAvailable:()=>true,strideEquivalentFormat:()=>x.format!==false,muscleCredits:()=>({calves:1}),strideKnownUnilateral:()=>false,strideSeriesMinutes:()=>8,progressionAdvice:()=>({state:x.advice??'hold'})};
 vm.createContext(o);vm.runInContext(policy,o);
 const out=o.coachPrescription(45,p,when,{});
 if(id==='pass'){
  assert.notStrictEqual(out,baseline);
  assert.deepEqual([...out.plan],['hip','ham','seatedcalf','abduct']);
  for(const k of ['hip','ham','abduct'])assert.strictEqual(out.details[k],baseline.details[k]);
  assert.equal(out.details.seatedcalf.sets,3); assert.ok(!('kg' in out.details.seatedcalf));
  assert.equal(o.window.qaPairDecision.accepted,'same-week-knee-position');
 } else assert.strictEqual(out,baseline,id);
}
fs.rmSync(scratch,{recursive:true,force:true});
console.log('PASS '+Object.keys(cases).length+' focused policy cases (only one eligible; bridge functions stubbed, not a native run).');
