from pathlib import Path
import sys
p=Path(sys.argv[1]); h=p.read_text()
def change(a,b):
 global h
 assert h.count(a)==1,a
 h=h.replace(a,b)
change("const stamp=strideQaOrdinaryStamp(ordinary,planning,mins),menu={...prescription,trainingChoice:choice,", "const rec=prescription.alternative?.valid&&prescription.alternative.supplemental?prescription.alternative:null;\n const stamp=strideQaOrdinaryStamp(ordinary,planning,mins),menu={...prescription,trainingChoice:null,")
change("shortStamp:prescription.valid?strideQaOrdinaryStamp(prescription,planning,mins):null,", "recoveryStamp:rec?strideQaOrdinaryStamp(rec,planning,mins):null,shortStamp:prescription.valid?strideQaOrdinaryStamp(prescription,planning,mins):null,")
change("(!allowRecovery||['ordinary','ordinary-short'].includes(allowRecovery))", "(!allowRecovery||['ordinary','ordinary-short','ordinary-recovery'].includes(allowRecovery))")
change(" else if(allowRecovery==='ordinary'&&priorityExpectation===stamp)", " else if(allowRecovery==='ordinary-recovery'&&rec&&menu.strideNormalChoice.recoveryStamp===priorityExpectation){prescription=rec;allowRecovery='ordinary-accepted';}\n else if(allowRecovery==='ordinary'&&priorityExpectation===stamp)")
# Invalidate stale confirmation and preserve the ability to choose the newly shown result.
change("}else if(['ordinary','ordinary-short'].includes(allowRecovery))return showLaunchAdvice(prescription,decision);","}else if(['ordinary','ordinary-short','ordinary-recovery'].includes(allowRecovery))return showLaunchAdvice(prescription,decision);")
change("(rec?btn('Suivre le conseil · '+minutes+' min','document.getElementById(\"launchadvice\").remove();start(true)',true)+(spec.confirmedRollingVolume?'':'<small>La séance du programme reste à réaliser.</small>'):'')", """(rec?(ordinary?.recoveryStamp?'<button type="button" data-stride-ordinary-recovery>Faire une récupération · '+minutes+' min</button>':btn('Suivre le conseil · '+minutes+' min','document.getElementById("launchadvice").remove();start(true)',true))+(spec.confirmedRollingVolume?'':'<small>La séance du programme reste à réaliser.</small>'):'')""")
change("const short=dlg.querySelector('[data-stride-ordinary-short]');if(short)short.onclick=()=>{dlg.remove();start('ordinary-short',partialChoice,ordinary.shortStamp);};", "const short=dlg.querySelector('[data-stride-ordinary-short]');if(short)short.onclick=()=>{dlg.remove();start('ordinary-short',partialChoice,ordinary.shortStamp);};const rec=dlg.querySelector('[data-stride-ordinary-recovery]');if(rec)rec.onclick=()=>{dlg.remove();start('ordinary-recovery',partialChoice,ordinary.recoveryStamp);};")
change("if(!prescription.valid||!plan.length){showLaunchAdvice(prescription);return}if(advance&&!prescription.supplemental)", "if(!prescription.valid||!plan.length){showLaunchAdvice(prescription);return}const ordinaryRollback=allowRecovery==='ordinary-accepted'?structuredClone(d):null;if(advance&&!prescription.supplemental)")
change("programTotal:p.total,sessionNumber:p.completed+1,sets};save();show('train')}finally{launchingSession=false}}", """programTotal:p.total,sessionNumber:p.completed+1,sets};
if(ordinaryRollback){
 const item=profiles.items[profileAtStart];
 try{
  if(!item||item.data!==d)throw Error('profile changed');
  localStorage.setItem(profileKey,JSON.stringify(profiles));
 }catch(e){
  d=ordinaryRollback;if(item)item.data=d;
  return showLaunchAdvice({warnings:['Séance non démarrée : le stockage est indisponible ou plein. Ton programme et ton journal sont intacts.']});
 }
 if(profileAtStart==='initial')try{localStorage.setItem(key,JSON.stringify(d));}catch{}
 try{window.StrideBackupPilot?.queue();}catch{}
 try{window.StrideGooglePilot?.queue();}catch{}
}else save();
show('train')}finally{launchingSession=false}}""")
p.write_text(h)
