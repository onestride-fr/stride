'use strict';
const key=x=>typeof x==='string'&&x===x.trim()&&x.length>0&&x.length<=120;
const num=x=>Number.isSafeInteger(x)&&x>0;
const dose=x=>x&&Number.isInteger(x.sets)&&x.sets>=2&&x.sets<=5&&Number.isInteger(x.rest)&&x.rest>=30&&x.rest<=600&&typeof x.reps==='string'?JSON.stringify([x.sets,x.reps,x.rest]):null;
const clean=x=>!x.partial&&!x.once&&!x.supplemental&&!x.shared&&!x.sharedInviteId&&!x.resumedFrom&&!x.shortened&&!x.stoppedAt&&
 !x.resumeEvents?.length&&!x.skipEvents?.length&&!x.setAdjustments?.length&&!(Array.isArray(x.setOverrideEvents)?x.setOverrideEvents.length:Object.keys(x.setOverrideEvents||{}).length)&&
 Array.isArray(x.logs)&&!x.logs.some(z=>z.feel==='pain'||z.reason==='pain');
const eql=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const station=k=>/^[A-Za-z0-9][A-Za-z0-9 -]{0,31}$/.test(k||'');
const MAX_GAP=28*86400000; // Product confidence window, not a physiological rule.
function createGuideReceiptReader(){
 const proofs=new WeakMap();
 const cueValue=Object.freeze({kind:'same-context-technique',text:'Tu as déjà attesté ce mouvement sur ce poste. Garde une technique maîtrisée ; aucune charge n’est suggérée.'});
 function check(x){
  const rec=x?.strideQaGuideEvidenceV1, k=rec?.exercise;
  if(!rec||rec.v!==1||rec.external!==true||rec.techniqueAttested!==true||!station(rec.station)||!key(k)||
    !x||x.closureKind!=='finished'||!clean(x)||!key(x.programId)||!key(x.gym)||rec.venue!==x.gym||
    !num(x.start)||!num(x.end)||x.end<=x.start||!num(x.sessionNumber)||
    !x.plan?.includes(k)||!x.originalPlan?.includes(k)||!dose(x.originalPrescription?.[k])||
    dose(x.originalPrescription?.[k])!==dose(x.prescription?.[k])||rec.restSeconds!==x.originalPrescription[k].rest)return false;
  const rows=x.logs.filter(z=>z.k===k),expected=x.originalPrescription[k].sets;
  return rows.length===expected&&rows.every((z,i)=>z.gym===x.gym&&z.status==='complete'&&z.setNumber===i+1&&
   Number.isFinite(z.kg)&&z.kg>0&&!z.reason&&!z.durationSeconds&&(!z.loadKind||z.loadKind==='external')&&
   num(z.date)&&z.date>=x.start&&z.date<=x.end&&(!i||z.date>rows[i-1].date));
 }
 function observe({owner,archive,persisted,origin}){
  if(origin!=='native-atomic-closure'||!key(owner)||!check(archive)||!eql(archive,persisted))return false;
  proofs.set(archive,{owner,bytes:JSON.stringify(archive)});
  return true;
 }
 function cue({owner,archive,active,exercise,venue,stationId,loadKind,guard,now}){
  const proof=archive&&proofs.get(archive),r=archive?.strideQaGuideEvidenceV1;
  if(!proof||proof.owner!==owner||proof.bytes!==JSON.stringify(archive)||!active||active.end||active.closureKind||!clean(active)||!check(archive)||
   !guard||guard.medicalClear!==true||guard.inventoryConfirmed!==true||guard.sameStationAttested!==true||guard.stateUnchanged!==true||
   !num(now)||!num(active.start)||now<active.start||active.start<=archive.end||active.start-archive.end>MAX_GAP||
   !num(active.sessionNumber)||active.sessionNumber<=archive.sessionNumber||
   loadKind!=='external'||r.station!==stationId||active.gym!==venue||r.venue!==venue||
   active.programId!==archive.programId||active.plan?.[active.i]!==exercise||exercise!==r.exercise||active.s!==0||active.rest||
   active.logs.some(z=>z.k===exercise)||active.originalPlan?.[active.i]!==exercise||
   dose(active.originalPrescription?.[exercise])!==dose(archive.originalPrescription?.[exercise])||
   dose(active.prescription?.[exercise])!==dose(archive.originalPrescription?.[exercise]))return null;
  return cueValue;
 }
 return Object.freeze({observe,cue});
}
module.exports={createGuideReceiptReader};
