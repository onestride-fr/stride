'use strict';
// Uses the exact stock movement-family map and formatting rule, not a reimplementation.
const {readFileSync}=require('node:fs'),{runInNewContext}=require('node:vm'),A=require('node:assert/strict');
const h=readFileSync(process.argv[2]||'demo2/index.html','utf8');
const map=h.match(/const movementPatterns=\{[^}]+\};/)?.[0];
const rule=h.match(/function strideEquivalentFormat\(k,x\)\{[\s\S]*?\n\}/)?.[0];
A.ok(map&&rule);
const got=runInNewContext(`${map}\n${rule}
const isTimed=()=>false,strideTimedSeries=()=>false;
const keys=Object.keys(movementPatterns);
const eq=keys.flatMap(a=>keys.filter(b=>b!==a&&strideEquivalentFormat(a,b)).map(b=>({a,b})));
JSON.stringify({total:keys.length*(keys.length-1),equivalent:eq.length,cross:eq.filter(k=>movementPatterns[k.a]!==movementPatterns[k.b]).length,
 example:['cablecurl','hammercurl','preacher'].every(k=>strideEquivalentFormat('curl',k)),
 coreCounterexample:['dead','bird','plank','crunch','cablecrunch'].some(k=>strideEquivalentFormat('pal',k))});`);
const actual=JSON.parse(got);
A.deepEqual(actual,{total:3782,equivalent:156,cross:0,example:true,coreCounterexample:false});
console.log(got);
