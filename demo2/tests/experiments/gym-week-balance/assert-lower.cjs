'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const [before,after]=process.argv.slice(2);
const a=JSON.parse(fs.readFileSync(before)),b=JSON.parse(fs.readFileSync(after));
assert.equal(a.length,432);assert.equal(b.length,a.length);
const total=(r,k)=>Object.values(r.details).reduce((n,x)=>n+(Number(x[k])||0),0);
const changed=[];
for(let i=0;i<a.length;i++){
 const orig=a[i],next=b[i];assert(!next.changed);assert.notEqual(next.valid,false);
 const {plan,details,warnings,...guard}=next;
 const {plan:p0,details:d0,warnings:w0,...g0}=orig;
 assert.deepEqual(guard,g0);
 if(JSON.stringify(next)===JSON.stringify(orig))continue;
 assert.equal(next.mode,'complete');if(!next.station)assert(!plan.some(k=>['ham','lyingham','standingham'].includes(k)));assert.notEqual(next.level,'beginner');
 assert.equal(plan.length,p0.length);assert(total(next,'sets')<=total(orig,'sets'));assert(total(next,'minutes')<=total(orig,'minutes'));
 const first=p0.find(k=>d0[k]?.reps);assert(first);assert(plan.includes(first));assert.deepEqual(details[first],d0[first]);
 assert.notDeepEqual(plan,p0);
 changed.push({level:next.level,time:next.target,from:p0,to:plan,seen:next.perf});
}
assert(changed.some(x=>x.level==='regular')&&changed.some(x=>x.level==='advanced'), 'Both intended levels must be exercised');
console.log(JSON.stringify({scenarios:b.length,changed:changed.length,unchanged:b.length-changed.length,examples:[changed[0],changed.at(-1)]}));
