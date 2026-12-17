from pathlib import Path
import sys
p=Path(sys.argv[1]);a=p.read_text()
def insert(marker,block):
 global a
 assert a.count(marker)==1,marker
 a=a.replace(marker,block+marker,1)
insert('function strideLocalCablePush(', """// Movement-wise, a practiced dumbbell press may be kept without importing machine load or allocating extra work.
function strideVerifiedVerticalPush(p,kind,mins,now,opts,baseline,pool,allocate){
 const source='shoulder', target='dbshoulder';
 if(!['upperA','upperB'].includes(kind)||![3,4].includes(p.frequency)||
    !['shoulders','muscle'].includes(p.focus)||
    (p.secondary||[]).some(k=>!['legs','balanced','maintenance'].includes(k))||mins<45||
    p.onceKind||p.trial||p.stridePendingLayout||strideProgramLayout(p)||opts.futurePreview||
    opts.strength||opts.forceCheck||opts.protectRecent||d.active||strideAtHome()||!d.strideGymConfirmed||
    !(strideAge()>=18)||d.level!=='advanced'||d.strideResistanceExperience!=='familiar'||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
    exercisePresent(source)||!safeAvailable(source)||!exercisePresent(target)||!safeAvailable(target)||
    movementPatterns[source]!==movementPatterns[target]||
    JSON.stringify(muscleCredits(source))!==JSON.stringify(muscleCredits(target))||
    !pool.includes(source)||pool.includes(target)||baseline.some(r=>r.k===target))return null;
 const venue=gymName(),inventory=gyms[venue],old=baseline.find(r=>r.k===source);
 if(!old||old.sets<2||old.techniqueIntro||old.techniqueGuidance||old.strengthPhase||
    !inventory||inventory.archived||!Array.isArray(inventory.present)||
    !['eq_dumbbells','eq_bench'].every(k=>inventory.present.includes(k))||
    !strideMannequinEntry(target)?.images?.length)return null;
 const history=recordedSessions();
 if(history.some(h=>h.logs.some(z=>z?.k===source&&strideSeriesLogged(z)&&
    (!(z.gym||h.gym)||(z.gym||h.gym)===venue))))return null;
 const days=new Set();
 for(const h of history){
  if(h.partial||h.shortened||h.supplemental||h.isSharedWorkout||h.closureKind!=='finished'||
     h.gym!==venue||(h.originalGym&&h.originalGym!==venue)||
     h.resumeEvents?.some(e=>e.toGym!==venue||e.fromGym!==venue)||
     strideHistoryHealthSignal(h)||!['normal','easy'].includes(h.feedback?.difficulty)||
     h.feedback?.fatigue==='high'||!Number.isFinite(h.end)||h.end>now||h.end<now-28*86400000||
     !h.originalPlan?.includes(target))continue;
  const sets=h.originalPrescription?.[target]?.sets;
  if(!Number.isSafeInteger(sets)||sets<2||sets>5)continue;
  const z=h.logs.filter(x=>x?.k===target&&x.gym===venue&&x.status==='complete'&&x.reps>0&&
      ['normal','easy'].includes(x.feel)&&Number.isSafeInteger(x.setNumber)&&x.setNumber>0&&x.setNumber<=sets);
  if(z.length===sets&&new Set(z.map(x=>x.setNumber)).size===sets)days.add(localDay(h.end));
 }
 if(days.size<2)return null;
 const blocked=strideRecentAttemptDays(target,now,1,{station:venue}).at(-1);
 if(blocked&&(blocked.interrupted||blocked.hard))return null;
 const order=pool.map(k=>k===source?target:k), limits=Object.fromEntries(baseline.map(r=>[r===old?target:r.k,r.sets]));
 const candidate=allocate(order,limits);
 const expected=baseline.map(r=>r===old?{...r,k:target}:r);
 return candidate.length===expected.length&&candidate.every((r,i)=>JSON.stringify(r)===JSON.stringify(expected[i]))?
   {pool:order,rows:candidate}:null;
}

""")
insert(" const localCable=strideLocalCablePush(", """ const vertical=strideVerifiedVerticalPush(p,kind,mins,now,strideLowerOptions,strideLowerRows,pool,allocateStrideLower);
 if(vertical){
  strideLowerRows=vertical.rows;
  pool=vertical.pool;
  warnings.push('Le développé épaules haltères est déjà pratiqué dans cette salle et le matériel est confirmé. La machine reste présumée ; aucune charge de machine n’est reprise.');
 }
""")
marker="w.startsWith('Tu as déjà pratiqué la poussée double poulie dans ce lieu.'))"
assert a.count(marker)==1
a=a.replace(marker,marker[:-1]+"||w.startsWith('Le développé épaules haltères est déjà pratiqué'))",1)
p.write_text(a)
