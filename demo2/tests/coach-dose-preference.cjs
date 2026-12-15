'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(path.resolve(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8');
const read=name=>h.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
const p={id:'cycle',completed:0,focus:'balanced',secondary:[]},d={level:'beginner',strideSeriesPreference:'three',coachScreen:'none'};
let recent=[],fresh=true;
const env={d,strideAge:()=>42,strideAtHome:()=>false,coachScreenAllows:x=>x==='none',strideRecentHealthSignal:()=>false,hardFatigue:()=>false,
 readinessState:()=>({factor:1}),eventContext:()=>({stage:'none'}),externalExposure:()=>({hard:false}),
 exercisePresent:()=>true,safeAvailable:()=>true,E:{press:[0,0,'8–12']},strideRecentAttemptDays:()=>recent,
 strideUntouchedProgram:()=>fresh,gymName:()=> 'gym',strideVolumeEvidence:()=>2};
const choice=vm.runInNewContext(read('strideGymSeriesPreference')+'\n;strideGymSeriesPreference',env);
assert.equal(choice(p,'press',0),'try-three');assert.equal(choice(p,'barbench',0),'');
for(const v of [{home:true},{strength:true},{chooseTraining:true},{protectRecent:true},{factor:.75}])assert.equal(choice(p,'press',0,v),'');
fresh=false;assert.equal(choice(p,'press',0),'');
recent=[{h:{programId:p.id,gym:'gym',feedback:{fatigue:'normal'}}}];
assert.equal(choice(p,'press',0),'try-three');recent[0].interrupted=true;assert.equal(choice(p,'press',0),'');
d.strideSeriesPreference='two';d.level='advanced';assert.equal(choice(p,'press',0),'cap-two');
d.active={i:0};assert.equal(choice(p,'press',0),'');delete d.active;
delete d.strideSeriesPreference;assert.equal(choice(p,'press',0),'');
assert.match(h,/preferenceAnchor\?\.n===2&&fits\(preferenceAnchor,1\)/);
console.log('Coach séries facultatives : défaut inchangé, tiers de séance borné, sécurité et reprise.');
