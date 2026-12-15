'use strict';
const fs=require('node:fs'),path=require('node:path');
const [, , src, dest]=process.argv;
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/'))
 throw Error('Run only against a copy under candidate/');
let html=fs.readFileSync(src,'utf8');
if(!html.includes("const strideCoachRevision='0.3.123';"))throw Error('Use the verified Demo r229 source');
const insert=fs.readFileSync(path.join(__dirname,'lower-complement.cjs'),'utf8');
const mark='function strideGymLocalConsolidation(p,opts,now,plan,details,kind){';
if(html.split(mark).length!==2)throw Error('Missing local helper anchor');
const wrapper=`
const strideHypertrophyLowerComplement=(()=>{
 const module={exports:{}};
 ${insert}
 return module.exports;
})();
function strideLowerComplementScope(p,kind,now,opts,factor,tired,ext,ready,event){
 if(kind!=='lowerB'||p.focus!=='muscle'||p.frequency!==4||p.trial||p.onceKind||strideAtHome()||strideJunior()||
    !(strideAge()>=18)||!['advanced','regular'].includes(d.level)||!d.strideGymConfirmed||d.active||
    strideProgramLayout(p)||opts.futurePreview||opts.forceCheck||opts.chooseTraining||factor!==1||tired||
    ext.hard||ext.muscles.size||ready.factor!==1||event.factor!==1||hardFatigue(now)||strideRecentHealthSignal(now)||
    !coachScreenAllows(d.coachScreen)||(d.painExcluded||[]).length||(d.coachRestrictions||[]).length||
    (d.movementRestrictions||[]).length||(p.secondary||[]).some(x=>!['balanced','muscle','maintenance'].includes(x)))return null;
 const cycle=Math.floor(p.completed/p.frequency)*p.frequency;
 const kinds=weekKinds(p),a=kinds.indexOf('lowerA');
 return cycle>=p.frequency&&a>=0&&a<p.completed-cycle?cycle+a+1:null;
}
`;
const from=html.indexOf('function coachPrescription(');
const start=html.indexOf('for(const row of strideSeriesBudget(p,pool,now,{counts,recent,factor',from);
const end=html.indexOf('})){',start);
if(from<0||start<0||end<0)throw Error('Allocator anchor changed');
const allocationArgs=html.slice(start+'for(const row of strideSeriesBudget(p,pool,now,'.length,end+1);
const patch=`const strideLowerOptions=${allocationArgs};
const allocateStrideLower=order=>strideSeriesBudget(p,order,now,strideLowerOptions);
let strideLowerRows=allocateStrideLower(pool);
const strideLowerReference=strideLowerComplementScope(p,kind,now,opts,factor,tired,ext,ready,event);
if(strideLowerReference){
 const complement=strideHypertrophyLowerComplement.chooseComplement({history:d.history,programId:p.id,sessionNumber:strideLowerReference,venue:gymName(),now,
  since:Math.max(Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0),health:strideHistoryHealthSignal,
  baseline:strideLowerRows,pool,allocate:allocateStrideLower,allowed:k=>exercisePresent(k)&&safeAvailable(k)});
 if(complement){
  strideLowerRows=complement.rows;
  warnings.push('Deuxième séance jambes : un exercice complète le travail de la première séance sans ajouter de séries.');
 }
}
for(const row of strideLowerRows){`;
html=html.slice(0,start)+patch+html.slice(end+4);
html=html.replace(mark,wrapper+mark);
fs.writeFileSync(dest,html);
