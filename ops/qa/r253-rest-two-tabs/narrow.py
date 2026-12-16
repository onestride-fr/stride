from pathlib import Path
import sys
file=Path(sys.argv[1]); s=file.read_text()
def one(x,y):
 global s
 if s.count(x)!=1:raise ValueError(x)
 s=s.replace(x,y)
one("function strideCommitRecoveryEdit(a,mutate){","function strideCommitRecoveryEdit(a,mutate,issue=null){")
anchor="  localStorage.setItem(profileKey,JSON.stringify({...profiles,items:{...profiles.items,[owner]:{...item,data:{...d,active:draft}}}}));"
one(anchor,"""  const disk=issue?JSON.parse(localStorage.getItem(profileKey)||'null'):null;
  if(issue){
   const clean=x=>{
    if(!x?.items?.[owner]?.data?.active)return x;
    const copy=structuredClone(x);delete copy.items[owner].data.active.restSetChoice;return copy;
   };
   if(!disk||JSON.stringify(clean(disk))!==JSON.stringify(clean(profiles))){
    issue.conflict=true;return false;
   }
  }
  const canonical=issue?disk:profiles;
  localStorage.setItem(profileKey,JSON.stringify({...canonical,items:{...canonical.items,[owner]:{...item,data:{...d,active:draft}}}}));""")
one("function strideApplyRestInsert(a,candidates,now=Date.now()){","function strideApplyRestInsert(a,candidates,now=Date.now(),issue=null){")
one("  delete draft.busyUndo;\n });\n}\nfunction strideOpenRestInsert(trigger){","  delete draft.busyUndo;\n },issue);\n}\nfunction strideOpenRestInsert(trigger){")
one("  if(strideApplyRestInsert(a,selected)){done=true;changed();dlg.close();return;}\n  rows=strideRestProgramCandidates(a);",
"""  const issue={};
  if(strideApplyRestInsert(a,selected,Date.now(),issue)){done=true;changed();dlg.close();return;}
  if(issue.conflict){
   done=true;confirm.disabled=true;for(const b of boxes())b.disabled=true;
   status.textContent='La séance a été modifiée dans un autre onglet ou une autre fenêtre. Ta sélection n’a pas été enregistrée. Recharge pour voir la séance à jour.';return;
  }
  rows=strideRestProgramCandidates(a);""")
file.write_text(s)
