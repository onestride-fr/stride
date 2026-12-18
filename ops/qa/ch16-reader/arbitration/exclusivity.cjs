'use strict';
// Finite counterexamples, not a browser simulation or an authority oracle.
const assert=require('node:assert/strict');
const reasons=['suspended-r272','offline-r272','restored-old-image'];
const actions=['lock','enumerate','compare','worker','receipt'];
function* orders(xs){
 if(!xs.length){yield [];return}
 for(const x of xs)for(const rest of orders(xs.filter(y=>y!==x)))yield [x,...rest];
}
function observe(world,step){
 switch(step){
  case 'lock':return world.clients.filter(x=>x.cooperates&&x.holdsLock).length;
  case 'enumerate':return world.clients.filter(x=>x.reported).map(x=>x.id);
  case 'compare':return world.localHead===world.snapshot;
  case 'worker':return world.controller;
  case 'receipt':return world.receipt;
  case 'quiet':return world.events.length;
 }
}
function world(reason){
 const clients=reason?[{id:'r272',reason,reported:false,cooperates:false,retainsWrite:true}]:[];
 return {clients,localHead:'X',snapshot:'X',controller:'current',receipt:'valid-local',events:[]};
}
let permutations=0;
for(const steps of orders(actions)){
 const trace=w=>[...steps,'quiet'].map(step=>[step,observe(w,step)]);
 const alone=world(null);
 for(const reason of reasons){
  const hidden=world(reason);
  assert.deepEqual(trace(hidden),trace(alone));
  assert(hidden.clients.some(x=>x.retainsWrite)&&!alone.clients.some(x=>x.retainsWrite));
 }
 permutations++;
}
assert.equal(permutations,120);
console.log(JSON.stringify({model:'A',checks:actions,quietIntervalAtEnd:true,orders:permutations,
 assumptions:reasons,observationallyEqualPairs:permutations*reasons.length,
 premise:'dormant, unreported write capability outside the tested controls',
 browserRuns:0,exclusiveAuthorityEstablished:false}));
