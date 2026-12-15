'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const range=html.match(/function strideLowerDayTemplate\([\s\S]*?\n\}/)?.[0];
assert(range);
let home=false,method='upperlower';
const plan=vm.runInNewContext(range+';strideLowerDayTemplate',{strideAtHome:()=>home,methodFor:()=>method,strideUsesBalancedFive:()=>false});
const p={frequency:4,focus:'muscle',secondary:[]};
for(const level of ['regular','advanced'])for(const age of [18,75]){
 const a=[...plan(p,'lowerA',level,age)],b=[...plan(p,'lowerB',level,age)];
 assert.deepEqual(a.slice(0,3),['hip','ham','leg']);assert.deepEqual(b.slice(0,3),['leg','legext','ham']);
 assert(['hip','ham','leg','calf'].every(k=>a.includes(k)&&b.includes(k)));
}
for(const [q,kind,level,age] of [[p,'upperA','advanced',32],[p,'lowerA','beginner',32],[p,'lowerA','advanced',17],[p,'lowerB','regular',null],
 [{...p,frequency:3},'lowerA','regular',32],[{...p,secondary:['glutes']},'lowerA','regular',32],[{...p,focus:'strength'},'lowerA','regular',32],
 [{...p,trial:true},'lowerA','advanced',32],[{...p,onceKind:'lowerA'},'lowerA','advanced',32]]) assert.equal(plan(q,kind,level,age),null);
home=true;assert.equal(plan(p,'lowerA','advanced',32),null);
home=false;method='concurrent';assert.equal(plan(p,'lowerA','advanced',32),null);
console.log('Coach jambes A/B : 15 critères de périmètre et de continuité des mouvements.');
