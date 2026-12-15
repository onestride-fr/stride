'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [before,first,after,native,regular,limits]=process.argv.slice(2);
const read=f=>JSON.parse(fs.readFileSync(f));
const sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const b=read(before),old=read(first),next=read(after);
function compare(a){
 assert.equal(a.length,b.length);
 const s={cycles:a.length,slots:0,controls:0,changedControls:0,eligible:0,weeks:0,weeklySetIncreases:0,maxIncrease:0,
 safetyRefusals:0,noLowerStation:0,lowReadinessContexts:0,unsafeSeen:0};
 for(const [i,x] of a.entries()){
  const y=b[i];s.slots+=x.steps.length;assert.equal(y.steps.length,x.steps.length);
  if(!x.candidate){s.controls++;if(JSON.stringify(x)!==JSON.stringify(y))s.changedControls++;continue;}
  s.eligible++;
  for(let w=0;w<4;w++){
   const sums=o=>o.steps.slice(w*x.f,(w+1)*x.f).reduce((a,t)=>a+t.sets,0);
   const v=sums(x)-sums(y);s.weeks++;if(v>0)s.weeklySetIncreases++;s.maxIncrease=Math.max(s.maxIncrease,v);
  }
  for(const z of x.steps){
   if(x.impact==='restriction'&&!z.valid)s.safetyRefusals++;
   if(!z.valid&&z.why==='equipment')s.noLowerStation++;
   if(z.factor<1)s.lowReadinessContexts++;
   s.unsafeSeen+=z.unsafe.length;
  }
 }
 return s;
}
const metrics={initialRejected:compare(old),current:compare(next),native:read(native),hashes:Object.fromEntries([before,first,after,native,regular,limits].map(f=>[f.split('/').at(-1),sha(f)]))};
assert.equal(metrics.initialRejected.weeklySetIncreases,44);
const m=metrics.current;assert.equal(m.eligible,192);assert.equal(m.weeklySetIncreases,0);assert.equal(m.changedControls,0);
assert.equal(m.unsafeSeen,0);assert.equal(m.safetyRefusals,48);assert.equal(m.lowReadinessContexts,48);assert.equal(m.noLowerStation,72);
assert(metrics.native.lossExplainedAndOptionalRecovery&&metrics.native.recoverySkipDoesNotCreateHistory&&metrics.native.previewMatchesStart);
for(const [kind,f] of [['regular',regular],['limits',limits]]){
 const z=read(f);assert.equal(z.length,1152);
 const tested=z.filter(x=>!x.control),s={scenarios:z.length,eligible:tested.length,slots:z.reduce((a,x)=>a+x.steps.length,0),missingZonesWeeks:0};
 for(const c of tested)for(let w=0;w<4;w++){
  const zones=new Set(c.steps.slice(w*c.f,(w+1)*c.f).flatMap(x=>x.groups));
  if(!zones.has('chest')||!zones.has('back')||!['glutes','quads','hamstrings'].some(x=>zones.has(x)))s.missingZonesWeeks++;
  assert(c.steps.every(x=>x.valid&&x.available&&x.minutes<=c.duration));
 }
 assert.equal(s.missingZonesWeeks,0);metrics[kind]=s;
}
console.log(JSON.stringify(metrics,null,2));
