'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [src,output,mode='missing']=process.argv.slice(2),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert(mode==='missing');
let h=fs.readFileSync(src,'utf8');
assert.equal(sha(h),'161db908beba0b7b485ff272edf6d821a4b34f11213e9c8e66b5f18c7428a5da');
const edit=(a,b)=>{assert.equal(h.split(a).length,2,a);h=h.replace(a,b);};
edit("p.gym!==gymName()||d.strideGymConfirmed!==true||gyms[gymName()]?.archived||d.strideSeriesPreference||","(p.gym&&p.gym!==gymName())||d.strideGymConfirmed!==true||gyms[gymName()]?.archived||d.strideSeriesPreference||");
edit("'qa-anchor-first-1'","'qa-anchor-first-2-"+mode+"'");
const choose='function strideQaAnchoredChoice(p,now,kind,pool,baseline,opts){';
edit(choose,`function strideQaGoalDirectSetCounts(rows){
 const out={};
 for(const row of rows){
  if(isTimed(row.k))continue;
  const muscle=muscleFor(row.k);
  if(muscle&&row.sets>0)out[muscle]=(out[muscle]||0)+row.sets;
 }
 return out;
}
function strideQaGoalCreditCounts(rows){
 const out={};
 for(const row of rows)if(!isTimed(row.k))
  for(const [m,v] of Object.entries(muscleCredits(row.k)))out[m]=(out[m]||0)+row.sets*v;
 return out;
}
function strideQaAnchorKeepsIntent(p,baseline,rows){
 const before=strideQaGoalDirectSetCounts(baseline),after=strideQaGoalDirectSetCounts(rows);
 const goals=[p.focus,...(p.secondary||[])];
 const explicit=new Set(goals.flatMap(k=>goalMuscles[k]||[]));
 if([...explicit].some(m=>(after[m]||0)<(before[m]||0)))return false;
 // Overall reinforcement requires complementary regions, not perpetuating every isolation.
 if(goals.some(k=>['balanced','muscle','maintenance'].includes(k))){
  const regional=[['chest','shoulders','triceps'],['back','biceps'],['glutes','quads','hamstrings','calves','adductors'],['core']];
  if(regional.some(group=>group.some(m=>before[m]>0)&&!group.some(m=>after[m]>0)))return false;
 }
 ${mode==='neutral'?`// Conservative rolling-ledger control: do not consume more credit than ordinary programming.
 const debit=strideQaGoalCreditCounts(baseline),next=strideQaGoalCreditCounts(rows);
 if(Object.keys(next).some(m=>next[m]>(debit[m]||0)+1e-9))return false;`:''}
 return true;
}
`+choose);
const old='const named=strideQaIntentAnchors(p,kind,pool),anchor=named[0];';
edit(old,`const primary=goalMuscles[p.focus]||[];
 const named=strideQaIntentAnchors(p,kind,pool),anchor=named.find(k=>!primary.length||primary.includes(muscleFor(k)));`);
edit(" return {rows,anchor};"," if((strideQaGoalDirectSetCounts(baseline)[muscleFor(anchor)]||0)>0||!strideQaAnchorKeepsIntent(p,baseline,rows))return null;\n return {rows,anchor};");
fs.writeFileSync(output,h);console.log(mode,sha(h));
