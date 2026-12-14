'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const a=html.indexOf('function strideSeriesMinutes('), b=html.indexOf('function strideSeriesBudget(',a);
assert(a>0&&b>a);
const doseCost=(n,rest)=>Math.ceil(1.5+n*.75+n*rest/60);
const run=vm.runInNewContext(html.slice(a,b)+'\nstrideSeriesMinutes',{doseCost});
let changes=0,n=0;
for(const sets of [1,2,3,4])for(const rest of [60,75,90,120]){
 const ordinary=run(sets,rest,'8–12'),both=run(sets,rest,'6–8 par côté');
 assert.equal(ordinary,doseCost(sets,rest));
 assert(both>=ordinary);
 if(both>ordinary)changes++;
 n++;
}
assert(changes>0);assert.equal(run(0,90,'8 par côté'),0);
console.log('Coach durée : '+n+' combinaisons bilatéral / deux côtés comparées, cas sans série validé.');
