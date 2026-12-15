const fs=require('fs'),assert=require('assert/strict'),path=require('path'),file=process.argv[2];let h=fs.readFileSync(file,'utf8');
const edit=(a,b)=>{assert.equal(h.split(a).length,2,a);h=h.replace(a,b)};
let oracle=fs.readFileSync(path.join(__dirname,'glute-paired-matrix.js'),'utf8').split("for(const level of")[0];
oracle=oracle+'const processStyle="existing";';
const ui=fs.readFileSync(path.join(__dirname,'glute-launch-local.js'),'utf8');
edit('async function start(allowRecovery=false,partialChoice=null,priorityExpectation=null,jointRequest=null){','async function start(allowRecovery=false,partialChoice=null,priorityExpectation=null,jointRequest=null,gluteRequest=null){');
edit('let prescription=jointRequest?strideJointAdmission("launch",mins,planning,Date.now(),{},jointRequest):coachPrescription(mins,planning);',
'let prescription=gluteRequest?strideQaConsumeGlute(gluteRequest,mins,planning):jointRequest?strideJointAdmission("launch",mins,planning,Date.now(),{},jointRequest):coachPrescription(mins,planning); if(gluteRequest&&!prescription){gluteRequest.status.textContent="L’aperçu n’est plus applicable. La séance habituelle reste accessible.";gluteRequest.button.hidden=true;return;} if(gluteRequest)gluteRequest.dlg.close();');
edit("if(!future)strideJointAdmission.bind(dlg);","if(!future){strideJointAdmission.bind(dlg);strideQaGlutePreview(dlg,target);}");
edit('bootProfile();syncGyms();','const strideQaGluteScope=(()=>{'+oracle+'\n'+ui+'\n})();const {open:strideQaGlutePreview,take:strideQaConsumeGlute}=strideQaGluteScope;\nbootProfile();syncGyms();');
fs.writeFileSync(file,h);