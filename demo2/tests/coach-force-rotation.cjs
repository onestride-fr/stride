'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2];assert(root,'Path to staged Demo is required');
const box={};vm.runInNewContext(fs.readFileSync(path.join(root,'stride-coach-force.js'),'utf8'),box);
const {followsRotation}=box.forcePilot;
const now=Date.UTC(2026,7,24,14),day=86400000,dayKey=t=>new Date(t).toISOString().slice(0,10);
const rows=[7,6,4,2].map((ago,i)=>({sessionNumber:9+i,end:now-ago*day,programId:'cycle',gym:'test'}));
const input={completed:12,programId:'cycle',venue:'test',now,weekdays:[1,2,4,6],history:rows,dayKey};
const before=JSON.stringify(rows);
assert(followsRotation(input));assert(followsRotation({...input,history:[...rows].reverse()}));
const bad=[
 z=>z.history.pop(),
 z=>z.history[0].end-=day,
 z=>z.history[1].end+=day,
 z=>z.history[2].gym='other',
 z=>z.history[1].partial=true,
 z=>z.history[0].once=true,
 z=>z.history[2].shortened=true,
 z=>z.history[2].originalGym='other',
 z=>z.history[2].resumeEvents=[{fromGym:'other',toGym:'test'}],
 z=>z.history[3].sessionNumber=z.history[2].sessionNumber,
 z=>z.history[2].programId='other',
 z=>z.history.push({...z.history[2]}),
 z=>z.history[3].feedback={stopReason:'pain'},
 z=>delete z.history[3].end,
 z=>z.weekdays=[1,1,4,6],
 z=>z.now+=2*day
];
for(const apply of bad){const z={...input,history:structuredClone(input.history)};apply(z);assert(!followsRotation(z));}
assert.equal(JSON.stringify(rows),before);
console.log('Cadence : 2 témoins stables, 16 retours au contrôle prudent.');

assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('stride-coach-force.js?v=3'));
assert(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('stride-coach-force.js?v=3'));
