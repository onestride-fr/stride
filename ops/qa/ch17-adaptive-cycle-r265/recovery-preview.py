"""Apply the review-only copy/presentation delta to the verified temporary package."""
from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1])
s=p.read_text()
assert hashlib.sha256(p.read_bytes()).hexdigest()=="edb4d427c6a1c9eda8165fc4d2c055f400be94d0b78351f02f9ae9bb0a6c74d5"
changes=[
("function programDialog(){","""function strideProgramChoiceNote(p){
 const note=p.changes.at(-1)||p.reason||'Reprise progressive et exercices repères.';
 return !strideAtHome()&&note==='Prochaine séance allégée : moins de séries.'
  ?'Forte fatigue signalée lors du dernier bilan. Si une version courte est disponible, tu peux la choisir au lancement. Si tu maintiens ta séance, ton programme est conservé.'
  :note;
}
function programDialog(){"""),
("esc(p.changes.at(-1)||p.reason||'Reprise progressive et exercices repères.')","esc(strideProgramChoiceNote(p))"),
("function strideUpcomingSession(i=d.program?.completed){","""function strideUpcomingRecoveryComparison(ordinary,short,target){
 if(strideAtHome()||!ordinary?.strideRecoveryNeedsChoice||!short?.valid||short.supplemental||short.kind!==ordinary.kind)return '';
 const series=x=>x.plan.filter(k=>!isTimed(k)).reduce((count,k)=>count+(Number(x.details[k]?.sets)||0),0);
 const minutes=x=>Math.round(strideEstimateTarget(x,target).planned);
 const steady=series(ordinary),light=series(short),steadyMinutes=minutes(ordinary),lightMinutes=minutes(short);
 if(light<1||steady<1||light>=steady&&lightMinutes>=steadyMinutes)return '';
 const seriesLabel=n=>n+' série'+(n===1?'':'s');
 return '<p data-stride-normal-program-choice data-stride-recovery-comparison>Au lancement : version courte, '+seriesLabel(light)+
  ' · environ '+lightMinutes+' min, ou séance habituelle, '+seriesLabel(steady)+' · environ '+steadyMinutes+
  ' min. Tu choisis : ton programme est conservé si tu maintiens ta séance.</p>';
}
function strideUpcomingSession(i=d.program?.completed){"""),
("""(normalOption?'<p data-stride-normal-program-choice>Séance habituelle · ≈ '+Math.round(strideEstimateTarget(normalOption,target).planned)+' min.</p>':'')+consolidationNote""","""(normalOption?(strideUpcomingRecoveryComparison(normalOption,advised,target)||'<p data-stride-normal-program-choice>Séance habituelle · ≈ '+Math.round(strideEstimateTarget(normalOption,target).planned)+' min.</p>'):'')+consolidationNote""")
]
for old,new in changes:
    assert s.count(old)==1,old
    s=s.replace(old,new)
p.write_text(s)
