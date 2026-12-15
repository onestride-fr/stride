'use strict';
const fs=require('node:fs');
const report=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
let out={profiles:report.count,slots:0,statuses:{},violations:report.violations,pairs:{},bench:[],exposures:{}};
for(const f of report.results){
 let weeks={};
 for(const r of f.rows){
  out.slots++;
  const w=weeks[r.week]??={anchorExercises:0,anchorSets:0,accessoryExercises:0,accessorySets:0,otherCompounds:0};
  w.anchorExercises+=r.summary.anchorKeys.length;
  for(const [k,z] of Object.entries(r.summary.map))if(r.summary.anchorKeys.includes(k))w.anchorSets+=z.sets;
  w.otherCompounds+=Object.keys(r.summary.map).filter(k=>!r.summary.anchorKeys.includes(k)).length;
  const accessory=r.summary.keys.filter(k=>!(k in r.summary.map)&&!['bike','cardio','walkmill','ergrow','ergellip'].includes(k));
  w.accessoryExercises+=accessory.length;
  w.accessorySets+=accessory.reduce((n,k)=>n+(r.allDoses[k]?.sets||0),0);
  if(!r.forecast)continue;
  const {status,allocations}=r.forecast;
  out.statuses[status]=(out.statuses[status]||0)+1;
  for(let j=1;j<allocations.length;j++){
   const a=allocations[j],real=f.rows[r.n+j];
   const dateAndSlot=a.at===Date.parse(real.at)&&a.sessionNumber===real.i+1;
   const ids=JSON.stringify(a.plan.plan)===JSON.stringify(real.summary.keys);
   const dose=JSON.stringify(real.allDoses)===JSON.stringify(a.plan.details);
   const group=f.f.drift==='none'&&dateAndSlot?'unchanged-control':'intervention-cohort';
   const k=group+':'+(ids?'sameIDs':'deltaIDs')+(dose?'/sameFullDose':'/deltaFullDose');
   out.pairs[k]=(out.pairs[k]||0)+1;
   if(f.f.drift==='none'&&f.f.mins===60&&r.n===16&&j===1)
    out.bench.push({predicted:a.plan.plan,real:real.summary.keys,stockDryForecast:r.rollAhead[0]?.keys});
  }
 }
 if(f.f.drift==='none')out.exposures[f.f.mins]=weeks;
}
console.log(JSON.stringify(out,null,2));
