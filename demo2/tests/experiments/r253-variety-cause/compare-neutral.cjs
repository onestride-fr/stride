// Compare the two 15-session console traces produced by branch-only Chromium QA.
'use strict';
const fs=require('node:fs'), A=require('node:assert/strict');
function read(path){
 const r={};
 for(const line of fs.readFileSync(path,'utf8').split('\n')){
  const clean=line.replace(/^\d{4}-\d\d-\d\dT[\d:.]+Z /,'');
  if(!clean.startsWith('{"n":'))continue;
  const a=JSON.parse(clean);r[a.n]=a;
 }
 A.equal(Object.keys(r).length,15);
 return r;
}
const [stock,trial]=process.argv.slice(2).map(read);
const anchors=['press','row','lat','hip','leg','shoulder'];
const eligiblePairs={pec:'cablefly',incline:'dbpress',curl:'cablecurl'};
const changes=[];
for(let n=1;n<=15;n++){
 const a=stock[n],b=trial[n];
 A.equal(a.samePrescription,true);A.equal(b.samePrescription,true);
 for(const k of anchors)A.deepEqual(a.setRepsRest[k],b.setRepsRest[k],[n,k]);
 const removed=a.plan.filter(k=>!b.plan.includes(k)), added=b.plan.filter(k=>!a.plan.includes(k));
 A.equal(removed.length,added.length);A.ok(removed.length<=1);
 for(const k of a.plan)if(b.plan.includes(k))A.deepEqual(a.setRepsRest[k],b.setRepsRest[k],[n,k]);
 if(!removed.length)continue;
 const [k]=removed,[j]=added;
 A.equal(eligiblePairs[k],j,[n,k,j]);
 A.equal(a.muscles[k],b.muscles[j],[n,k,j]);
 A.deepEqual(a.setRepsRest[k],b.setRepsRest[j],[n,k,j]);
 changes.push({session:n,before:k,after:j,dose:a.setRepsRest[k]});
}
console.log(JSON.stringify({compared:15,changes},null,2));
