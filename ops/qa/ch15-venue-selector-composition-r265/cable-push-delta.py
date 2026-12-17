from pathlib import Path
import sys
def ins(a,k,new):
 assert a.count(k)==1,k
 return a.replace(k,new+k,1)
p=Path(sys.argv[1]);a=p.read_text()
a=ins(a,'function strideConfirmedInclineFallback(', "// Stable horizontal tension progression can keep a known pulley station\n// when the machine is presumed. It is not an equivalence of loads.\nfunction strideLocalCablePush(p,kind,mins,now,opts,baseline,pool,allocate){\n if(p.focus!=='muscle'||(p.secondary||[]).some(k=>!['balanced','maintenance'].includes(k))||\n    !['fullA','fullB','upperA','upperB'].includes(kind)||![2,3,4].includes(p.frequency)||mins<60||\n    p.onceKind||p.trial||p.stridePendingLayout||strideProgramLayout(p)||d.active||opts.strength||opts.protectRecent||\n    strideAtHome()||!(strideAge()>=18)||d.level!=='advanced'||d.strideResistanceExperience!=='familiar'||\n    !d.strideGymConfirmed||!coachScreenAllows(d.coachScreen)||(d.coachRestrictions||[]).length||\n    (d.movementRestrictions||[]).length||(d.painExcluded||[]).length||\n    exercisePresent('press')||!safeAvailable('press')||!safeAvailable('cablepress'))return null;\n const venue=gymName(),inventory=gyms[venue];\n if(!inventory||inventory.archived||!Array.isArray(inventory.present)||\n    !['eq_doublepulley','eq_handle'].every(k=>inventory.present.includes(k))||\n    !exercisePresent('cablepress')||!strideMannequinEntry('cablepress')?.images?.length||\n    !pool.includes('press')||pool.includes('cablepress')||baseline.some(r=>r.k==='cablepress'))return null;\n const current=baseline.find(r=>r.k==='press');\n if(!current||current.sets<2||current.strengthPhase||current.strideForceRole||current.techniqueIntro||\n    current.techniqueGuidance||current.techniqueHandoff)return null;\n const done=h=>!h.partial&&!h.shortened&&!h.supplemental&&!h.isSharedWorkout&&h.closureKind==='finished'&&\n  !strideHistoryHealthSignal(h)&&['normal','easy'].includes(h.feedback?.difficulty)&&h.feedback?.fatigue!=='high'&&\n  !h.feedback?.stopReason&&Number.isFinite(h.end)&&h.end<=now&&h.end>=now-28*86400000;\n const history=recordedSessions();\n if(history.some(h=>h.logs.some(z=>z?.k==='press'&&strideSeriesLogged(z)&&\n    (!(z.gym||h.gym)||(z.gym||h.gym)===venue))))return null;\n const bouts=history.filter(h=>{\n  if(!done(h)||h.gym!==venue||h.originalGym&&h.originalGym!==venue||\n     h.resumeEvents!=null&&(!Array.isArray(h.resumeEvents)||h.resumeEvents.some(e=>e.toGym!==venue||e.fromGym!==venue))||!h.originalPlan?.includes('cablepress'))return false;\n  const sets=h.originalPrescription?.cablepress?.sets;\n  if(!Number.isSafeInteger(sets)||sets<2||sets>5)return false;\n  const work=h.logs.filter(z=>z?.k==='cablepress'&&z.gym===venue&&z.status==='complete'&&\n    z.reps>0&&['easy','normal'].includes(z.feel)&&Number.isSafeInteger(z.setNumber)&&z.setNumber>0&&z.setNumber<=sets);\n  return work.length===sets&&new Set(work.map(z=>z.setNumber)).size===sets;\n });\n if(new Set(bouts.map(h=>localDay(h.end))).size<2)return null;\n const local=bouts.filter(h=>h.programId===p.id&&!h.once&&h.sessionKind===kind&&\n    Number.isSafeInteger(h.sessionNumber)&&h.sessionNumber<=p.completed).at(-1);\n // Only the existing CH14 evidence may justify extra allocated volume.\n const proof=local&&typeof strideDosePlannedEvidence==='function'?\n  strideDosePlannedEvidence(p,'cablepress',now,venue,false):0;\n const ceilings=Object.fromEntries(baseline.filter(r=>r!==current).map(r=>[r.k,r.sets]));\n const order=pool.map(k=>k==='press'?'cablepress':k);\n let next=allocate(order,ceilings);\n if(next.some(r=>r.k==='cablepress'&&r.sets>current.sets&&!(proof&&r.sets<=proof+1)))\n  next=allocate(order,{...ceilings,cablepress:current.sets});\n const withoutSet=({sets,minutes,...row})=>row;\n const expected=baseline.map(r=>r===current?{...r,k:'cablepress'}:r);\n if(next.length!==expected.length)return null;\n const ok=next.every((r,i)=>{\n  const old=expected[i];\n  if(r.k!=='cablepress'||!local)return JSON.stringify(r)===JSON.stringify(old);\n  return JSON.stringify(withoutSet(r))===JSON.stringify(withoutSet(old))&&\n    r.sets>=Math.min(current.sets,local.originalPrescription.cablepress.sets)&&\n    (r.sets<=current.sets||proof&&r.sets<=proof+1);\n });\n return ok?next:null;\n}\n\n")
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
# Read the exact CH14 helper, without importing its allocator or schema.
if len(sys.argv)>2:
 donor=Path(sys.argv[2]).read_text()
 low='function strideDosePlannedEvidence('
 high='function strideDoseRowCap('
 assert donor.count(low)==donor.count(high)==1
 fragment=donor[donor.index(low):donor.index(high)]
 assert 'strideTechniqueWasSubstituted' in fragment and 'strideVolumeEvidence' in fragment
 assert low not in a
 a=ins(a,'function strideVolumeEvidence(',fragment)
p.write_text(a)
