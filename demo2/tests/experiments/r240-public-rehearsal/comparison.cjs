'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const [stock,trial]=process.argv.slice(2,4).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
const strict=process.argv.includes('--no-catchup');
assert.deepEqual(stock.bad,[]);assert.deepEqual(trial.bad,[]);
const eligible=sample=>sample.f.freq===3&&sample.f.focus==='balanced'&&sample.f.level==='regular'&&sample.f.experience==='familiar';
const want=new Set(['pushH','pullH','pullV','knee','hip','ham','pushV']);
const care=['press','row','leg','lat','ham','hip'];
const select=(caseItem,n)=>caseItem.rows.find(r=>!r.skipped&&r.attempt===n);
let cohorts={},controls={cases:0,slots:0,changed:0,admitted:0,legacy:0},slots=0,parity={sameHistoryFallback:0,mismatch:0},edges=[];
const stat=k=>cohorts[k]??={cases:0,slots:0,misses:0,admitted:0,heldMarker:0,reactivated:0,capFailuresAdded:0,nextDoseExcess:0,
 strongSetTotals:[0,0],twoRegions:[0,0],keyFamilies:[0,0],completed:[0,0]};
for(let i=0;i<stock.results.length;i++){
 const a=stock.results[i],b=trial.results[i];assert.deepEqual(a.f,b.f);
 slots+=a.rows.length;
 if(!eligible(b)||b.f.drift==='legacy'){
  controls.cases++;controls.slots+=a.rows.length;
  if(b.f.drift==='legacy')controls.legacy++;
  for(let n=0;n<a.rows.length;n++)if(JSON.stringify(a.rows[n]?.stock)!==JSON.stringify(b.rows[n]?.stock))controls.changed++;
  controls.admitted+=b.rows.filter(z=>z.admitted).length;
  continue;
 }
 const s=stat(b.f.drift);s.cases++;s.completed[0]+=a.final;s.completed[1]+=b.final;
 for(let n=0;n<a.rows.length;n++){
  const as=a.rows[n],bs=b.rows[n],prior=b.rows[n-1];
  if(as?.skipped||bs?.skipped){assert(as.skipped&&bs.skipped);s.misses++;continue;}
  s.slots++;
  if(bs.admitted)s.admitted++;
  if(bs.origin&&!bs.admitted)s.heldMarker++;
  if(bs.admitted&&prior?.admitted===false&&prior?.origin)s.reactivated++;
  if(bs.origin&&!bs.admitted&&typeof bs.exactGuardParity==='boolean'){
   parity.sameHistoryFallback++;if(!bs.exactGuardParity)parity.mismatch++;
  }
  if(Object.entries(bs.creditBreach).some(([m,pair])=>pair.some((x,k)=>x>(as.creditBreach[m]?.[k]||0)+.001)))s.capFailuresAdded++;
  s.strongSetTotals[0]+=as.volume;s.strongSetTotals[1]+=bs.volume;
  s.twoRegions[0]+=!as.lacksRegion;s.twoRegions[1]+=!bs.lacksRegion;
  s.keyFamilies[0]+=as.stock.families.filter(k=>want.has(k)).length;s.keyFamilies[1]+=bs.stock.families.filter(k=>want.has(k)).length;
  if(prior?.skipped){
   assert.equal(bs.attempt,prior.attempt);
   const paired=trial.results.find(x=>x.f.drift==='none'&&x.f.weeks===b.f.weeks&&x.f.mins===b.f.mins&&eligible(x));
   const normally=select(paired,bs.attempt);
   const high=care.filter(k=>(bs.stock.doses[k]?.[0]??0)>(normally.stock.doses[k]?.[0]??0)).map(k=>[k,normally.stock.doses[k]?.[0]??0,bs.stock.doses[k]?.[0]]);
   if(bs.volume>normally.volume||high.length)s.nextDoseExcess++;
   if(strict){assert(bs.volume<=as.volume&&bs.volume<=normally.volume);assert.deepEqual(high,[]);}
   edges.push({stockAfterAbsence:as.volume,mins:b.f.mins,weeks:b.f.weeks,current:bs.attempt,baseVolume:normally.volume,missedVolume:bs.volume,high,role:bs.stock.kind});
  }
 }
}
if(strict){assert.equal(edges.length,12);assert.equal(parity.sameHistoryFallback,108);assert.equal(parity.mismatch,0);assert.equal(controls.changed,0);assert.equal(controls.admitted,0);}
console.log(JSON.stringify({version:[stock.version,trial.version],trajectories:stock.results.length,slots,cohorts,controls,parity,edges},null,2));