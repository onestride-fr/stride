from pathlib import Path
import sys
file=Path(sys.argv[1]); s=file.read_text()
def one(x,y):
 global s
 if s.count(x)!=1:raise ValueError(x)
 s=s.replace(x,y)
start=s.index('function strideCommitRecoveryEdit('); end=s.index('\nfunction strideRestInsertSlots',start)
s=s[:start]+"""const strideRecoveryWriteIssues=new WeakMap();
function strideRecoveryWriteMessage(reason){
 return reason==='conflict'?'La séance a été modifiée dans un autre onglet ou une autre fenêtre. Recharge pour retrouver la séance à jour.':
  'Le stockage est indisponible ou plein. La séance est inchangée ; libère de la place et réessaie.';
}
function strideRecoveryWriteStatus(a){
 const el=document.querySelector('[data-stride-recovery-write-status]'),reason=strideRecoveryWriteIssues.get(a);
 if(el){el.hidden=!reason;el.textContent=reason?strideRecoveryWriteMessage(reason):'';}
}
function strideCommitRecoveryEdit(a,mutate,issue={}){
 const owner=profiles.current,item=profiles.items[owner];
 if(page!=='train'||a!==d.active||!item||item.data!==d)return false;
 function failed(reason){issue.reason=reason;strideRecoveryWriteIssues.set(a,reason);strideRecoveryWriteStatus(a);return false}
 let draft;
 try{
  const disk=JSON.parse(localStorage.getItem(profileKey)||'null');
  if(!disk||JSON.stringify(disk)!==JSON.stringify(profiles))return failed('conflict');
  draft=structuredClone(a);mutate(draft);
  localStorage.setItem(profileKey,JSON.stringify({...disk,items:{...disk.items,[owner]:{...item,data:{...d,active:draft}}}}));
 }catch{return failed('storage');}
 strideRecoveryWriteIssues.delete(a);
 // Keep the active reference used by the timer; apply only after durable storage.
 for(const k of Object.keys(a))if(!Object.hasOwn(draft,k))delete a[k];
 Object.assign(a,draft);
 try{window.StrideBackupPilot?.queue();}catch{}
 try{window.StrideGooglePilot?.queue();}catch{}
 if(owner==='initial')try{localStorage.setItem(key,JSON.stringify(d));}catch{}
 return true;
}
"""+s[end:]
one("function strideApplyRestInsert(a,candidates,now=Date.now()){","function strideApplyRestInsert(a,candidates,now=Date.now(),issue={}){")
one("  delete draft.busyUndo;\n });\n}\nfunction strideOpenRestInsert(trigger){","  delete draft.busyUndo;\n },issue);\n}\nfunction strideOpenRestInsert(trigger){")
one("  if(strideApplyRestInsert(a,selected)){done=true;changed();dlg.close();return;}\n  rows=strideRestProgramCandidates(a);",
"""  const issue={};
  if(strideApplyRestInsert(a,selected,Date.now(),issue)){done=true;changed();dlg.close();return;}
  if(issue.reason){
   status.textContent=strideRecoveryWriteMessage(issue.reason);
   if(issue.reason==='conflict'){done=true;confirm.disabled=true;for(const b of boxes())b.disabled=true;}
   return;
  }
  rows=strideRestProgramCandidates(a);""")
one("function strideRenderRestSetChoice(){\n save();render();","function strideRenderRestSetChoice(){\n render();")
one(" if(strideSelectedRestExtra(a,c)){delete a.restSetChoice;strideRenderRestSetChoice();return;}",
""" if(strideSelectedRestExtra(a,c)){
  if(strideCommitRecoveryEdit(a,draft=>{delete draft.restSetChoice;}))strideRenderRestSetChoice();
  return;
 }""")
one(" a.restSetChoice={i,k,next,completed,until,warnings:advice.warnings};\n strideRenderRestSetChoice();",
""" if(strideCommitRecoveryEdit(a,draft=>{draft.restSetChoice={i,k,next,completed,until,warnings:advice.warnings};}))
  strideRenderRestSetChoice();""")
