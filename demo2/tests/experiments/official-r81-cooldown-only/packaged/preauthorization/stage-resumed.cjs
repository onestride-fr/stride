'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [previous,output]=process.argv.slice(2);
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const h=(d,f)=>digest(fs.readFileSync(path.join(d,f)));
assert.equal(h(previous,'index.html'),'097285b0e6231cc786e6dc6b6a211815927e369b3f06090284a64cc21a478c5e');
assert.equal(h(previous,'sw.js'),'2b77c3f61e177266d59266fcceffb09dc85ae19b494d2b8512e3e0c17c38c04e');
assert(!fs.existsSync(output));
let s=fs.readFileSync(path.join(previous,'index.html'),'utf8');
const before=" const required=new Set(plan.filter(k=>k!=='strideWarm'&&k!=='strideCool'));";
const after=" const archived=plan.length===1&&plan[0]==='strideCool'&&Array.isArray(a.resumeEvents)&&a.resumeEvents.length>0&&Array.isArray(a.originalPlan)\n  ?a.originalPlan:plan;\n const required=new Set(archived.filter(k=>k!=='strideWarm'&&k!=='strideCool'));";
assert.equal(s.split(before).length,2,before);s=s.replace(before,()=>after);
fs.cpSync(previous,output,{recursive:true,errorOnExist:true,force:false});
fs.writeFileSync(path.join(output,'index.html'),s);
console.log(digest(s));

