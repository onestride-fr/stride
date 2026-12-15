(function(root){
'use strict';
// Eligibility is a confidence signal for a movement, not a medical assessment.
function needsTechnique({declaration,attempts,station}) {
 if(!['new','returning'].includes(declaration))return false;
 if(!station||!Array.isArray(attempts)||attempts.length!==2)return true;
 return !attempts.every(a=>{
  const target=a?.target;
  const g=typeof target?.reps==='string'&&/^(\d+)\s*[-–]\s*(\d+)$/.exec(target.reps);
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
const api={needsTechnique};
if(typeof module==="object"&&module.exports)module.exports=api;
else root.OneStrideCoachResistanceExperience=api;

})(typeof globalThis==='object'?globalThis:this);
