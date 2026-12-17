from pathlib import Path
from hashlib import sha256
import sys
p=Path(sys.argv[1])
raw=p.read_bytes()
assert sha256(raw).hexdigest()=="8871cd8ecdf074a71c6bc9ed610622ad1ce512923888e43d693ee113129e19d4"
s=raw.decode()
def change(old,new):
 global s
 assert s.count(old)==1, repr(old)
 s=s.replace(old,new,1)
mark="function strideCycleEvidenceMarkup(metrics){"
change(mark, r"""function strideCycleReviewPlateauPool(p){
 if(!p?.id||p.onceKind||p.trial||d.active||p.completed!==p.total||
    !Number.isInteger(p.weeks)||p.weeks<8||p.weeks>12||!d.strideGymConfirmed||
    strideAtHome()||strideJunior()||!(strideAge()>=18))return [];
 if(p.focus==='fat')return ['press','row','leg','hip'].filter(k=>strideCycleMixedGrowthGoal(p,k));
 return ({strength:['press','row','lat'],muscle:['press','row','leg','hip'],chest:['press'],
    back:['row'],upper:['press','row'],legs:['leg'],glutes:['hip']})[p.focus]||[];
}
function strideCycleReviewedPlateau(p,k,now,gym){
 if(!gyms[gym]?.present?.includes(k)||gyms[gym]?.absent?.includes(k)||gyms[gym]?.archived||
    !safeAvailable(k)||!coachScreenAllows(d.coachScreen)||hardFatigue(now)||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||strideRecentHealthSignal(now))return null;
 const days=strideRecentAttemptDays(k,now,Infinity,{windowDays:28});
 if(days.length<4)return null;
 const first=days[0].h,last=days.at(-1).h,dose=last.originalPrescription?.[k];
 const bounds=/^(\d+)\s*[-–]\s*(\d+)$/.exec(dose?.reps||'');
 if(!bounds||!Number.isInteger(dose.sets)||dose.sets<2||dose.sets>4||
    !Number.isInteger(dose.rest)||dose.rest<1||strideDosePerSide(dose)||+bounds[2]<=+bounds[1])return null;
 const when=days.map(x=>dayNumber(localDay(x.h.end))),daysWide=when.at(-1)-when[0],day=86400000;
 if(daysWide<21||when.some((n,i)=>i>0&&(!Number.isFinite(n)||n-when[i-1]<1||n-when[i-1]>10))||
    !Number.isFinite(last.end)||last.end>now||now-last.end>10*day||
    days.some((x,i)=>i>0&&x.h.start<=days[i-1].h.end)||
    new Set(days.map(x=>x.h.sessionNumber)).size!==days.length||days.some(x=>!Number.isInteger(x.h.sessionNumber)))return null;
 if(strideCyclePlannedFatigueBreak(d.history,first.end,now,p,k,dose,gym))return null;
 // Supplementary work is not evidence that the planned target was attempted.
 // Decline a recommendation in the presence of ambiguous extra exposures.
 if(recordedSessions(true).some(h=>(h.once||h.supplemental||h.isSharedWorkout)&&
    (h.end||h.start)>=first.end&&(h.end||h.start)<=now&&h.logs.some(z=>z?.k===k)))return null;
 const samples=days.map(x=>strideCycleSample(x,k,dose,gym,p,false,false));
 if(samples.some(x=>!x||x.every(z=>z.feel!=='normal')||x.some(z=>z.reps<+bounds[1]||z.reps>+bounds[2]||
   z.loadKind!==undefined&&z.loadKind!=='external'))||samples[0].every(x=>x.reps>=+bounds[2]))return null;
 const signature=x=>JSON.stringify(x.map(z=>[z.kg,z.reps,z.feel]));
 if(samples.some(x=>signature(x)!==signature(samples[0])))return null;
 return {k,daysWide,examples:days.length};
}
function strideCyclePlateauReviewChoice(info){
 return '<section data-stride-cycle-plateau><p><b>'+esc(E[info.k]?.[0])+
  '</b> : mêmes séries à charge et effort comparables sur '+info.examples+' séances en '+info.daysWide+
  ' jours. Ces relevés ne disent pas si tu as cherché à faire plus.</p>'+
  '<details data-stride-plateau-try><summary>J’ai essayé de progresser</summary><p>Pour le prochain cycle, conserve ce repère et une charge maîtrisée. Note les répétitions réellement faites, à repos comparable, sur deux nouveaux passages avant d’envisager une hausse. Ton objectif et ton programme ne changent pas ici.</p></details>'+
  '<details data-stride-plateau-keep><summary>Je voulais garder mon repère</summary><p>Tu peux continuer ainsi. Aucun objectif, réglage ou exercice n’est modifié.</p></details></section>';
}
function strideCycleEvidenceMarkup(metrics,p){""")
change(" if(!relevant.length)return '<p>Pas encore assez de séances comparables pour juger l’évolution des performances.</p>';\n","")
change(" const plateau=names('plateau'),fatigue=names('fatigue');", """ const pool=strideCycleReviewPlateauPool(p), strict=pool.map(k=>strideCycleReviewedPlateau(p,k,Date.now(),gymName())).find(Boolean);
 const plateau=names('plateau'),fatigue=names('fatigue');
 if(pool.length){
  const witnessedFatigue=fatigue.length?'<p>Difficulté répétée sur : '+esc(fatigue.join(' · '))+'.</p>':'';
  return witnessedFatigue+(strict?strideCyclePlateauReviewChoice(strict):
   '<p>Aucun repère suffisamment comparable pour proposer un changement lié à une stagnation.</p>');
 }
 if(!relevant.length)return '<p>Pas encore assez de séances comparables pour juger l’évolution des performances.</p>';""")
change("+strideCycleEvidenceMarkup(metrics)+"," +strideCycleEvidenceMarkup(metrics,p)+")
p.write_bytes(s.encode())
print(sha256(p.read_bytes()).hexdigest())
