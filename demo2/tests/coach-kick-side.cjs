'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.resolve(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8');
assert.match(html,/kick:\['Glute Kickback','Fessiers','10–15 par côté'/);
assert.match(html,/k==='cablekick'\?'10–15 par côté'/);
const fn=(k)=>{let a=html.indexOf('function '+k+'(');return html.slice(a,html.indexOf('\n}',a)+2);};
const c={E:{kick:[null,null,'10–15 par côté'],cablekick:[null,null,'10–15 par côté']},strideEquivalentFormat:(x,y)=>['kick','cablekick'].includes(x)&&['kick','cablekick'].includes(y),isTimed:()=>false,strideKnownUnilateral:()=>false};
const f=vm.runInNewContext(['strideDosePerSide','doseCost','strideSeriesMinutes','strideReplacementDose'].map(k=>k==='doseCost'?'function doseCost(n,rest){return Math.ceil(1.5+n*.75+n*rest/60)}':fn(k)).join('\n')+';[strideSeriesMinutes,strideReplacementDose]',c);
const ordinary=f[0](3,75,'10–15'),sides=f[0](3,75,'10–15 par côté');
assert.equal(ordinary,8);assert.equal(sides,11);
for(const [a,b] of [['kick','cablekick'],['cablekick','kick']]){
 const old={sets:3,rest:75,reps:'10–15',minutes:ordinary,onceKg:45};
 assert.equal(f[1](a,b,old),null);
 assert.equal(old.onceKg,45);
 const valid=f[1](a,b,{...old,reps:'10–15 par côté',minutes:sides},1);
 assert.equal(valid.sets,2);assert.equal(valid.reps,'10–15 par côté');assert.equal(valid.onceKg,undefined);assert.equal(valid.minutes,8);
}
console.log('Coach kickbacks : 16 contrôles sur le côté, le temps, les anciennes doses et les remplacements.');
