(function(root){
'use strict';
// Eligibility is a confidence signal for a movement, not a medical assessment.
function needsTechnique({declaration,attempts,station,perSide=false}) {
 if(!['new','returning'].includes(declaration))return false;
 if(!station||!Array.isArray(attempts)||attempts.length!==2)return true;
 return !attempts.every(a=>{
  const target=a?.target;
  const g=typeof target?.reps==='string'&&/^(\d+)\s*[-–]\s*(\d+)(\s+par c[oô]t[eé])?$/.exec(target.reps);
  if(!g||!!g[3]!==perSide)return false;
  if(!a||a.gym!==station||a.interrupted||a.hard||a.replaced||
   !['easy','normal'].includes(a.difficulty)||!g||Number(g[1])<5||Number(g[2])>15||
   !Number.isInteger(target.sets)||target.sets<2||target.sets>4||
   !Array.isArray(a.logs)||a.logs.length!==target.sets)return false;
  return a.logs.every((z,i)=>z&&z.gym===station&&z.status==='complete'&&z.setNumber===i+1&&
   ['easy','normal'].includes(z.feel)&&!z.durationSeconds&&
   Number.isInteger(z.reps)&&z.reps>=Number(g[1])&&z.reps<=Number(g[2])&&
   Number.isFinite(z.kg)&&z.kg>=0);
 });
}
// Initial dose only. General fitness, sports frequency and sex are deliberately
// not inputs. Verified material, baseline technique evidence and session intent
// are resolved by the caller before it enters this pure policy.
const supportedRepere=new Set(['press','row','leg','lat','shoulder','hip']);
const coordinationRepere=new Set(['dbpress','barbench','dbshoulder','kbgoblet','kbdead']);
const unilateralRepere=new Set(['dbrow','cableone','stepup']);
function unilateralLearningKey(key){return unilateralRepere.has(key)}
function initialGymDose({key,base,experience,technique,eligible=false,seriesPreference=''}) {
 if(!eligible||technique!=='intro'||!['new','returning'].includes(experience)||
    !Number.isInteger(base?.desired)||base.desired<1||!Number.isFinite(base.rest)||base.rest<0||
    !['6–8','8–10','8–12','8–10 par côté'].includes(base.reps))return null;
 const unilateral=unilateralLearningKey(key);
 if(unilateral!==(base.reps==='8–10 par côté'))return null;
 const coordination=coordinationRepere.has(key)||unilateral;
 if(!coordination&&!supportedRepere.has(key))return null;
 // Familiarizing with a supported station doesn't alone force two sets.
 // The existing time/volume checks and explicit series preference still rule.
 // A preference for three preserves the allocated work; it never creates
 // a series, raises the dose cap, or overrides a part of the safety check.
 const desired=coordination&&!(unilateral&&seriesPreference==='three')?Math.min(base.desired,2):base.desired;
 const reps=unilateral?base.reps:'8–10';
 // Never pay for the learning pause by dropping another exercise or shortening
 // the prescribed recovery. Only spend unallocated minutes after allocation.
 const restIfRoom=coordination&&base.rest<120?120:base.rest;
 return {desired,reps,restIfRoom};
}
const api={needsTechnique,initialGymDose,unilateralLearningKey};
if(typeof module==="object"&&module.exports)module.exports=api;
else root.OneStrideCoachResistanceExperience=api;

})(typeof globalThis==='object'?globalThis:this);
