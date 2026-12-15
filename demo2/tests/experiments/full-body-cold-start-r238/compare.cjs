
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const [initial, ...others]=process.argv.slice(2);
const open=filename=>JSON.parse(fs.readFileSync(filename,'utf8'));
const base=open(initial),mains=new Set(['pushH','pullH','pullV','knee','hip','ham']);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),sum=a=>a.reduce((n,x)=>n+x,0);
const movements=r=>r.stock.families.filter(x=>mains.has(x));
const direct=(row,goal)=>null; // summaries below retain actual direct exercise IDs and dose tuples.
const keyFacts=r=>[r.stock,r.estimate,r.volume,r.creditBreach,r.lacksRegion,r.lacksPriority,r.parity];
const aggregate=(acc,block)=>{
 acc.profiles++;acc.slots+=block.slots;acc.changed+=block.changed;
 acc.cold+=block.cold;acc.gainedRegions+=block.gainedRegions;acc.lostRegions+=block.lostRegions;acc.gainedFamilies+=block.gainedFamilies;acc.lostFamilies+=block.lostFamilies;
 acc.newCapBreaches+=block.newCapBreaches;acc.newPerSlotMismatch+=block.newPerSlotMismatch;acc.lostValidity+=block.lostValidity;acc.setsStock+=block.setsStock;acc.setsCandidate+=block.setsCandidate;
 acc.accessoryOnlyStock+=block.accessoryOnlyStock;acc.accessoryOnlyCandidate+=block.accessoryOnlyCandidate;
 return acc;
};
const empty=()=>({profiles:0,slots:0,changed:0,cold:0,gainedRegions:0,lostRegions:0,gainedFamilies:0,lostFamilies:0,newCapBreaches:0,newPerSlotMismatch:0,lostValidity:0,setsStock:0,setsCandidate:0,accessoryOnlyStock:0,accessoryOnlyCandidate:0});
function compare(candidate,file){
 assert.deepEqual(candidate.bad,[]);
 assert.equal(base.results.length,candidate.results.length);
 const totals=empty(),groups={},primaryControls={},detail=[];
 for(let i=0;i<base.results.length;i++){
  const a=base.results[i],b=candidate.results[i];
  assert.deepEqual(a.f,b.f);
  const x={...empty(),slots:a.rows.length,changed:0};
  assert.equal(a.rows.length,b.rows.length);
  const witness=[];
  for(let n=0;n<a.rows.length;n++){
   const ar=a.rows[n],br=b.rows[n],as=ar.stock,bs=br.stock;
   if(br.cold)x.cold++;
   const am=movements(ar),bm=movements(br);
   if(ar.lacksRegion&&!br.lacksRegion)x.gainedRegions++;
   if(!ar.lacksRegion&&br.lacksRegion)x.lostRegions++;
   x.gainedFamilies+=bm.filter(y=>!am.includes(y)).length;x.lostFamilies+=am.filter(y=>!bm.includes(y)).length;
   if(Object.entries(br.creditBreach).some(([m,pair])=>pair.some((n,k)=>n>(ar.creditBreach[m]?.[k]||0)+.001)))x.newCapBreaches++;
   if(ar.parity&&!br.parity)x.newPerSlotMismatch++;
   if(as.valid&&!bs.valid)x.lostValidity++;
   if(!am.length)x.accessoryOnlyStock++;
   if(!bm.length)x.accessoryOnlyCandidate++;
   x.setsStock+=ar.volume;x.setsCandidate+=br.volume;
   if(!same(keyFacts(ar),keyFacts(br))){
    x.changed++;
    witness.push({n,old:ar.stock,new:br.stock,oldVolume:ar.volume,newVolume:br.volume,oldLedger:ar.baselineEffective,newLedger:br.baselineEffective,oldLimit:ar.creditBreach,newLimit:br.creditBreach});
   }
  }
  aggregate(totals,x);
  const goal=[a.f.focus,...a.f.secondary].join('+');
  aggregate(primaryControls[goal]??=empty(),x);
  const kind=[a.f.level,a.f.experience,a.f.freq,a.f.mins,a.f.mat,a.f.drift].join('/');
  aggregate(groups[kind]??=empty(),x);
  if(x.changed)detail.push({profile:a.f,...x,witness});
 }
 return {file,totals,primaryControls,detail,groups};
}
assert.deepEqual(base.bad,[]);
for(const file of others) console.log(JSON.stringify(compare(open(file),file)));
