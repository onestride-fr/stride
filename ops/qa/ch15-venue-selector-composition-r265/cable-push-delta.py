from pathlib import Path
import sys
def ins(a,k,new):
 assert a.count(k)==1,k
 return a.replace(k,new+k,1)
p=Path(sys.argv[1]);a=p.read_text()
a=ins(a,'function strideConfirmedInclineFallback(',"// Stable horizontal tension progression can keep a known pulley station\n// when the machine is presumed. It is not an equivalence of loads.\nfunction strideLocalCablePush(p,kind,mins,now,opts,baseline,pool,allocate){\n if(p.focus!=='muscle'||(p.secondary||[]).some(k=>!['balanced','maintenance'].includes(k))||\n    !['fullA','fullB','upperA','upperB'].includes(kind)||![2,3,4].includes(p.frequency)||mins<60||\n    p.onceKind||p.trial||p.stridePendingLayout||strideProgramLayout(p)||d.active||opts.strength||opts.protectRecent||\n    strideAtHome()||!(strideAge()>=18)||d.level!=='advanced'||d.strideResistanceExperience!=='familiar'||\n    !d.strideGymConfirmed||!coachScreenAllows(d.coachScreen)||(d.coachRestrictions||[]).length||\n    (d.movementRestrictions||[]).length||(d.painExcluded||[]).length||\n    exercisePresent('press')||!safeAvailable('press')||!safeAvailable('cablepress'))return null;\n const venue=gymName(),inventory=gyms[venue];\n if(!inventory||inventory.archived||!Array.isArray(inventory.present)||\n    !['eq_doublepulley','eq_handle'].every(k=>inventory.present.includes(k))||\n    !exercisePresent('cablepress')||!strideMannequinEntry('cablepress')?.images?.length||\n    !pool.includes('press')||pool.includes('cablepress')||baseline.some(r=>r.k==='cablepress'))return null;\n const current=baseline.find(r=>r.k==='press');\n if(!current||current.sets<2||current.strengthPhase||current.strideForceRole||current.techniqueIntro||\n    current.techniqueGuidance||current.techniqueHandoff)return null;\n const done=h=>!h.partial&&!h.shortened&&!h.supplemental&&!h.isSharedWorkout&&h.closureKind==='finished'&&\n  !strideHistoryHealthSignal(h)&&['normal','easy'].includes(h.feedback?.difficulty)&&h.feedback?.fatigue!=='high'&&\n  !h.feedback?.stopReason&&Number.isFinite(h.end)&&h.end<=now&&h.end>=now-28*86400000;\n const history=recordedSessions();\n if(history.some(h=>h.logs.some(z=>z?.k==='press'&&strideSeriesLogged(z)&&\n    (!(z.gym||h.gym)||(z.gym||h.gym)===venue))))return null;\n const bouts=history.filter(h=>{\n  if(!done(h)||h.gym!==venue||h.originalGym&&h.originalGym!==venue||\n     h.resumeEvents!=null&&(!Array.isArray(h.resumeEvents)||h.resumeEvents.some(e=>e.toGym!==venue||e.fromGym!==venue))||!h.originalPlan?.includes('cablepress'))return false;\n  const sets=h.originalPrescription?.cablepress?.sets;\n  if(!Number.isSafeInteger(sets)||sets<2||sets>5)return false;\n  const work=h.logs.filter(z=>z?.k==='cablepress'&&z.gym===venue&&z.status==='complete'&&\n    z.reps>0&&['easy','normal'].includes(z.feel)&&Number.isSafeInteger(z.setNumber)&&z.setNumber>0&&z.setNumber<=sets);\n  return work.length===sets&&new Set(work.map(z=>z.setNumber)).size===sets;\n });\n if(new Set(bouts.map(h=>localDay(h.end))).size<2)return null;\n const proposed=allocate(pool.map(k=>k==='press'?'cablepress':k));\n const expected=baseline.map(r=>r===current?{...r,k:'cablepress'}:r);\n return proposed.length===expected.length&&proposed.every((r,i)=>JSON.stringify(r)===JSON.stringify(expected[i]))?proposed:null;\n}\n\n")
seam=" const local=strideTemporaryKneeStation("
block=""" const localCable=strideLocalCablePush(p,kind,mins,now,strideLowerOptions,strideLowerRows,pool,allocateStrideLower);
 if(localCable){
  strideLowerRows=localCable;
  warnings.push('Tu as déjà pratiqué la poussée double poulie dans ce lieu. Elle est confirmée ici ; même dose, sans reprendre la charge d’une autre machine.');
 }
"""
a=ins(a,seam,block)
phrase="w.startsWith('Presse à cuisses présumée dans ce lieu :'))"
i=a.index(phrase)
assert a.count(phrase)==1
a=a[:i]+phrase[:-1]+"||w.startsWith('Tu as déjà pratiqué la poussée double poulie dans ce lieu.'))"+a[i+len(phrase):]
p.write_text(a)
