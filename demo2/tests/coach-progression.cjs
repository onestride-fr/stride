'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const a=html.indexOf('function strideProgressionDecision('),b=html.indexOf('function strideProgressionCue(',a);
assert(a>0&&b>a);assert.doesNotMatch(html,/strideAnchorMarker\(/,'no stale call in the overview');
let ledger=[],fatigue=false,safe=true;
const now=Date.UTC(2026,11,13),day=86400000;
const health=require('./coach-history-source.cjs')(html);
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const core=vm.runInNewContext(health+html.slice(a,b)+'\nstrideProgressionDecision',{
  strideCoachHealth:inspect,
  gymName:()=>'Gym',isTimed:()=>false,safeAvailable:()=>safe,recentPainPatterns:()=>new Set(),
  movementPatterns:{press:'pushH'},hardFatigue:()=>fatigue,readinessState:()=>({factor:1}),
  localDay:at=>new Date(at).toISOString().slice(0,10),recordedSessions:()=>ledger
});
const dose={sets:3,reps:'8–12'};
const session=(n,reps,options={})=>({gym:options.gym||'Gym',end:now-n*day,partial:!!options.partial,shortened:!!options.short,once:options.once,feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2,3].map(setNumber=>({k:'press',reps,kg:options.kg??30,feel:options.feel||'easy',setNumber,status:options.status||'complete'}))});
const cases=[
 [session(9,10),session(3,11),'reps',12],
 [session(9,12),session(3,12),'load'],
 [session(9,12),session(3,12,{partial:true}),'reference'],
 [session(9,12),session(3,12,{status:'partial'}),'reference'],
 [session(9,12),session(3,12,{gym:'Autre'}),'reference'],
 [session(9,12),session(3,12,{kg:35}),'reference'],
 [session(9,12),session(3,12,{feel:'hard'}),'recover'],
 [session(9,11),session(3,10),'maintain'],
 [session(30,12),session(3,12),'reference'],
 [session(9,12),session(3,12,{once:{}}),'reference']
];
for(const [x,y,state,target] of cases){
 ledger=[x,y];const snapshot=JSON.stringify(ledger),got=core('press',dose,now);
 assert.equal(got.state,state);assert.equal(got.target,target);assert.equal(JSON.stringify(ledger),snapshot);
}
fatigue=true;assert.equal(core('press',dose,now).state,'recover');
safe=false;assert.equal(core('press',dose,now).state,'unavailable');
assert.equal(core('press',{sets:3,reps:'? 999'},now).state,'unavailable');
console.log('Coach progression : 13 cas et régression de navigation vérifiés.');
if(fs.existsSync(path.join(__dirname,'coach-volume.cjs')))require('./coach-volume.cjs');
if(fs.existsSync(path.join(__dirname,'coach-time.cjs')))require('./coach-time.cjs');

require('./coach-aerobic.cjs');

require('./coach-strength-phase.cjs');
require('./coach-progression-attempt.cjs');
require('./coach-sport-core.cjs');
require('./coach-hiking.cjs');
require('./coach-home-hiking.cjs');

require('./coach-side-basis.cjs');

require('./coach-extra-series.cjs');

require('./coach-replacement-side.cjs');

require('./coach-side-interface.cjs');

require('./coach-cycle-evidence.cjs');

require('./coach-program-expectations.cjs');

require('./coach-sport-evidence.cjs');
require('./coach-home-cardio-history.cjs');
require('./coach-home-no-machine.cjs');
require('./coach-home-endurance-rhythm.cjs');

require('./coach-series-target.cjs');

require('./coach-home-force.cjs');

require('./coach-home-forecast.cjs');

require('./coach-ppl-coverage.cjs');

require('./coach-session-muscle-story.cjs');

require('./coach-lower-emphases.cjs');
require('./coach-balanced-five.cjs');

require('./coach-ppl-gaps.cjs');

require('./coach-text-duration.cjs');

require('./coach-home-suspension.cjs');

require('./coach-week-positions.cjs');

require('./coach-approved-art.cjs');

require('./coach-home-lunge.cjs');

require('./coach-ppl-barbell.cjs');

require('./coach-station-memory.cjs');
require('./coach-assistance.cjs');

require('./coach-home-fat-rhythm.cjs');

require('./coach-preserve-muscle.cjs');

require('./coach-video-availability.cjs');

require('./coach-stable-rep.cjs');

require('./coach-mixed-video.cjs');
require('./coach-dose-basis.cjs');
require('./coach-volume-era.cjs');
require('./coach-postoperative.cjs');
require('./coach-session-schedule.cjs');

require('./coach-confirmed-cardio.cjs');

require('./coach-sport-evidence.cjs');

require('./coach-kick-side.cjs');

require('./coach-balance-report.cjs');

require('./coach-external-progression.cjs');

require('./coach-concurrent-region.cjs');

require('./coach-upper-strategy.cjs');

require('./coach-home-muscle-roles.cjs');

require('./coach-personal-index.cjs');

require('./coach-home-mixed-role.cjs');

require('./coach-gym-target-week.cjs');

require('./coach-fresh-strategy.cjs');

require('./coach-full-paired.cjs');

require('./coach-dose-preference.cjs');

require('./coach-gym-return.cjs');

require('./experiments/salle-progression-cycles/decisions.cjs');
require('./experiments/salle-progression-cycles/live-targets.cjs');
require('./experiments/salle-progression-cycles/session-strategy.cjs');
