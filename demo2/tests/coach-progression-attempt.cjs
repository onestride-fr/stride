'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=(a,b)=>{const lo=html.indexOf('function '+a+'('),hi=html.indexOf('function '+b+'(',lo);assert(lo>0&&hi>lo);return html.slice(lo,hi);};
const d={history:[]},gym='Salle test',day=86400000,t=Date.UTC(2026,11,13,16);
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const health=require('./coach-history-source.cjs')(html);
const core=vm.runInNewContext(health+read('recordedSessions','weeklyCounts')+read('strideProgressionDecision','strideHomeProgressionCue')+read('strideVolumeEvidence','plannedSets')+';({recordedSessions,strideProgressionDecision,strideVolumeEvidence})',{
 d,strideCoachHealth:inspect,gymName:()=>gym,isTimed:()=>false,safeAvailable:()=>true,recentPainPatterns:()=>new Set(),
 movementPatterns:{press:'pushH'},hardFatigue:()=>false,readinessState:()=>({factor:1}),localDay:at=>new Date(at).toISOString().slice(0,10)
});
const easy=(n,more={})=>({gym,end:t-n*day,feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2,3].map(setNumber=>({k:'press',reps:12,kg:30,feel:'easy',setNumber,status:'complete'})),...more});
const skipped=(n,more={})=>easy(n,{logs:[],skipEvents:[{k:'press',reason:'abandon'}],...more});
const hard=n=>easy(n,{feedback:{difficulty:'hard',fatigue:'normal'}});
const cases=[
 [[easy(12),easy(6)],'load'],
 [[easy(12),easy(6),skipped(3)],'reference'],
 [[easy(12),easy(6),skipped(3,{skipEvents:[],skips:['press']})],'reference'],
 [[easy(12),skipped(6+.05),easy(6)],'reference'],
 [[easy(12),hard(6+.05),easy(6)],'recover'],
 [[easy(12),easy(6),hard(6-.05)],'recover'],
 [[easy(12),easy(6),skipped(3,{skipEvents:[{k:'row'}]})],'load'],
 [[easy(12),easy(6),skipped(3,{isSharedWorkout:true})],'load'],
 [[easy(12),easy(6),skipped(3,{once:{}})],'load'],
 [[skipped(20),easy(12),easy(6)],'load'],
 [[easy(12),easy(6),skipped(0,{end:t+500})],'load'],
 [[easy(12),easy(6),hard(6+.05),easy(4),easy(2)],'load'],
 [[easy(12),easy(6),skipped(3,{skipEvents:{invalid:true},skips:null})],'load']
];
let issues=0,volumeIssues=0;
for(const [ledger,expected] of cases){
 d.history=ledger; const before=JSON.stringify(ledger),x=core.strideProgressionDecision('press',{sets:3,reps:'8–12'},t);
 if(x.state!==expected){issues++;if(!process.env.MEASURE_BASELINE)assert.equal(x.state,expected,JSON.stringify(ledger));}
 const volume=core.strideVolumeEvidence('press',t),wanted=expected==='load'?3:0;
 if(volume!==wanted){volumeIssues++;if(!process.env.MEASURE_BASELINE)assert.equal(volume,wanted,JSON.stringify(ledger));}
 assert.equal(JSON.stringify(d.history),before);
 assert(!core.recordedSessions().some(h=>h.logs.length===0));
}
console.log('Coach progression : '+cases.length+' historiques avec interruptions ; '+issues+' écarts charge/répétitions, '+volumeIssues+' écarts volume.');