start=s.index('function strideFinishExerciseRest('); end=s.index('\nfunction strideFinalExtraContext',start)
s=s[:start]+"""function strideFinishExerciseRest(a,repaint=true,automatic=false){
 if(!a||d.active!==a||a.partial||!a.rest)return false;
 if(automatic&&strideRecoveryWriteIssues.has(a))return false;
 const now=Date.now(),c=strideRestExtraSetContext(a,now,true),choice=strideSelectedRestExtra(a,c);
 const blocked=choice&&strideRestExtraAdvice(c,now).blocked;
 if(!strideCommitRecoveryEdit(a,draft=>{
  delete draft.restSetChoice;draft.rest=0;
  if(choice&&!blocked){
   if(!c.within&&draft.s>0){draft.pendingSets??={};draft.pendingSets[c.next]=draft.s;}
   draft.i=c.i;draft.s=c.completed;
   strideRecordSetAdjustment(draft,c.k,c.dose,c.target,now,Array.isArray(choice.warnings)?choice.warnings:[]);
  }
 }))return false;
 if(repaint)render();
 return true;
}
"""+s[end:]
one("if(a.rest>0&&a.rest<=Date.now()&&!waitAfterRest)strideFinishExerciseRest(a,false);if(a.rest>0&&(waitAfterRest||a.rest>Date.now())){",
    "if(a.rest>0&&a.rest<=Date.now()&&!waitAfterRest)strideFinishExerciseRest(a,false,true);if(a.rest>0){")
one("'+strideRestNextMarkup(extraView,extra&&extra.i!==a.i?extra.completed+1:0)+'<div class=\"stride-pause-actions\">",
    "'+strideRestNextMarkup(extraView,extra&&extra.i!==a.i?extra.completed+1:0)+'<p role=\"status\" data-stride-recovery-write-status hidden></p><div class=\"stride-pause-actions\">")
one("if(n<=0){if(!waitAfterRest){strideFinishExerciseRest(a);return}clearInterval(tick);clock.textContent='00:00';",
    "if(n<=0){clearInterval(tick);if(!waitAfterRest&&strideFinishExerciseRest(a,true,true))return;clock.textContent='00:00';")
one("tick=setInterval(update,200);update();return}let k=a.","tick=setInterval(update,200);strideRecoveryWriteStatus(a);update();return}let k=a.")
one("clearInterval(tick);a.partial=true;a.stoppedAt=Date.now();a.rest=0;captureInterruptedTimer(a,'session_stopped',a.stoppedAt);save();render();finish()}function strideMayAdvancePartial",
"""const stop=x=>{x.partial=true;x.stoppedAt=Date.now();x.rest=0;captureInterruptedTimer(x,'session_stopped',x.stoppedAt)};
 if(a.rest){if(!strideCommitRecoveryEdit(a,stop))return;}
 else{stop(a);save();}
 clearInterval(tick);render();finish()}function strideMayAdvancePartial""")
file.write_text(s)


# External UI path still visible at an inter-exercise rest.
asset=file.with_name('stride-session-ui.js'); s=asset.read_text()
one(""" const u=a.busyUndo,undo=returnNow&&u===originalUndo&&strideCanUndoBusy(a,k);
 if(undo){
  a.plan.splice(u.i,2,k);a.plan.splice(u.j,0,u.next);
  if(u.nextPending!==undefined){a.pendingSets??={};a.pendingSets[u.next]=u.nextPending;}
  const n=a.skipEvents?.findLastIndex(x=>x.k===k&&x.reason==='occupied'&&x.date===u.date)??-1;
  if(n>=0)a.skipEvents.splice(n,1);
  if(!u.wasDeferred)a.deferred=(a.deferred||[]).filter(x=>x!==k);
  resumeDeferred(a);
 }
 if(undo&&u.attemptBefore!==undefined)a.occupiedAttemptAt[k]=u.attemptBefore;
 else delete a.occupiedAttemptAt[k];
 if(u?.k===k)delete a.busyUndo;
 save();""",
""" const u=a.busyUndo,undo=returnNow&&u===originalUndo&&strideCanUndoBusy(a,k);
 const apply=draft=>{
  if(undo){
   draft.plan.splice(u.i,2,k);draft.plan.splice(u.j,0,u.next);
   if(u.nextPending!==undefined){draft.pendingSets??={};draft.pendingSets[u.next]=u.nextPending;}
   const n=draft.skipEvents?.findLastIndex(x=>x.k===k&&x.reason==='occupied'&&x.date===u.date)??-1;
   if(n>=0)draft.skipEvents.splice(n,1);
   if(!u.wasDeferred)draft.deferred=(draft.deferred||[]).filter(x=>x!==k);
   resumeDeferred(draft);
  }
  if(undo&&u.attemptBefore!==undefined)draft.occupiedAttemptAt[k]=u.attemptBefore;
  else delete draft.occupiedAttemptAt[k];
  if(u?.k===k)delete draft.busyUndo;
 };
 if(a.rest>0){if(!strideCommitRecoveryEdit(a,apply))return;}
 else{apply(a);save();}""")
asset.write_text(s)
