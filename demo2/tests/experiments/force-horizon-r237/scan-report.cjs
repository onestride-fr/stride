'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const groups=Object.freeze({
 push:new Set(['press','dbpress','incline','cablepress','bench','smithpress']),
 horizontal:new Set(['row','dbrow','lowrow','cablelowrow']),
 vertical:new Set(['lat','cablelatbar','cablelatrope','pulley','pullup','assistpull']),
 knee:new Set(['leg','hack','belt','squat','squatbar','dbsquat','kbgoblet','smithsquat']),
 hip:new Set(['hip','glutebridge','dead','rdl','barbellrdl'])
});
function patterns(summary){
 return Object.fromEntries(Object.entries(groups).map(([pattern,keys])=>[pattern,summary.anchorKeys.some(k=>keys.has(k))]));
}
function flags(row){
 const p=patterns(row.summary);
 return {p,
  accessoryOnly:row.summary.valid&&!row.summary.supplemental&&!row.summary.keys.some(k=>Object.hasOwn(row.summary.map,k)),
  noStrengthAnchor:row.summary.valid&&!row.summary.supplemental&&row.summary.anchorKeys.length===0,
  noKneeA:row.summary.kind==='fullA'&&!p.knee,noHipB:row.summary.kind==='fullB'&&!p.hip,
  unprotected:!row.parity||!row.summary.allowed||!row.summary.unique,
  currentVolumeOver:Object.fromEntries(Object.entries(row.summary.caps).filter(([,x])=>x.slot>0&&x.incoming+x.slot>x.cap+0.01))
 };
}
const permitted=(f,row)=>f.drift==='none'&&row.summary.valid&&!row.summary.supplemental&&[30,45,60].includes(f.mins);
const caseKey=r=>JSON.stringify([r.f.days,r.f.mins,r.f.level,r.f.secondary,r.f.drift]);
function compare(control,candidate){
 assert.equal(control.results.length,new Set(control.results.map(caseKey)).size,'Control duplicate fixture key');
 const baseBy=new Map(control.results.map(r=>[caseKey(r),r]));
 const adverse=[],variableInput=[],notices=[];
 for(const test of candidate.results){
  const before=baseBy.get(caseKey(test));assert(before,'Unknown fixture');
  for(const [j,row] of test.rows.entries()){
   const ref=before.rows[j];assert.equal(row.n,ref.n);
   if(row.historyKey!==ref.historyKey||row.at!==ref.at||row.i!==ref.i||!row.historyKey){variableInput.push([test.f.id,row.n]);continue;}
   const a=flags(ref),b=flags(row), key=[test.f.id,row.n,{at:row.at,history:row.historyKey}];
   if((ref.parity&&!row.parity)||!row.summary.allowed||!row.summary.unique||row.summary.minutes>test.f.mins+.001)
    adverse.push([...key,'technical-invariant']);
   if(!permitted(test.f,ref))continue;
   if(ref.summary.valid&&!row.summary.valid)adverse.push([...key,'blocked-a-feasible-stock-session']);
   if(!a.accessoryOnly&&b.accessoryOnly)adverse.push([...key,'attempt-lost-all-compounds']);
   if(!a.noStrengthAnchor&&b.noStrengthAnchor)adverse.push([...key,'attempt-lost-all-strength-anchors']);
   const lost=Object.keys(a.p).filter(k=>a.p[k]&&!b.p[k]);
   if(lost.length)notices.push([...key,'established-anchor-family-no-longer-prescribed',lost,!!row.summary.explained]);
   const newOver=Object.keys(b.currentVolumeOver).filter(k=>!a.currentVolumeOver[k]);
   if(newOver.length)notices.push([...key,'new-effective-weekly-credit-overage',newOver]);
  }
 }
 return {compared: candidate.results.reduce((n,r)=>n+r.rows.length,0)-variableInput.length,variableInput,adverse,notices};
}
function summary(report){
 const all=report.results.flatMap(r=>r.rows.map(x=>({r,x,flags:flags(x)})));
 const vulnerable=all.filter(({x,flags})=>x.n>=12&&x.summary.kind==='fullB'&&(flags.accessoryOnly||flags.noStrengthAnchor));
 const futureChanges=[];
 for(const r of report.results)for(const x of r.rows)for(const [offset,projected] of x.rollAhead.entries()){
  const observed=r.rows.slice(x.n+1).find(r=>r.i===x.i+offset+1);
  if(!observed)continue;
  const a=patterns(projected), b=patterns(observed.summary);
  if(JSON.stringify(a)!==JSON.stringify(b))futureChanges.push({id:r.f.id,at:x.n,to:observed.n,from:a,then:b});
 }
 const byBudget=Object.fromEntries([30,45,60].map(mins=>{
  const rows=all.filter(z=>z.r.f.mins===mins&&z.x.n>=12&&z.x.summary.kind==='fullB');
  return [mins,{slots:rows.length,accessoryOnly:rows.filter(z=>z.flags.accessoryOnly).length,
  noStrengthAnchor:rows.filter(z=>z.flags.noStrengthAnchor).length,noHipB:rows.filter(z=>z.flags.noHipB).length,
  constrained:rows.filter(z=>z.r.f.drift!=='none'||!z.x.summary.valid||z.x.summary.supplemental).length}];
 }));
 return {sha:report.version,trajectories:report.results.length,slots:all.length,scopes:byBudget,
  initiatedPrograms:report.results.filter(r=>r.final>0).length,
  completedProgram:report.results.filter(r=>r.final===24).length,
  currentParityMismatches:all.filter(z=>!z.x.parity).length,violations:report.violations,
  mismatchedFutureFamilyCount:futureChanges.length, // do not treat as regressions across changed context
  distinctFutureWarnings:futureChanges.slice(0,8),
  vulnerable:vulnerable.slice(0,24).map(({r,x,flags})=>({f:r.f,n:x.n,i:x.i,at:x.at,kind:x.summary.kind,
   plan:x.summary.keys,heavies:x.summary.anchorKeys,note:x.summary.note,accessoryOnly:flags.accessoryOnly}))};
}
if(require.main===module){
 const a=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 if(process.argv[3]==='--self-test'){
  const c=structuredClone(a);assert.deepEqual(compare(a,c).adverse,[]);
  const target=c.results.find(r=>r.f.mins===45&&r.f.drift==='none'&&r.f.level==='advanced'&&!r.f.secondary.length);
  const x=target.rows.find(z=>z.n>=12&&z.summary.kind==='fullB'&&patterns(z.summary).hip);
  assert(x);x.summary.keys=['bike','tri','pec'];x.summary.map={};x.summary.anchorKeys=[];
  const altered=compare(a,c);
  assert(altered.adverse.some(e=>e.at(-1)==='attempt-lost-all-compounds'));
  assert(altered.adverse.some(e=>e.at(-1)==='attempt-lost-all-strength-anchors'));
  const placebo=compare(a,structuredClone(a));assert.equal(placebo.variableInput.length,0);
  console.log(JSON.stringify({placebo:placebo.compared,falsified:altered.adverse.filter(e=>e[0]===target.f.id&&e[1]===x.n)},null,2));
 }else if(process.argv[3]){
  const b=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
  console.log(JSON.stringify({control:summary(a),candidate:summary(b),diff:compare(a,b)},null,2));
 }else console.log(JSON.stringify(summary(a),null,2));
}
module.exports={patterns,flags,compare,summary};

