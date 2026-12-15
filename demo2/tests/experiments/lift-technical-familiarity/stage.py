from pathlib import Path
from hashlib import sha256
import sys
a,b=map(Path,sys.argv[1:3])
raw=a.read_bytes()
assert sha256(raw).hexdigest()=='ac017e76e403dd8714372c522d7d094b8cdcc7fee1a3108454da3793a71598a9'
s=raw.decode()
model=Path(__file__).with_name('lift-start.cjs').read_text().replace('module.exports={needsTechnique};','')
context=r"""
function strideLiftTechniqueState(p,k,now,opts){
 if(opts.home||!opts.strength||p.trial||p.onceKind||strideAtHome()||!(strideAge()>=18)||
    !['new','returning'].includes(d.strideResistanceExperience))return '';
 const gym=gymName();
 const attempts=opts.futurePreview?[]:strideRecentAttemptDays(k,now).map(({h,logs,interrupted,hard})=>({
  gym:h.gym,interrupted,hard,replaced:!!h.resumeEvents?.some(z=>z.fromGym!==z.toGym)||
   !!h.skipEvents?.some(z=>(z.k===k||z.replacement===k)&&['replacement','venue_adaptation'].includes(z.reason)),
  target:h.originalPrescription?.[k],difficulty:h.feedback?.difficulty,
  logs:logs.map(z=>({...z,gym:Object.hasOwn(z,'gym')?z.gym:h.gym}))
 }));
 if(needsTechnique({declaration:d.strideResistanceExperience,attempts,station:exercisePresent(k)?gym:null}))return 'intro';
 return attempts.at(-1)?.target?.techniqueIntro===true?'handoff':'';

}
"""
def repl(old,new):
 global s
 assert s.count(old)==1, (old,s.count(old))
 s=s.replace(old,new,1)
a0='function strideSeriesBudget(p,pool,now,opts={})'
repl(a0,model+chr(10)+context+chr(10)+a0)
a1="rows.push({k,n:0,desired,credits,rest,optional,seriesPreference,homeStrengthAnchor,reps:"
repl(a1,"""const technical=!perSide&&compound?strideLiftTechniqueState(p,k,now,opts):'';
  const techniqueIntro=technical==='intro',techniqueHandoff=technical==='handoff';
  rows.push({k,n:0,desired,credits,rest,optional,seriesPreference,homeStrengthAnchor,techniqueIntro,techniqueHandoff,reps:""")
repl("opts.strength&&compound?'6–8':","opts.strength&&compound?(techniqueIntro?'8–10':'6–8'):")
repl("minutes:cost(x,x.n),optional:x.optional,...","minutes:cost(x,x.n),optional:x.optional,...(x.techniqueIntro?{techniqueIntro:true}:x.techniqueHandoff&&x.reps==='6–8'&&x.k!==selected&&x.k!==pilot?.k?{techniqueHandoff:true}:{}),...")
repl(":phase.phase==='base'?'Apprends le mouvement",":row.techniqueHandoff?'Tu retrouves la plage de force sur cet exercice. Garde une charge maîtrisée ; aucune hausse n’est imposée.':row.techniqueIntro?'Technique d’abord : choisis une résistance maîtrisée et garde une marge. Les séries restent celles du programme.':phase.phase==='base'?'Apprends le mouvement")
repl("if(row.strengthPhase)details[row.k].strengthPhase=row.strengthPhase;","""if(row.techniqueIntro)details[row.k].techniqueIntro=true;
  if(row.techniqueHandoff)details[row.k].techniqueHandoff=true;
  if(row.strengthPhase)details[row.k].strengthPhase=row.strengthPhase;""")
p0='function strideSeriesPreferenceField()'
ui=r"""
function strideResistanceExperienceField(){
 if(!(strideAge()>=18))return '';
 const v=['new','returning','familiar'].includes(d.strideResistanceExperience)?d.strideResistanceExperience:'unspecified';
 const labels=[['unspecified','Ne pas préciser'],['new','Je débute en musculation'],['returning','Je reprends la musculation'],['familiar','Je pratique déjà la musculation']];
 return '<details><summary>Mon expérience en musculation</summary><label>Expérience en musculation<select id="strideResistanceExperience">'+labels.map(([k,t])=>'<option value="'+k+'" '+(k===v?'selected':'')+'>'+t+'</option>').join('')+'</select></label><small>Facultatif, indépendamment de tes autres sports. En salle, les exercices de force moins familiers commencent par un travail technique. Tes séries et ton niveau restent les mêmes.</small></details>';
}
"""
repl(p0,ui+p0)
repl("+strideSeriesPreferenceField()+","+strideSeriesPreferenceField()+strideResistanceExperienceField()+")
repl(" const pref=document.getElementById('strideSeriesPreference')?.value;",
""" const pref=document.getElementById('strideSeriesPreference')?.value;
 const resistance=document.getElementById('strideResistanceExperience')?.value;
 if(resistance==='unspecified')delete d.strideResistanceExperience;
 else if(['new','returning','familiar'].includes(resistance)&&strideAge()>=18)d.strideResistanceExperience=resistance;""")
a2="!future?strideNextProgression(p,spec):'')+"
repl(a2,a2+"""(spec.plan?.some(k=>spec.details[k]?.techniqueIntro)?'<p data-stride-technique-intro>Technique d’abord sur les mouvements de force moins familiers. Tes séries et ton niveau ne changent pas.</p>':'')+""")
anchor=" const forceCue=strideForceUpcomingCue(p,spec);"
repl(anchor,""" const handoff=spec.plan.find(k=>spec.details[k]?.techniqueHandoff);
 if(handoff)return '<section data-stride-technique-handoff><small>'+esc(strideExerciseTitle(handoff))+'</small><p>Tu as réussi deux passages comparables sur cet exercice. Je te propose de retrouver la plage de force, sans changer automatiquement ta charge ni tes séries.</p></section>';
"""+anchor)
b.write_text(s)
