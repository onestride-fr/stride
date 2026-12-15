'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(path.resolve(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8');
const read=name=>h.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
const p={id:'cycle',completed:0,frequency:5,focus:'muscle',sessions:[]};
const d={program:p,coachScreen:'none',history:[]};
let proposedIntro=false;
const env={d,strideIntroCandidate:()=>proposedIntro,strideGymIntro:{key:'gym-lifting-intro'},strideRecommendFullPaired:()=>false,strideRecommendBalancedFive:x=>x.frequency===5,coachScreenAllows:x=>x==='none'};
const room=new Set(['press','row','leg','curl','calf']);
Object.assign(env,{STRIDE_BEGINNER_WEEK_COMPLEMENT:'beginner-week-complement',STRIDE_CHEST_GYM_FALLBACK:'chest-gym-confirmed-incline',strideAtHome:()=>false,strideProgramLayout:p=>p.coachSplit,
 strideAge:()=>34,gymName:()=> 'Gym',gyms:{Gym:{}},hardFatigue:()=>false,strideRecentHealthSignal:()=>false,readinessState:()=>({factor:1}),
 externalExposure:()=>({muscles:new Set()}),exercisePresent:k=>room.has(k),safeAvailable:k=>room.has(k)});
const [untouched,choice,preview]=vm.runInNewContext(['strideUntouchedProgram','strideBeginnerWeekComplementScope','strideConfirmedChestGymContext','strideRuntimeGymStrategy','strideAutoGymProgramPreview'].map(read).join('\n')+'\n;[strideUntouchedProgram,strideRuntimeGymStrategy,strideAutoGymProgramPreview]',env);
assert(untouched(p));assert.equal(choice(p),'balanced-five');assert.equal(choice({...p}),'');
const original=JSON.stringify(d);
assert.equal(preview(p,3).completed,3);
assert.equal(preview(p,3).strideWeekStrategy,'balanced-five');
assert.equal(JSON.stringify(d),original);
for(const v of [{completed:1},{closed:true},{trial:true},{onceKind:'lowerA'},{sessions:[{start:1}]},{partialSessions:[{start:1}]}]){
 const old={...p};Object.assign(p,v);assert(!untouched(p));assert.equal(choice(p),'');Object.keys(v).forEach(k=>delete p[k]);Object.assign(p,old);
}
d.active={id:1};assert.equal(choice(p),'');delete d.active;
d.painExcluded=['press'];assert.equal(choice(p),'');delete d.painExcluded;
d.history=[{programId:p.id,start:1,partial:true,logs:[]}];assert.equal(choice(p),'');
d.history[0].isSharedWorkout=true;assert.equal(choice(p),'balanced-five');
p.stridePendingLayout={at:5,value:'anchors'};assert.equal(choice(p),'');delete p.stridePendingLayout;
proposedIntro=true;
assert.equal(choice(p),'gym-lifting-intro');
assert.equal(preview(p,3).strideWeekStrategy,'gym-lifting-intro');
assert.equal(JSON.stringify(d),JSON.stringify({program:p,coachScreen:'none',history:d.history}));
d.active={id:2};assert.equal(choice(p),'');delete d.active;
p.strideWeekStrategy='balanced-five';assert.equal(choice(p),'balanced-five');delete p.strideWeekStrategy;
assert.match(h,/if\(\['balanced-five','full-paired',strideGymIntro\?\.key,STRIDE_BEGINNER_WEEK_COMPLEMENT,STRIDE_CHEST_GYM_FALLBACK\]\.includes\(strategyAtLaunch\)\)base.strideWeekStrategy=strategyAtLaunch/);
proposedIntro=false;
Object.assign(d,{level:'beginner',strideResistanceExperience:'new',strideGymConfirmed:true});
assert.equal(choice(p),'beginner-week-complement');
const pSnapshot=JSON.stringify(p);assert.equal(preview(p,4).strideWeekStrategy,'beginner-week-complement');assert.equal(JSON.stringify(p),pSnapshot);
room.delete('calf');assert.equal(choice(p),'balanced-five');room.add('calf');
d.strideResistanceExperience='unknown';assert.equal(choice(p),'balanced-five');d.strideResistanceExperience='returning';
p.sports='padel';assert.equal(choice(p),'balanced-five');delete p.sports;
p.completed=1;assert.equal(choice(p),'');p.completed=0;
d.movementRestrictions=['no-ankle'];assert.equal(choice(p),'balanced-five');delete d.movementRestrictions;
console.log('Coach Salle : stratégie automatique avant premier départ, pas de réécriture après un premier essai.');
