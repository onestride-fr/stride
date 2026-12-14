'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),compare=process.argv[3]==='compare';
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const rule=require(path.resolve(root,'stride-coach-aerobic.js'));
const a=html.indexOf('function strideAerobicDecision('),b=html.indexOf('function coachCardio(',a);
assert(a>0&&b>a);
let ledger=[],fatigue=false,ready=1;
const d={level:'regular'},today=Date.UTC(2026,11,13,12),day=86400000,p={id:'cycle'};
const health=require('./coach-history-source.cjs')(html),{inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const evaluate=vm.runInNewContext(health+html.slice(a,b)+'\ncardioProgress',{
 d,window:{OneStrideCoachAerobic:rule},gymName:()=>'Studio',localDay:x=>new Date(x).toISOString().slice(0,10),recordedSessions:()=>ledger,
 strideCoachHealth:inspect,hardFatigue:()=>fatigue,readinessState:()=>({factor:ready})
});
const rec=(days=2,v={})=>({programId:v.program||'cycle',end:today-days*day,gym:v.venue||'Studio',sessionKind:v.kind||'endurance',
 partial:!!v.partial,shortened:!!v.shortened,supplemental:!!v.supplemental,once:v.once||null,
 feedback:{fatigue:v.fatigue||'normal',difficulty:v.difficulty||'normal',interpretation:{pain:!!v.pain},stopReason:v.stop||null},
 logs:Array.from({length:v.duplicate?2:1},()=>({k:v.k||'bike',status:v.status||'complete',gym:v.rowVenue||v.venue||'Studio',feel:v.feel||'normal',plannedSeconds:v.noPlan?undefined:(v.goal||20)*60,durationSeconds:(v.actual||v.goal||20)*60+(v.offset||0),selfReported:!!v.selfReported}))});
const cases=[
 ['first',[],20],
 ['baseline-beginner',[],15,{level:'beginner'}],
 ['single overtime 20→42',[rec(2,{actual:42})],20],
 ['two comparable',[rec(5),rec(2)],22],
 ['last done prior contextual lower',[rec(5,{goal:12}),rec(2)],20],
 ['ready status caution',[rec(5),rec(2)],20,{ready:.75}],
 ['recent high fatigue',[rec(5),rec(2)],20,{fatigue:true}],
 ['hold at consolidation',[rec(5),rec(2)],20,{phase:'consolidate'}],
 ['two on same day',[rec(2.1),rec(2)],20],
 ['last same day hard stays hard',[rec(2.1,{difficulty:'hard'}),rec(2)],17],
 ['reduce after poor tolerance',[rec(5),rec(2,{difficulty:'extreme'})],17],
 ['interruption 25 days',[rec(25,{goal:35})],20],
 ['interruption between comparables',[rec(29),rec(2)],20],
 ['other venue',[rec(5,{goal:35,venue:'Other'}),rec(2)],20],
 ['log venue overrides session',[rec(5,{goal:35,rowVenue:'Other'}),rec(2)],20],
 ['other modality',[rec(5,{k:'ergellip'}),rec(2)],20],
 ['other program',[rec(5,{goal:35,program:'prev'}),rec(2)],20],
 ['future history',[rec(-1,{goal:35}),rec(2)],20],
 ['incomplete',[rec(5,{goal:35,partial:true}),rec(2)],20],
 ['shortened',[rec(5,{goal:35,shortened:true}),rec(2)],20],
 ['partial timer',[rec(5,{goal:35,status:'partial'}),rec(2)],20],
 ['actual too short',[rec(5,{goal:35,actual:21}),rec(2)],20],
 ['one-second rounding',[rec(5,{offset:-1}),rec(2)],22],
 ['no planned target',[rec(5,{actual:40,noPlan:true}),rec(2)],20],
 ['pain flagged',[rec(5,{goal:35,pain:true}),rec(2)],20],
 ['once',[rec(5,{goal:35,once:{id:'once'}}),rec(2)],20],
 ['supplemental',[rec(5,{goal:35,supplemental:true}),rec(2)],20],
 ['self reported',[rec(5,{goal:35,selfReported:true}),rec(2)],20],
 ['duplicated timed row',[rec(5,{goal:35,duplicate:true}),rec(2)],20],
 ['beginner cap',[rec(5,{goal:30}),rec(2,{goal:30})],30,{level:'beginner'}],
 ['maximum single increase',[rec(5,{goal:40}),rec(2,{goal:40})],43],
 ['all days different, current expected model',[rec(5,{goal:28}),rec(2,{goal:28,actual:47})],30],
];
const results=[];
for(const [name,rows,expected,cfg={}] of cases){
 ledger=rows.slice().sort((x,y)=>x.end-y.end);d.level=cfg.level||'regular';ready=cfg.ready??1;fatigue=!!cfg.fatigue;
 const before=JSON.stringify(ledger),actual=evaluate(p,'bike',today,{phase:cfg.phase||'build'});
 results.push({name,expected,actual,pass:actual===expected});
 assert.equal(JSON.stringify(ledger),before);
 if(!compare)assert.equal(actual,expected,name);
}
console.log(JSON.stringify({total:results.length,failures:results.filter(x=>!x.pass).length,results}));

assert.deepEqual(rule.collect({programId:p.id,key:'bike',venue:'Studio',now:today,sessions:[null,{logs:{x:true}},{...rec(2),logs:[null]},{...rec(2),skipEvents:[null]}],dayKey:x=>String(x),requiresReview:()=>false}).length,1);
