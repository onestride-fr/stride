'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=(a,b)=>{const lo=s.indexOf(a),hi=s.indexOf(b,lo);assert(lo>0&&hi>lo);return s.slice(lo,hi);};
const d={history:[]},t=Date.UTC(2026,11,14,10),hour=3600000;
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const health=require('./coach-history-source.cjs')(s);
const begin=s.includes('function strideRecentHealthSignal(')?'function strideRecentHealthSignal(':'function hardFatigue(';
const app=vm.runInNewContext(health+read('function recordedSessions(','function weeklyCounts(')+
 read(begin,'/* STRIDE V0.43.1')+read('function strideCanChooseTraining(','function strideTrainingChoice(')+
 ';({hardFatigue,strideCanChooseTraining,recordedSessions})',{d,strideCoachHealth:inspect,strideJunior:()=>false,coachScreenAllows:()=>true,readinessState:()=>({level:'normal'})});
const r=(fields={})=>({end:t-hour,logs:[],...fields});
const note={note:'Pas de douleur au repos, mais à l’effort.',interpretation:{pain:false,healthKind:'denial'}};
const cases=[
 [r({feedback:note}),true,true],
 [r({skipEvents:[{reason:'abandon',note:'Mon genou me fait souffrir'}]}),true,true],
 [r({feedback:{stopReason:'pain'}}),true,true],
 [r({logs:[{k:'press',feel:'pain',reps:0}]}),true,true],
 [r({end:null,stoppedAt:t-hour,feedback:note}),true,true],
 [r({end:null,stoppedAt:t+100,start:t-hour,feedback:note}),false,false],
 [r({end:t-48*hour,feedback:note}),true,true],
 [r({end:t-48*hour-1,feedback:note}),false,false],
 [r({feedback:{note:'Je ne ressens pas de douleur',interpretation:{pain:false,healthKind:'denial'}}}),false,false],
 [r({feedback:{note:'Courbatures ordinaires'}}),false,false],
 [r({feedback:{fatigue:'high'}}),false,false],
 [r({feedback:{fatigue:'high'},logs:[{k:'press',reps:4}]}),true,false],
 [r({feedback:{interpretation:{pain:true,healthKind:'pain'}}}),true,true],
 [r({logs:null,feedback:{stopReason:'pain'}}),true,true],
 [r({end:-5,feedback:{stopReason:'pain'}}),false,false],
 [null,false,false]
];
let issues=0;
for(const [x,fatigue,blocked] of cases){
 d.history=x?[x]:[];const before=JSON.stringify(d),a=app.hardFatigue(t),b=!app.strideCanChooseTraining({focus:'strength'},t);
 if(a!==fatigue||b!==blocked){issues++;if(!process.env.MEASURE_BASELINE)assert.deepEqual([a,b],[fatigue,blocked],JSON.stringify(x));}
 assert.equal(before,JSON.stringify(d));
 if(!x?.logs?.length)assert.equal(app.recordedSessions().length,0);
}
console.log(cases.length+' dossiers récents, '+issues+' écarts ; zéro série inventée.');
