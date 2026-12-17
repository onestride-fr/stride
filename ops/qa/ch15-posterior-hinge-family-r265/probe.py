from pathlib import Path
import sys
p=Path(sys.argv[1]);a=p.read_text()
marker=" const regularPair=p.completed%4===3"
i=a.index(marker)
a=a[:i]+""" if(kind==='lowerB'&&!opts.futurePreview)window.ch15HingeTrace={
  curlEquipmentGap, p:{focus:p.focus,secondary:p.secondary,completed:p.completed,frequency:p.frequency,method:methodFor(p),pGym:p.gym,layout:p.stridePendingLayout,sports:p.sports,live:d.program?.completed,candidate:p.id===d.program?.id}, k, remaining,minutes,reps,conditions,
  opts:{force:!!opts.forceCheck,curlShadow:!!opts.curlShadow,chooseTraining:!!opts.chooseTraining,active:!!d.active}, plan,
  allow:{confirmed:exercisePresent(k),safe:safeAvailable(k),health:strideRecentHealthSignal(now),fatigue:hardFatigue(now),bench:gyms[venue].present.includes('eq_kettlebell')},
  counts,caps:Object.fromEntries(Object.keys(muscleCredits(k)).map(m=>[m,goalCap(p,m)])),h:(d.history||[]).map(x=>({slot:x.sessionNumber,kind:x.sessionKind,gym:x.gym,closure:x.closureKind,logs:x.logs?.map(z=>[z.k,z.status,z.kg,z.gym])}))
 };
"""+a[i:]
p.write_text(a)
