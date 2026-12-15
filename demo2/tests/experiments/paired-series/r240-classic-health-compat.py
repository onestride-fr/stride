"""Experimental, neutral health-hold interoperability. Exact old Pages only as input."""
from pathlib import Path

MARK='health_review_required_v1'
CLASSIC_CACHE='stride-demo-current-classic-health-compat-r239-local-only'

def replace(s,old,new):
    if s.count(old)!=1: raise ValueError(f'Unexpected compatibility anchor: {old}')
    return s.replace(old,new)

def compatible_source(s):
    # Read only one explicitly tagged durable event. No free text, cause,
    # movement name, diagnostic code, or ordinary fatigue interpretation.
    anchor='function strideInterruptedForHealth(a){\n'
    s=replace(s,anchor,
      """function strideHasDurableReview(a){
 return (Array.isArray(a?.skipEvents)?a.skipEvents:[]).some(z=>z?.reason==='restriction'&&
  z.healthReview==='health_review_required_v1'&&Number.isSafeInteger(z.date)&&z.date>0);
}
function strideInterruptedForHealth(a){
 if(strideHasDurableReview(a))return true;
""")
    # Keep generic resume messaging for untagged legacy interruptions.
    anchor="function resumeStopped(){let a=d.active;if(!a?.partial)return;"
    s=replace(s,anchor,anchor+"if(strideHasDurableReview(a))return alert('Cette séance a été arrêtée pour sécurité. Ne la reprends pas sans réévaluation.');")
    anchor="reopenSession=function(i){\n const h=d.history[i];"
    s=replace(s,anchor,anchor+"if(strideHasDurableReview(h))return alert('Cette séance a été arrêtée pour sécurité. Ne la reprends pas sans réévaluation.');")
    # Remove the false affordance on the active screen and Bilan only
    # for the neutral marker. Native unflagged data retain original UI.
    s=replace(s,"(a.partial&&coachScreenAllows(d.coachScreen)?btn('Reprendre','resumeStopped()'):'')",
                "(a.partial&&coachScreenAllows(d.coachScreen)&&!strideHasDurableReview(a)?btn('Reprendre','resumeStopped()'):'')")
    s=replace(s,"+btn(d.active.partial?'Continuer ma séance':'Retour',d.active.partial?'resumeStopped()':'document.getElementById(\"feedbackdialog\").remove()')",
                "+(strideHasDurableReview(d.active)?'':btn(d.active.partial?'Continuer ma séance':'Retour',d.active.partial?'resumeStopped()':'document.getElementById(\"feedbackdialog\").remove()'))")
    return s

def stage_classic(source,target):
    target.mkdir()
    for artifact in source.iterdir():
        if artifact.name not in {'index.html','sw.js'}:(target/artifact.name).symlink_to(artifact)
    (target/'index.html').write_text(compatible_source((source/'index.html').read_text()))
    (target/'sw.js').write_text(replace((source/'sw.js').read_text(),'stride-demo-current-v1.0.186-r239-catalogue-5',CLASSIC_CACHE))

def stage_writer(transform):
    # Run after the already isolated archived fixture transforms. Store
    # the marker atomically with the existing stop, not in profile-wide
    # health settings. Do not rewrite A or make B look performed.
    with transform.open('a') as f:
        f.write(r"""
change('live-fixture-bridge',
 ("  const data={...cur.profile.data,active};", """ + repr("""  const data={...cur.profile.data,active};
  if(active.pairStopReason==='health_hold'){
   const at=active.stoppedAt;
   if(!Number.isSafeInteger(at)||at<=0)return false;
   data.active={...active,skipEvents:[...(active.skipEvents||[]),
    {reason:'restriction',healthReview:'health_review_required_v1',date:at}]};
  }""") + """))
""")
