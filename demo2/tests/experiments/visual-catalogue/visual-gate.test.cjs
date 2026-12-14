'use strict';
const assert=require('node:assert/strict');
const {createGate,AVATARS}=require('./visual-gate.cjs');
const exercises=['incline-pushup','rear-fly-db','spider-curl-db','parallel-bar-dips','db-pullover-bench'];
const names=['preview','launch','substitute'];
const rec=(exercise,avatar='emerald-h',role='primary',revision=2)=>({
 status:'ok',exercise,avatar,revision,
 images:[{path:`exercise-avatar-assets/${avatar}/${exercise}-r${revision}.webp`,sha256:'a'.repeat(64),width:1536,height:768,columns:2,role}]
});
let approved=exercises.map(k=>rec(k));
const inspect=path=>approved.flatMap(r=>r.images).find(x=>x.path===path);
const cfg={edition:'demo',build:'r901',legacy:['press','row','leg','bird'],candidates:exercises.map(exercise=>({exercise,enabled:true,revisions:{'emerald-h':2}})),
 manifest:{edition:'demo',build:'r901',approved},inspect};
const gate=createGate(cfg);let combinations=0;
for(const avatar of AVATARS)for(const exercise of exercises)for(const path of names)for(const sportEligible of [false,true]){
 assert.equal(gate.allow(exercise,{avatar,path,sportEligible}),avatar==='emerald-h'&&sportEligible);combinations++;
}
for(const k of cfg.legacy)for(const path of names){
 assert(gate.allow(k,{avatar:'unknown',path,sportEligible:true}));
 assert(!gate.allow(k,{avatar:'emerald-h',path,sportEligible:false}));
}
const context={avatar:'emerald-h',path:'substitute',sportEligible:true};
const key=exercises[0];
function denied(over){const x=createGate({...cfg,...over});assert(!x.allow(key,context));assert(x.allow('press',context));}
for(const x of [{edition:'official'},{build:'r902'},{candidates:[]},{candidates:[{exercise:key,enabled:false}]},
 {candidates:[{exercise:key,enabled:true},{exercise:key,enabled:true}]},{candidates:[{exercise:key,enabled:true,revisions:{'emerald-h':3}}]},{manifest:null},{inspect:()=>null},
 {inspect:()=>{throw Error('not present')}},{inspect:p=>({...inspect(p),sha256:'b'.repeat(64)})},{inspect:p=>({...inspect(p),height:767})}])denied(x);
for(const amend of [
 {status:'ready'},{status:'fix'},{status:'bad'},{revision:1},{avatar:'ruby-h'},{exercise:'different-id'},
 {images:[]},{images:[{...approved[0].images[0],path:'https://lab.invalid/media.webp'}]},
 {images:[{...approved[0].images[0],path:'exercise-avatar-assets/emerald-h/../stale-r2.webp'}]},
 {images:[{...approved[0].images[0],path:'exercise-avatar-assets/ruby-h/incline-pushup-r2.webp'}]},
 {images:[{...approved[0].images[0],path:'exercise-avatar-assets/emerald-h/rear-fly-db-r2.webp'}]},
 {images:[{...approved[0].images[0],role:'opposite'}]},
 {images:[approved[0].images[0],{...approved[0].images[0],role:'opposite',columns:1,width:768}]}
])denied({manifest:{...cfg.manifest,approved:[{...approved[0],...amend}]}});
denied({manifest:{...cfg.manifest,approved:[approved[0],approved[0]]}});
const pair=rec(key);pair.images.push({role:'opposite',path:`exercise-avatar-assets/emerald-h/${key}-side-b-r2.webp`,sha256:'d'.repeat(64),width:768,height:768,columns:1});
assert(createGate({...cfg,manifest:{...cfg.manifest,approved:[pair]},inspect:path=>pair.images.find(x=>x.path===path)}).allow(key,context));
denied({manifest:{...cfg.manifest,approved:[pair]}}); // no verified B frame
for(const x of [{id:'saved-person',active:{plan:[key],logs:[{k:key,reps:9}]}},{history:[{plan:[key],result:'done'}]}]){
 const before=JSON.stringify(x);assert.equal(gate.historic(x),x);assert.equal(JSON.stringify(x),before);
}
assert(!gate.allow(key,{...context,path:'resume'}));
assert(!gate.allow('unregistered',context));
assert.deepEqual(gate.assets('ruby-h',key),null);
assert(Object.isFrozen(gate.assets('emerald-h',key)[0]));
console.log(JSON.stringify({combinations,existing:'unmodified',future:'exact local asset plus sport eligibility',history:'read-only synthetic contract',lightweight:true,deploy:false}));
