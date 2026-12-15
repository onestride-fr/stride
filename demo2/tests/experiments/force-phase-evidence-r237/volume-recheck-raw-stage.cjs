'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [src,dst]=process.argv.slice(2);let h=fs.readFileSync(src,'utf8');
assert.equal(crypto.createHash('sha256').update(h).digest('hex'),process.argv.includes('--public-fixture')?'87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d':'13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e');
function replace(a,b){assert.equal(h.split(a).length,2,'ambiguous anchor: '+a.slice(0,60));h=h.replace(a,b);}
replace('function coachPrescription(mins,p,now=Date.now(),opts={}){',`function strideConfirmedUpperVolumeLimit(p,kind,now,pool,series,ctx){
 // Diagnostic only: hold duration and confirmed exercises fixed, vary only
 // rolling volume in a private allocation. Never use those rows to train.
 if(!p||p.onceKind||p.trial||p.frequency!==4||p.focus!=='strength'||d.level!=='advanced'||
    !['upperA','upperB'].includes(kind)||strideAtHome()||strideJunior()||!(strideAge()>=18)||
    !d.strideGymConfirmed||d.active||ctx.future||ctx.forceCheck||ctx.chooseTraining||
    ctx.factor!==1||ctx.ready!==1||ctx.tired||ctx.protectRecent||ctx.event!=='none'||
    ctx.external||hardFatigue(now)||strideRecentHealthSignal(now)||
    !coachScreenAllows(d.coachScreen)||(d.coachRestrictions||[]).length||
    (d.movementRestrictions||[]).length||(d.painExcluded||[]).length)return false;
 const keys=pool.filter(k=>!isTimed(k)&&strideCompound(k)&&exercisePresent(k)&&safeAvailable(k));
 if(!keys.length||!keys.some(k=>Object.keys(muscleCredits(k)).some(m=>(series.counts?.[m]||0)>0)))return false;
 const fixed={...series,futurePreview:true,forceCheck:{},extraPool:[],optionalMax:0,chooseTraining:false,maxExercises:keys.length};
 const admitted=counts=>strideSeriesBudget(p,keys,now,{...fixed,counts}).some(r=>r.sets>=2);
 return !admitted(series.counts)&&admitted({});
}
function strideRecheckVolumeBinding(dlg,program,slot,owner){
 const b=dlg.querySelector('[data-stride-recheck-volume]');
 if(!b)return;
 b.addEventListener('click',()=>{
  if(!dlg.open||!dlg.isConnected||d.active||profiles.current!==owner||
     d.program!==program||program.completed!==slot)return;
  dlg.remove();
  strideUpcomingSession(slot);
 });
}
const strideConfirmedVolumeMessage='Le volume déjà enregistré pour ces muscles atteint la limite prévue par le Coach pour ce créneau. La séance du programme reste à faire.';
const strideVolumeRecheckButton='<button type="button" data-stride-recheck-volume>Vérifier à nouveau</button>';
function coachPrescription(mins,p,now=Date.now(),opts={}){`);
replace("warnings=warnings.filter(x=>!x.startsWith('Avant le renforcement, prévois '));warnings.unshift(message);let alternative=",`const volumeProven=reason==='volume_or_time'&&strideConfirmedUpperVolumeLimit(p,kind,now,pool,strideLowerOptions,{
 future:opts.futurePreview,forceCheck:opts.forceCheck,chooseTraining,factor,ready:ready.factor,tired,protectRecent,event:event.stage,external:ext.hard||ext.muscles.size
});if(volumeProven)message=strideConfirmedVolumeMessage;
 warnings=warnings.filter(x=>!x.startsWith('Avant le renforcement, prévois '));warnings.unshift(message);let alternative=`);
replace('return {plan:[],details:{},kind,remaining:mins,warnings,valid:false,reason,alternative}}','return {plan:[],details:{},kind,remaining:mins,warnings,valid:false,reason,alternative,...(volumeProven?{confirmedRollingVolume:true}:{})}}');
replace("+'<small>La séance du programme reste à réaliser.</small>':''", "+(spec.confirmedRollingVolume?'':'<small>La séance du programme reste à réaliser.</small>'):''");
replace("+btn('Vérifier mes objectifs','document.getElementById(\"launchadvice\").remove();goalEditor()')","+(spec.confirmedRollingVolume?strideVolumeRecheckButton:'')+btn('Vérifier mes objectifs','document.getElementById(\"launchadvice\").remove();goalEditor()')");
replace(" if(partialChoice){const b=[...dlg.querySelectorAll('button')]", " if(spec.confirmedRollingVolume&&d.program)strideRecheckVolumeBinding(dlg,d.program,d.program.completed,profiles.current);\n if(partialChoice){const b=[...dlg.querySelectorAll('button')]");
replace(" btn('Fermer','this.closest(\"dialog\").close()');\n if(optional)", " (!future&&spec.confirmedRollingVolume?strideVolumeRecheckButton:'')+btn('Fermer','this.closest(\"dialog\").close()');\n if(!future&&spec.confirmedRollingVolume)strideRecheckVolumeBinding(dlg,current,i,owner);\n if(optional)");
fs.writeFileSync(dst,h);
