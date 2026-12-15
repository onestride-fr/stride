const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),hash=require("node:crypto");
const file=path.join(process.argv[2],"index.html");
let h=fs.readFileSync(file,"utf8");
assert.equal(hash.createHash("sha256").update(h).digest("hex"),"53a2a860fd3a078ea0996c1ca1527c78611a59ac3b530ce30694dd6486fe3634");
const edit=(a,b)=>{assert.equal(h.split(a).length,2,a);h=h.replace(a,b)};
edit("async function start(allowRecovery=false,partialChoice=null,priorityExpectation=null){","async function start(allowRecovery=false,partialChoice=null,priorityExpectation=null,jointRequest=null){");
edit(' let prescription=strideJointAdmission("launch",mins,planning,Date.now(),{});',` let prescription=jointRequest?strideJointAdmission("launch",mins,planning,Date.now(),{},jointRequest):coachPrescription(mins,planning);
 if(jointRequest){
  if(!prescription){jointRequest.btn.hidden=true;jointRequest.status.textContent="Le contexte a changé. Ferme puis rouvre l’aperçu pour voir la séance à jour.";return;}
  jointRequest.dlg.close();
 }
`);
edit(' let ticket=null;', ' let ticket=null;');
edit('return function(kind,mins,p,at,opts){','function evaluate(kind,mins,p,at,opts,request){');
edit('const ordinary=()=>coachPrescription(mins,p,at,opts);','const ordinary=()=>kind==="launch"?null:coachPrescription(mins,p,at,opts);');
edit('const saved=ticket;ticket=null;', 'const saved=ticket;ticket=null;');
edit('if(saved?.stamp!==stamp)return ordinary();','if(!request?.dlg?.open||saved?.request!==request||saved?.stamp!==stamp)return ordinary();');
edit('const fresh=ordinary();','const fresh=coachPrescription(mins,p,at,opts);');
edit('if(JSON.stringify(fresh)!==saved.control)return fresh;','if(JSON.stringify(fresh)!==saved.control)return null;');
edit('if(!changed||!control.valid||JSON.stringify','if(!changed||!control.valid||control.priorityAdvisory||results.win.all[0]?.priorityAdvisory||strideTrainingChoice(control,mins,p)||strideTrainingChoice(results.win.all[0],mins,p)||JSON.stringify');
edit('ticket={stamp,control:JSON.stringify(control),spec:proposal};','ticket={stamp,control:JSON.stringify(control),spec:proposal,request:null};');
edit('return proposal;\n };\n})();',`return proposal;
 }
 evaluate.cancel=()=>{ticket=null;};
 evaluate.bind=(dlg)=>{
  if(!ticket||ticket.request)return;
  const status=document.createElement("p");
  status.setAttribute("role","status");
  status.dataset.strideJointStatus="";
  status.textContent="Cette séance rééquilibre le travail sur la semaine. Tu peux démarrer avec les exercices affichés.";
  const btn=document.createElement("button");
  btn.type="button";btn.className="primary";btn.dataset.strideJointStart="";
  btn.textContent="Démarrer cette séance";
  const request={dlg,status,btn}; ticket.request=request;
  btn.onclick=()=>{if(dlg.open&&ticket?.request===request)void start(false,null,null,request);};
  dlg.addEventListener("close",()=>{if(ticket?.request===request)ticket=null;},{once:true});
  dlg.insertBefore(status,dlg.lastElementChild);
  dlg.insertBefore(btn,dlg.lastElementChild);
 };
 return evaluate;
})();`);
edit('function strideUpcomingSession(i=d.program?.completed){','function strideUpcomingSession(i=d.program?.completed){\n strideJointAdmission.cancel();');
edit('function stridePreviewPreparedOnce(){','function stridePreviewPreparedOnce(){\n strideJointAdmission.cancel();');
edit("if(optional)dlg.querySelector('[data-stride-pass-recovery]').addEventListener('click',()=>{if(dlg.isConnected)stridePassRecovery(current,i,owner);});",
 "if(optional)dlg.querySelector('[data-stride-pass-recovery]').addEventListener('click',()=>{if(dlg.isConnected)stridePassRecovery(current,i,owner);});\n if(!future)strideJointAdmission.bind(dlg);");
fs.writeFileSync(file,h);
