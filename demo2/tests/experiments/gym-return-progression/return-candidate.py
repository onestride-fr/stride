from pathlib import Path
import sys
p=Path(sys.argv[1]);o=Path(sys.argv[2]);s=p.read_text()
needle=""" if(step.state==='hold_external')return 'Tu as noté une activité difficile qui sollicitait déjà cette zone. Garde ton repère aujourd’hui ; tu pourras progresser lors d’une séance où tu te sens prêt.';
 if(step.state==='stable_reps')return 'Tes quatre derniers passages comparables sont stables. Garde la même charge et des répétitions propres ; aucune hausse n’est imposée.';"""
assert s.count(needle)==1
next_code=""" if(!d.active&&p===d.program&&(step.state==='reps'||step.state==='load')){
  const last=strideRecentAttemptDays(k,now,1)[0]?.h;
  const lastAt=last?.end||last?.start;
  if(Number.isFinite(lastAt)&&lastAt<=now&&now-lastAt>14*86400000)
   return 'Cela fait plus de deux semaines que tu n’as pas noté ce mouvement sur ce poste. Retrouve un repère avec une charge que tu maîtrises, sans chercher à augmenter aujourd’hui.';
 }
"""
s=s.replace(needle,needle.splitlines(keepends=True)[0]+next_code+needle.splitlines(keepends=True)[1],1)
o.write_text(s)
