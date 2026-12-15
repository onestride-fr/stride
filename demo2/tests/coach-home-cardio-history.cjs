'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const {collect,decide}=require(path.resolve(root,'stride-coach-aerobic.js'));
const day=86400000,t=Date.UTC(2026,11,14,12),venue='Maison fixture';
const sample=(age,o={})=>{const time=o.m??20;
 return {end:t-age*day,gym:venue,programId:'programme-fixture',sessionKind:'guided',sessionName:'Endurance Maison',
  originalPrescription:{bike:{minutes:time,cardioIntent:'endurance',...(o.dose||{})}},
  feedback:{difficulty:o.hard?'hard':'normal',fatigue:'medium'},
  logs:[{k:'bike',gym:venue,plannedSeconds:time*60,durationSeconds:time*60,status:'complete',feel:'normal',...(o.log||{})}],...o.record};};
const policy=(sessions,basis='home-device',phase='build')=>{const frozen=JSON.stringify(sessions),history=collect({programId:'programme-fixture',key:'bike',now:t,venue,sessions,dayKey:x=>new Date(x).toISOString().slice(0,10),requiresReview:f=>!!f.review,basis});
 const result=decide({history,now:t,level:'regular',phase,canIncrease:()=>true});
 assert.equal(JSON.stringify(sessions),frozen);return [history.length,result.minutes,result.state];};
const [a,b]=[sample(6),sample(4)],two=[a,b];
const cases=[
 ['fresh baseline',[],[0,20,'reference']],
 ['two older comparable home blocks',two,[2,22,'increase']],
 ['same two at the gym mode',two,[0,20,'reference'],'gym'],
 ['warm-up not a comparable cardio block',[a,sample(4,{dose:{cardioIntent:undefined}})],[1,20,'hold']],
 ['hike label not general endurance',[a,sample(4,{record:{sessionName:'Marche Maison · préparation randonnée'}})],[1,20,'hold']],
 ['current type only with compatible tagged session',[a,sample(4,{dose:{cardioBasis:'home-device'},record:{sessionName:'Libellé modifié'}})],[2,22,'increase']],
 ['different type explicit',[a,sample(4,{dose:{cardioBasis:'trail'}})],[1,20,'hold']],
 ['history from different programme',[a,sample(4,{record:{programId:'ancien'}})],[1,20,'hold']],
 ['different actual home venue',[a,sample(4,{log:{gym:'Salle'}})],[1,20,'hold']],
 ['claimed completion with different requested seconds',[a,sample(4,{log:{plannedSeconds:900,durationSeconds:1200}})],[1,20,'hold']],
 ['short timer not validated',[a,sample(4,{log:{durationSeconds:600,status:'partial'}})],[1,20,'hold']],
 ['standalone / shared dropped',[a,sample(4,{record:{once:{}}}),sample(3,{record:{isSharedWorkout:true}})],[1,20,'hold']],
 ['video package not comparable',[a,sample(4,{record:{videoMeta:{bike:{kind:'cardio'}}}})],[1,20,'hold']],
 ['same date logs only one vote',[sample(4.01),b],[1,20,'hold']],
 ['two + shortened slot does not lower previous reference',[...two,sample(2,{m:14,dose:{cardioClipped:true}})],[2,22,'increase']],
 ['a difficult shorter slot is valid caution',[...two,sample(3,{m:14,dose:{cardioClipped:true},hard:true})],[3,12,'recover']],
 ['ordinary difficult device block',[a,sample(3,{hard:true})],[2,17,'recover']],
 ['leave a gain on review week',two,[2,20,'hold'],'home-device','review'],
 ['data after today ignored',[a,sample(-1)],[1,20,'hold']]
];
let errors=0;
for(const [name,ledger,want,basis,phase] of cases){
 const got=policy(ledger,basis,phase);
 if(JSON.stringify(got)!==JSON.stringify(want)){errors++;if(!process.env.MEASURE_BASELINE)assert.deepEqual(got,want,name);}
}
console.log('Coach cardio Maison : '+cases.length+' dossiers guidés, '+errors+' écart(s) de comparabilité ou d’adaptation.');
