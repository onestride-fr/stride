'use strict';
const fs=require('node:fs'),strict=require('node:assert/strict');
const [A,B]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p)));
strict.equal(A.out.length,864);strict.equal(B.out.length,864);
const fkeys=['level','f','n','mins','place','status','pref','experience'];
const totals={};let slots=0,short=0;
for(let i=0;i<A.out.length;i++){
 const a=A.out[i],b=B.out[i];for(const k of fkeys)strict.equal(a[k],b[k]);
 strict.equal(a.specs.length,a.n);strict.equal(b.specs.length,b.n);slots+=b.n;
 const changed=b.specs.map((row,j)=>JSON.stringify(row)!==JSON.stringify(a.specs[j]));
 if(!changed.some(Boolean))continue;
 strict.equal(b.status,'fresh');strict.equal(b.place,'known');
 if(b.f==='chest'){strict.equal(b.experience,'new');strict.equal(changed.filter(Boolean).length,1);strict(b.mins>=45);strict.equal(changed[0],false);}
 if(b.mins<45)short++;
 const t=totals[b.f]??={configurations:0,slots:0};t.configurations++;
 for(let j=0;j<b.n;j++)if(changed[j]){
  const p=b.specs[j],q=a.specs[j],sets=z=>z.sets.filter(([k])=>k!=='bike').reduce((n,[,v])=>n+v,0);
  t.slots++;strict.equal(sets(p),sets(q));strict(p.minutes<=q.minutes);strict(p.minutes<=b.mins);
 }
}
strict.equal(slots,2160);
strict.equal(short,32);
strict.deepEqual(totals,{balanced:{configurations:32,slots:38},muscle:{configurations:32,slots:38},chest:{configurations:8,slots:8}});
console.log(JSON.stringify({scenariosPerEdition:864,slotsPerEdition:2160,changed:{configurations:72,slots:84},short,totals}));
