const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [base,target]=process.argv.slice(2);let src=fs.readFileSync(base,'utf8');
assert.equal(crypto.createHash('sha256').update(src).digest('hex'),'4585864acae564680296dd2150dd565d80469035f0d1aba4eecc64aa72a582db');
const one=(a,b)=>{assert.equal(src.split(a).length,2,a);src=src.replace(a,b);};
one('function coachPrescription(mins,p,',fs.readFileSync(path.join(__dirname,'advisory.js'),'utf8')+'\nfunction coachPrescription(mins,p,');
one('return {plan,details,kind,remaining,warnings,valid:true}}\nfunction recoveryAlternative','return strideNoticeWithoutDirectTarget(p,{plan,details,kind,remaining,warnings,valid:true},mins,now,opts,factor,ready,event,tired,ext)}\nfunction recoveryAlternative');
one('async function start(allowRecovery=false,partialChoice=null){','async function start(allowRecovery=false,partialChoice=null,priorityExpectation=null){');
one('const choice=strideTrainingChoice(prescription,mins,p);',`if(prescription.priorityAdvisory){
 if(['priority_original','priority_independent'].includes(allowRecovery)&&priorityExpectation!==stridePriorityAdvisoryStamp(prescription))
  return strideShowPriorityAdvisory(prescription,decision);
 if(allowRecovery==='priority_independent'){
  if(!prescription.priorityAdvisory.alternative)return strideShowPriorityAdvisory(prescription,decision);
  prescription=prescription.priorityAdvisory.alternative;
 }else if(allowRecovery!=='priority_original')return strideShowPriorityAdvisory(prescription,decision);
}else if(allowRecovery==='priority_original'||allowRecovery==='priority_independent'){
 return showLaunchAdvice({warnings:['La séance proposée a changé. Vérifie l’aperçu et relance quand tu veux.']});
}
const choice=allowRecovery==='priority_independent'?null:strideTrainingChoice(prescription,mins,p);`);
one('+strideEquipmentPreviewNote(spec)+(spec.homeForecastDay?',`+(spec.priorityAdvisory?'<p data-stride-priority-preview>'+esc(spec.priorityAdvisory.notice)+'</p>':'')+strideEquipmentPreviewNote(spec)+(spec.homeForecastDay?`);
fs.writeFileSync(target,src,{flag:'wx'});

