"""Isolated test patch restricted to official Demo bytes and localhost runtime."""
from pathlib import Path
import hashlib,sys
source,target=map(Path,sys.argv[1:3])
branch=Path(__file__).parent
bytes_=(source/'index.html').read_bytes()
assert hashlib.sha256(bytes_).hexdigest()=='c3825e8989441afe6d3b8c6559e4153fbfaf4ceaf2576871e10638994bc76e8d'
text=bytes_.decode()
def once(a,b):
 global text
 assert text.count(a)==1,a
 text=text.replace(a,b)
module=(branch/'intro-week.cjs').read_text()
injection="""const strideGymIntro=(location.origin.startsWith('http://127.0.0.1:')?(()=>{const module={exports:{}};"""+module+"""return module.exports})():null);
function strideIntroCandidate(p){
 if(!strideGymIntro)return false;
 const ready=options=>options.some(k=>exercisePresent(k)&&safeAvailable(k));
 return strideGymIntro.qualifies({p,age:strideAge(),level:d.level,experience:d.strideResistanceExperience,
  place:strideAtHome()?'home':'gym',explicitLayout:strideProgramLayout(p),
  safe:coachScreenAllows(d.coachScreen)&&!((d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length),
  active:!!d.active,stations:ready(['press','dbpress','barbench'])&&ready(['row','lowrow','dbrow'])&&
   ready(['leg','hack','belt'])&&ready(['ham','lyingham','standingham'])&&ready(['hip','glutebridge'])&&ready(['bike','walkmill','cardio'])});
}
function strideIntroWeek(p){
 if(!strideGymIntro||![5,6].includes(p.frequency)||p.trial||p.onceKind||strideAtHome()||strideJunior()||strideProgramLayout(p))return null;
 const key=p.strideWeekStrategy||(p===d.program?strideRuntimeGymStrategy(p):'');
 if(key!==strideGymIntro.key)return null;
 return strideGymIntro.slots(p.frequency,p.strideWeekdays,new Date(p.started).getDay());
}
"""
once('function strideRuntimeGymStrategy(p){',injection+'\nfunction strideRuntimeGymStrategy(p){')
once(" return strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?'full-paired':'';",
     " return strideIntroCandidate(p)?strideGymIntro.key:strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?'full-paired':'';")
once(" if(strideRecommendBalancedFive(program))program.strideWeekStrategy='balanced-five';",
     " if(strideIntroCandidate(program))program.strideWeekStrategy=strideGymIntro.key;\n else if(strideRecommendBalancedFive(program))program.strideWeekStrategy='balanced-five';")
once("if(['balanced-five','full-paired'].includes(strategyAtLaunch))", "if(['balanced-five','full-paired',strideGymIntro?.key].includes(strategyAtLaunch))")
once("function weekKinds(p){if(p.onceKind)return [p.onceKind];if(p.trial===true&&!strideJunior())return ['combined'];", "function weekKinds(p){if(p.onceKind)return [p.onceKind];if(p.trial===true&&!strideJunior())return ['combined'];const intro=strideIntroWeek(p);if(intro)return intro;")
once("function methodFor(p){return strideUsesBalancedFive(p)?", "function methodFor(p){return strideIntroWeek(p)?'full':strideUsesBalancedFive(p)?")
once(" const layout=strideProgramLayout(p),explicit=layout&&", """ const intro=strideIntroWeek(p);
 if(intro)return '<section data-stride-gym-intro><small>TON RYTHME EN SALLE</small><p>Trois séances de musculation, avec des créneaux facultatifs pour récupérer. Le corps entier est travaillé sur la semaine : les créneaux courts ne contiennent pas forcément toutes les zones.</p></section>';
 const layout=strideProgramLayout(p),explicit=layout&&""")
if __import__('os').getenv('INTRO_PRELIMINARY')!='1':
 once("let pool=resolveGymTemplate(template);\nconst restrictedTemplate", "let pool=resolveGymTemplate(template);\n"
     "if(intro&&mins<30){const at=p.completed%p.frequency,order=intro.slice(0,at+1).filter(k=>k!=='recovery').length-1;"
     "const choices=[['press','dbpress','barbench'],['row','lowrow','dbrow','lat'],['leg','hack','belt']][order];"
     "const first=choices?.find(k=>safeAvailable(k)&&exercisePresent(k));"
     "if(first)pool=[first,...pool.filter(k=>k!==first)];}\nconst restrictedTemplate")

 once("function coachPrescription(mins,p,now=Date.now(),opts={}){",
     "function coachPrescription(mins,p,now=Date.now(),opts={}){"
     "const target=Math.min(120,Number(mins)||60),intro=strideIntroWeek(p);"
     "if(intro&&target>60&&intro[p.completed%p.frequency]!=='recovery'){const fit=coachPrescription(60,p,now,opts);"
     "return {...fit,remaining:Number.isFinite(fit.remaining)?fit.remaining+target-60:target,"
     "warnings:[...(fit.warnings||[]),'Reprise musculation : la séance ne cherche pas à remplir le créneau disponible.']};}"
 )
(target/'index.html').unlink(missing_ok=True)
(target/'index.html').write_text(text)
