from pathlib import Path
import sys,subprocess
p=Path(sys.argv[1])
assert subprocess.check_output(['git','hash-object',str(p)],text=True).strip()=='e0c4583133787f910861fc69f2d048bf52c5aa9f'
s=p.read_text()
prefix=""" const editable=spec.plan?.filter(k=>!strideRouteFixed(k)).length>1;
 const entries=strideRouteRows(spec,editable);
 const dlg=document.createElement('dialog');dlg.id=dlgId;dlg.setAttribute('aria-labelledby','strideOncePreviewTitle');"""
assert s.count(prefix)==1
s=s.replace(prefix,prefix+"""
 // Preview the effective choice, not only the slider value last requested.
 // Shared fixed plans and invalid proposals keep their existing wording.
 const requestedEffort=strideOnceEffortLabel(q);
 const effectiveEffort=spec.valid&&!q.sharedPlan?strideOnceEfforts[spec.effortApplied]||requestedEffort:requestedEffort;
 const effortNote=effectiveEffort!==requestedEffort
  ?'<p data-stride-once-effort-context>Intensité demandée : '+esc(requestedEffort)+'. Intensité de l’aperçu : '+esc(effectiveEffort)+
   '. Le Coach ne propose pas de hausse avec la récupération, les restrictions ou les repères disponibles.</p>':'';
""")
old="esc(strideOnceGoals[q.focus]||'Séance ponctuelle')+' · '+esc(strideOnceEffortLabel(q))+(strideJunior()?'':' · '+esc(strideOnceLevels[strideOnceLevel(q)]))+'</p>'+"
assert s.count(old)==1
s=s.replace(old,old.replace('strideOnceEffortLabel(q)','effectiveEffort')+'effortNote+')
p.write_text(s)
