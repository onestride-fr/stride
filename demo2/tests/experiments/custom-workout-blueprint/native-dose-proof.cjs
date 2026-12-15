'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const h=fs.readFileSync(process.argv[2]);
const blob=crypto.createHash('sha1').update('blob '+h.length+'\0').update(h).digest('hex');
const sha=crypto.createHash('sha256').update(h).digest('hex');
assert(blob==='2bb1d61ebff4c151386932bf3020ba20df73f656'||
 sha==='908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed','need exact r240 stock HTML');
const src=h.toString('utf8');
function pick(name){
 const s=src.indexOf('function '+name+'(');assert(s>=0,name);
 const a=src.indexOf('{',s);let d=1,i=a+1;
 for(;d;i++){assert(i<src.length,name);if(src[i]==='{')d++;if(src[i]==='}')d--;}
 return src.slice(s,i);
}
// Scanner above is sufficient for these fixed, digest-checked functions only.
const lines=['strideTimedSeries','strideHoldSeconds','strideEffortSeconds','strideUsesEffortClock'].map(pick);
const make=new Function('exerciseDose','timedMinutes','isTimed',lines.join('\n')+'\nreturn {strideEffortSeconds,strideUsesEffortClock};');
const {previewManual}=require('./preview-manual.cjs');
const q=(exercise,occurrence,seconds)=>({exercise,occurrence,mode:'timed',restAfter:0,series:[{seconds,rest:60}]});
const p=previewManual({
 owner:'p1',revision:1,modelId:'timer',active:null,adult:true,safetyClear:true,
 catalogue:{plank:{native:'hold'},bike:{native:'cardio'}},
 venue:{id:'local',ref:'Club Fictif',selectable:true},eligible:()=>true,
 registry:{version:1,owner:'p1',revision:1,models:[{id:'timer',venueRef:'Club Fictif',draft:{
  version:1,title:'Minuteries fictives',venueId:'local',exercises:[q('plank','a',42),q('bike','b',37)]
 }}]}
});
assert(p.admissible&&!p.launchEnabled);
const actual=make(k=>p.details[k],{bike:5},k=>k==='bike');
assert.equal(actual.strideEffortSeconds('plank'),42);
assert.equal(actual.strideEffortSeconds('bike'),37);
assert.equal(actual.strideUsesEffortClock('plank'),true);
assert.equal(actual.strideUsesEffortClock('bike'),true);
console.log('PASS fonctions chrono r240, planche 42 s, vélo 37 s');
