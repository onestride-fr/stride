'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [before,rejected,after,limitsBefore,limitsAfter,native]=process.argv.slice(2);
const sha256=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const read=f=>JSON.parse(fs.readFileSync(f));
function compare(b,a){
 const inputs=read(b),results=read(a);assert.equal(inputs.length,results.length);
 const s={cycles:results.length,slots:0,controls:0,changedControls:0,eligible:0,weeks:0,weeksWithoutFullBodyCoverage:0,weeklySetIncreases:0,maxIncrease:0,
   strengthBefore:0,strengthAfter:0,undercoveredStrengthSlots:0,invalidOrUnavailableOrOverBudget:0,setsBefore:0,setsAfter:0,minimum:null,
   sha256Before:sha256(b),sha256After:sha256(a)};
 for(const [i,x] of results.entries()){
  const y=inputs[i];s.slots+=x.steps.length;
  assert.equal(x.steps.length,y.steps.length);
  if(x.control){s.controls++;if(JSON.stringify(x)!==JSON.stringify(y))s.changedControls++;continue;}
  s.eligible++;
  for(let w=0;w<4;w++){
   const sums=v=>v.steps.slice(w*x.f,(w+1)*x.f).reduce((a,t)=>a+t.sets,0);
   const diff=sums(x)-sums(y);s.weeks++;
   const week=new Set(x.steps.slice(w*x.f,(w+1)*x.f).flatMap(t=>t.groups));
   if(!week.has('chest')||!week.has('back')||!['glutes','quads','hamstrings'].some(x=>week.has(x)))s.weeksWithoutFullBodyCoverage++;
   if(diff>0)s.weeklySetIncreases++;s.maxIncrease=Math.max(s.maxIncrease,diff);
  }
  for(const z of y.steps){if(z.valid&&z.resistance.length)s.strengthBefore++;s.setsBefore+=z.sets;}
  for(const z of x.steps){
   if(!z.valid||!z.available||z.minutes>x.duration)s.invalidOrUnavailableOrOverBudget++;
   if(z.valid&&z.resistance.length)s.strengthAfter++;
   if(!z.recovery&&(!z.groups.includes('chest')||!z.groups.includes('back')||!z.groups.some(g=>['glutes','quads','hamstrings'].includes(g)))){
    s.undercoveredStrengthSlots++;if(!s.minimum||x.duration<s.minimum.duration)s.minimum={duration:x.duration,slots:x.f,level:x.level,kind:z.kind,groups:z.groups};
   }
   s.setsAfter+=z.sets;
  }
 }
 return s;
}
const metrics={initialRejected:compare(before,rejected),capped:compare(before,after),boundary:compare(limitsBefore,limitsAfter),native:read(native)};
assert.equal(metrics.initialRejected.weeklySetIncreases,48);
assert.equal(metrics.capped.weeklySetIncreases,0);
assert.equal(metrics.capped.changedControls,0);
assert.equal(metrics.capped.invalidOrUnavailableOrOverBudget,0);
assert.equal(metrics.native.previewMatchesStart,true);
assert.equal(metrics.native.recoverySkipDoesNotCreateHistory,true);
console.log(JSON.stringify(metrics,null,2));
