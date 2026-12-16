'use strict';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function normalize(r){
  if (!Array.isArray(r.plan)||new Set(r.plan).size!==r.plan.length||!r.muscles||!r.setRepsRest) throw Error('Invalid capture');
  const ids=r.plan.filter(id=>{
    if(!Object.hasOwn(r.muscles,id)) throw Error('Missing muscle metadata: '+id);
    return r.muscles[id]!==null;
  });
  const volume={};
  if(!ids.length) throw Error('Empty resistance session');
  for(const id of ids){
    const p=r.setRepsRest[id], m=r.muscles[id];
    if(!Array.isArray(p)||p.length!==3||!Number.isInteger(p[0])||p[0]<1||!m) throw Error('Missing prescription: '+id);
    volume[m]=(volume[m]||0)+p[0];
  }
  return {ids,anchor:ids[0],rx:[...ids].sort().map(id=>[id,r.setRepsRest[id]]),volume};
}
function pair(a,b){
  const added=b.ids.filter(id=>!a.ids.includes(id)), removed=a.ids.filter(id=>!b.ids.includes(id));
  return {added,removed,sameOrder:eq(a.ids,b.ids),sameMembership:!added.length&&!removed.length,samePrescription:eq(a.rx,b.rx),sameFirstMovement:a.anchor===b.anchor,kind:!added.length&&!removed.length?'same-membership':!added.length?'removal-only':!removed.length?'addition-only':a.ids.length===b.ids.length?'equal-count-substitution':'mixed'};
}
function analyze(cohorts){
  const normalized={}; const summary={};
  for(const [name,rows] of Object.entries(cohorts)){
    if(rows.length!==15||rows.some((r,i)=>r.n!==i+1)) throw Error('Expected 5 weeks, exactly 3 ordered sessions each');
    const ns=normalized[name]=rows.map(normalize);
    const pairs=ns.slice(3).map((b,i)=>({from:i+1,to:i+4,...pair(ns[i],b)}));
    const slots=[0,1,2].map(slot=>ns.filter((_,i)=>i%3===slot).map(r=>r.anchor));
    const weekly=Array.from({length:5},(_,w)=>{const v={};for(const r of ns.slice(w*3,w*3+3))for(const [k,n] of Object.entries(r.volume))v[k]=(v[k]||0)+n;return v});
    summary[name]={pairs:pairs.length,identicalOrder:pairs.filter(p=>p.sameOrder).length,identicalMembership:pairs.filter(p=>p.sameMembership).length,identicalPrescription:pairs.filter(p=>p.samePrescription).length,stableFirstMovements:pairs.filter(p=>p.sameFirstMovement).length,uniqueExercises:new Set(ns.flatMap(r=>r.ids)).size,matchPreviewCount:rows.filter(r=>r.samePrescription===true).length,slots,weekly,pairsDetail:pairs};
  }
  if(!normalized.stock) throw Error('Missing baseline');
  const differences={}; 
  for(const [key,ns] of Object.entries(normalized)) if(key!=='stock') differences[key]=ns.map((r,i)=>({session:i+1,...pair(normalized.stock[i],r)})).filter(p=>!p.sameOrder||!p.samePrescription);
  return {summary,differences};
}
if(typeof module!=='undefined') module.exports={normalize,pair,analyze};
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module) process.stdout.write(JSON.stringify(analyze(require('./capture.json')),null,2)+'\n');
