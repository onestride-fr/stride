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
 if(a?.partial!==true||!Number.isSafeInteger(a.start)||a.start<=0||
    !Number.isSafeInteger(a.stoppedAt)||a.stoppedAt<a.start||
    (a.end!=null&&(!Number.isSafeInteger(a.end)||a.end<a.stoppedAt)))return false;
 return (Array.isArray(a.skipEvents)?a.skipEvents:[]).some(z=>
  z!==null&&typeof z==='object'&&!Array.isArray(z)&&Object.keys(z).length===3&&
  ['reason','healthReview','date'].every(k=>Object.hasOwn(z,k))&&z.reason==='restriction'&&
  z.healthReview==='health_review_required_v1'&&z.date===a.stoppedAt);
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
    s=replace(s,"(coachScreenAllows(d.coachScreen)?btn('Reprendre','resumeStopped()'):'')",
                "(coachScreenAllows(d.coachScreen)&&!strideHasDurableReview(a)?btn('Reprendre','resumeStopped()'):'')")
    s=replace(s,"+btn(d.active.partial?'Continuer ma séance':'Retour',d.active.partial?'resumeStopped()':'document.getElementById(\"feedbackdialog\").remove()')",
                "+(strideHasDurableReview(d.active)?'':btn(d.active.partial?'Continuer ma séance':'Retour',d.active.partial?'resumeStopped()':'document.getElementById(\"feedbackdialog\").remove()'))")
    return s


import sys
d=Path(sys.argv[1])
idx=d/'index.html'
idx.write_text(compatible_source(idx.read_text()))
sw=d/'sw.js'
k=sw.read_text()
import re
m=re.search(r"stride-demo-current-v[^']+-r249-catalogue-5",k)
assert m
sw.write_text(replace(k,m.group(),'stride-demo-current-classic-health-compat-r249-local-only'))
