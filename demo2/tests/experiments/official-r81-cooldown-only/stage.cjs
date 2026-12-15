'use strict';
const fs=require('node:fs');
const helpers=String.raw`
function strideCoolDownSkipped(a){
 return Boolean(a?.skipEvents?.some(z=>z.k==='strideCool'&&z.reason==='optional_phase')||
  a?.logs?.some(z=>z.k==='strideCool'&&z.reason==='optional_phase'));
}
function stridePassCoolDown(a){
 const k=a?.plan?.[a.i];
 if(!a||d.active!==a||a.partial||a.rest>0||k!=='strideCool')return false;
 if(document.getElementById('feel')?.value==='pain'){log();return false}
 if(!coachScreenAllows(d.coachScreen)||readinessState().level==='stop'||!safeAvailable(k)||
    a.logs.some(z=>z.feel==='pain'||z.reason==='pain'||z.reason==='restriction')||
    a.skipEvents?.some(z=>['pain','restriction'].includes(z.reason))){render();return false}
 const at=Date.now();
 captureInterruptedTimer(a,'optional_phase',at);
 a.skipEvents??=[];a.skipEvents.push({k,reason:'optional_phase',date:at,completed:0});
 a.i++;a.s=0;resumeDeferred(a);save();render();return true;
}
function strideCoolDownMainWork(a,plan=a.plan){
 if(!strideCoolDownSkipped(a))return true;
 const required=new Set(plan.filter(k=>k!=='strideWarm'&&k!=='strideCool'));
 if(!required.size)return false;
 const journal=journalExercises(a);
 return [...required].every(k=>journal.some(row=>row.k===k&&row.status==='complete'));
}
`;
function unique(s,a,b){
 if(!a||s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw new Error('Anchor must be unique: '+a.slice(0,100));
 return s.replace(a,()=>b);
}
function patch(s){
 // Adapt only cooldown; warmup and ordinary actions keep existing behaviour.
 const anchor='function resumeDeferred(a){';
 s=unique(s,anchor,helpers+anchor);
 const redirect="function skip(reason){if(reason==='occupied')";
 s=unique(s,redirect,"function skip(reason){if(reason==='abandon'&&d.active?.plan?.[d.active?.i]==='strideCool')return stridePassCoolDown(d.active);if(reason==='occupied')");
 const locate='let complete=!a.partial&&!a.shortened&&a.logs.length>0&&a.i>=a.plan.length&&!(a.skips||[]).length';
 s=unique(s,locate,locate.replace('&&!(a.skips','&&strideCoolDownMainWork(a)&&!(a.skips'));
 const eligibility="return !!a&&a===d.active&&a.i>=a.plan.length&&!a.partial&&!";
 s=unique(s,eligibility,"return !!a&&a===d.active&&a.i>=a.plan.length&&!a.partial&&strideCoolDownMainWork(a)&&!");
 const bonus='return a.strideBonusBaseComplete===true&&Number.isInteger(a.strideBonusBase)&&a.strideBonusBase>0&&a.i>=a.strideBonusBase&&';
 s=unique(s,bonus,bonus+"strideCoolDownMainWork(a,a.plan.slice(0,a.strideBonusBase))&&");
 const journalLabel="pain:'Douleur / inconfort',abandon:'Exercice passé ou abandonné'";
 s=unique(s,journalLabel,journalLabel.replace("abandon:","optional_phase:'Retour au calme passé (facultatif)',abandon:"));
 const explicit="['abandon','absent','not_found','still_occupied','replacement','venue_adaptation','duration_reduced'].includes(z.reason)";
 s=unique(s,explicit,explicit.replace("'abandon',","'abandon','optional_phase',"));
 const button="+button('Passer','skip','strideOpenExerciseOptions()')+'</div>';";
 s=unique(s,button,"+button(k==='strideCool'?'Passer cette phase':'Passer','skip',k==='strideCool'?'stridePassCoolDown(d.active)':'strideOpenExerciseOptions()')+'</div>';");
 return s;
}

const R81='458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9';
const sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
function exactR81(s){if(sha(s)!==R81)throw Error('Use exact published r81 base HTML, never Demo or an older rehearsal');return s;}
function stage(s){return patch(exactR81(s));}
module.exports={patch:stage,exactR81};
if(require.main===module){
 const [src,dest]=process.argv.slice(2);
 if(!src||!dest||fs.existsSync(dest))throw new Error('Usage: node stage.cjs source.html new-output.html (no overwrite)');
 const result=stage(fs.readFileSync(src,'utf8'));
 fs.writeFileSync(dest,result,{flag:'wx'});
 console.log(sha(result));
}
