'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const [fileBase,fileCandidate]=process.argv.slice(2);
const load=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const base=load(fileBase), c=load(fileCandidate);
const signature=x=>[x.level,x.experience,x.slot,x.focus,x.preference,x.sport,x.k,x.history,x.moved,x.mins].join('|');
const b=new Map(base.rows.map(x=>[signature(x),x])),g=new Map(c.rows.map(x=>[signature(x),x]));
assert.equal(b.size,g.size);
const adverse=[],counter={distinct:b.size,baseCount:base.count,candidateCount:c.count,exactPositiveMismatchBefore:0,exactPositiveMismatchAfter:0,changesWithEarnedCue:0,
 remainingArbitrationFallback:0,membershipChanges:0,otherDoseChanges:0,totalIncreases:0,preferencePlansUnchanged:0,plansPruned:0,marked:0,multipleMarkers:0,memoryChanges:0,allCueMismatchesBefore:0,allCueMismatchesAfter:0,volumeCreditIncreases:0,timeIncrease:0};
const eligible=x=>['reps','load'].includes(x?.state),doseBase=x=>x.level==='beginner'?2:3;
const details=x=>JSON.stringify([x.plan,x.allDoses],(k,v)=>k==='doubleProgressionPriority'?undefined:v);
const maxMarkers=x=>Object.values(x.allDoses).filter(y=>y.doubleProgressionPriority).length;
const valid=new Set(['reps','load','stable_reps']);
const sample=[];let record=0;const diff=[],remaining=[];
for(const [id,x] of b){
 const y=g.get(id);assert(y);
 if(x.preview&&x.applied&&x.preview.state!==x.applied.state)counter.allCueMismatchesBefore++;
 if(y.preview&&y.applied&&y.preview.state!==y.applied.state)counter.allCueMismatchesAfter++;
 if(eligible(x.applied)&&!eligible(x.preview))counter.exactPositiveMismatchBefore++;
 if(eligible(y.applied)&&!eligible(y.preview))counter.exactPositiveMismatchAfter++;
 if(eligible(x.previous)&&x.dose?.sets>doseBase(x)&&!eligible(x.preview)){
  if(eligible(y.preview)&&y.dose?.sets===doseBase(y))counter.changesWithEarnedCue++;
  if(eligible(y.previous)&&y.dose?.sets>doseBase(y)&&!eligible(y.preview)){counter.remainingArbitrationFallback++;remaining.push({id,scope:y.preference||'auto',phase:y.phase,sets:[x.dose?.sets,y.dose?.sets]});}
 }
 const n=maxMarkers(y);
 if(n)counter.marked++;
 if(n>1)counter.multipleMarkers++;
 if(x.charge!==y.charge){counter.memoryChanges++;adverse.push({id,charge:[x.charge,y.charge],plan:x.plan});}
 if(Object.entries(y.credits||{}).some(([m,v])=>v>(x.credits[m]||0)+0.01))counter.volumeCreditIncreases++;
 const time=x=>Object.values(x.allDoses).reduce((a,r)=>a+r.minutes,0);
 if(time(y)>time(x)+0.01)counter.timeIncrease++;
 if(details(x)===details(y)){if(x.preference)counter.preferencePlansUnchanged++;continue;}
 if(x.preference)adverse.push({id,why:'explicit preference plan changed'});
 if(JSON.stringify(x.plan)!==JSON.stringify(y.plan)){
  counter.membershipChanges++;
  if(x.plan.length>y.plan.length)counter.plansPruned++;
 }
 const others=x.plan.filter(k=>k!==x.k&&y.allDoses[k]).filter(k=>JSON.stringify(x.allDoses[k])!==JSON.stringify(y.allDoses[k]));
 if(others.length)counter.otherDoseChanges++;
 const count=x=>Object.values(x.allDoses).reduce((a,d)=>a+d.sets,0);
 if(count(y)>count(x)){counter.totalIncreases++;adverse.push({id,why:'total sets increased',counts:[count(x),count(y)]});}
 diff.push({id,anchor:[x.dose?.sets,y.dose?.sets],cue:[x.preview?.state,y.preview?.state],plan:x.plan,changedPlan:y.plan,others,counts:[count(x),count(y)]});
}
assert.equal(counter.multipleMarkers,0);
assert.equal(counter.exactPositiveMismatchAfter,0);
assert.equal(counter.membershipChanges,0);
assert.equal(counter.otherDoseChanges,0);
assert.equal(counter.totalIncreases,0);
assert.equal(counter.volumeCreditIncreases,0);
assert.equal(counter.timeIncrease,0);
assert.equal(counter.memoryChanges,0);
console.log(JSON.stringify({version:[base.version,c.version],counter,adverse,remaining,diff},null,2));

