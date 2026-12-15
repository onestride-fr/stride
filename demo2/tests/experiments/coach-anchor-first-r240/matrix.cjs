'use strict';
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir=path.resolve(process.argv[2]||'demo2'), html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),hash=crypto.createHash('sha256').update(html).digest('hex');
const script=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const cat=script.slice(0,script.indexOf('function cardioChoice(')), engine=script.slice(script.indexOf('const trainingMethods='),script.indexOf('function exerciseDose(')), ctx={console,location:{hostname:'127.0.0.1'}};
ctx.window=ctx;ctx.globalThis=ctx;
for(const f of fs.readdirSync(dir).filter(x=>/^stride-coach-.*\.js$/.test(x)))vm.runInNewContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx,{filename:f});
const harness=vm.runInNewContext(cat+`
let d={},gyms={};function gymName(){return d.active?.gym||d.gym;}
function available(k){return (equipmentDeps[k]||[]).every(equipmentAvailable)&&!(gyms[gymName()]?.absent||[]).includes(k)&&!(d.excluded||[]).includes(k)}
`+engine+`
;({E,weekKinds,cyclePhase,coachPrescription,isTimed,muscleFor,muscleCredits,goalCap,safeAvailable,exercisePresent,weeklyCounts,strideGymTargetWeeklyCounts,
 set(x,gear){d=x;gyms={[x.gym]:gear};}, weeklyStrategy:strideRuntimeGymStrategy, movement:k=>movementPatterns[k]})
`,ctx);
const H=harness, week=86400000, out=[];
const shift=(date,n)=>{const d=new Date(date);d.setDate(d.getDate()+n);return +d};
const predict=(d,p,t,mins,g)=>{
 H.set(d,g);
 const before=JSON.stringify(d);
 const spec=H.coachPrescription(mins,p,t);
 assert.equal(JSON.stringify(d),before);
 const rows=spec.plan.map(k=>({k,m:H.muscleFor(k),pat:H.movement(k),timed:H.isTimed(k),sets:spec.details[k].sets,dose:spec.details[k]}));
 assert(rows.every(r=>H.safeAvailable(r.k)));
 assert(rows.reduce((a,b)=>a+b.dose.minutes,0)<=mins+1e-9);
 const availableChest=['press','incline','pec','dbpress','barbench','pushup','pushupknee','cablefly'].filter(k=>H.E[k]&&H.exercisePresent(k)&&H.safeAvailable(k));
 return {spec,rows,availableChest,counts:H.strideGymTargetWeeklyCounts(p,t),raw:H.weeklyCounts(t),caps:Object.fromEntries(['chest','triceps','shoulders'].map(k=>[k,H.goalCap(p,k)])),phase:H.cyclePhase(p).phase};
};
for(const level of ['regular'])for(const experience of ['new'])for(const freq of [2,3])for(const mins of [45,60])for(const weeks of [4,8])for(const gear of ['complete','deltoid','some','blocked']){
 const venue='Salle test', start=+new Date(2026,0,5,19), days=freq===2?[1,4]:[1,3,5],d={birthDate:'1984-05-21',history:[],gym:venue,strideGymConfirmed:true,strideResistanceExperience:experience,coachScreen:'none',level,settings:{},lastDuration:mins,readiness:[]};
 const p=d.program={id:'synthetic',gym:venue,focus:'chest',secondary:['fat'],frequency:freq,strideWeekdays:days,weeks,total:weeks*freq,completed:0,started:start,sessions:[],partialSessions:[],changes:[]};
 const complete=['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','pushup','pushupknee'];
 const g={present:gear==='deltoid'?[...complete,'lateral','rear']:gear==='complete'||gear==='blocked'?complete:gear==='some'?['bike','incline','pec','row','lat','leg','ham','hip','dead']:['pushup','pushupknee','dead','pal'],absent:gear==='some'?['press']:gear==='body'?complete.filter(k=>!['pushup','pushupknee','dead','pal'].includes(k)):[]};
 if(gear==='blocked')d.movementRestrictions=['push'];
 H.set(d,g);p.strideWeekStrategy=H.weeklyStrategy(p);
 const slots=[];
 for(let i=0;i<weeks*freq;i++){
  const at=shift(start,7*Math.floor(i/freq)+days[i%freq]-1);
  const {spec,rows,phase,...other}=predict(d,p,at,mins,g);
  if(spec.qaPecWeek&&i===0)p.strideQaPecWeekV1=spec.qaPecWeek;
  if(spec.qaAnchorOrigin&&i===0)p.strideQaAnchorFirstV1=spec.qaAnchorOrigin;
  slots.push({i,at,trade:spec.qaPecTrade??null,phase,kind:spec.kind,valid:spec.valid,why:spec.reason||null,plan:rows.map(r=>r.k),sets:rows.filter(r=>!r.timed).map(r=>[r.k,r.sets,r.m,r.pat,r.dose.reps]),duration:mins-spec.remaining,notes:spec.warnings,...other});
  if(!spec.valid||spec.supplemental)continue;
  const end=at+(mins-spec.remaining)*60000;
  const logs=rows.flatMap(r=>r.timed?[{k:r.k,durationSeconds:r.dose.minutes*60,status:'complete',date:at+60000,gym:venue}]:Array.from({length:r.sets},(_,j)=>({k:r.k,reps:+String(r.dose.reps).match(/\d+/)?.[0]||8,kg:r.k==='press'?25:15,feel:'normal',setNumber:j+1,status:'complete',date:at+Math.min(15+j*3,Math.max(1,(end-at)/60000-1))*60000,gym:venue})));
  const row={programId:p.id,gym:venue,originalGym:venue,sessionNumber:p.completed+1,start:at,end,sessionKind:spec.kind,closureKind:'finished',feedback:{difficulty:'normal',fatigue:'normal'},originalPrescription:spec.details,logs};d.history.push(row);p.sessions.push(row);p.completed++;
 }
 out.push({level,experience,freq,mins,weeks,gear,days,slots});
}
console.log(JSON.stringify({hash,exerciseCount:Object.keys(H.E).length,trajectories:out.length,slots:out.reduce((n,p)=>n+p.slots.length,0),out}));
