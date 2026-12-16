"""Neutral health-hold interoperability for the r251 candidate."""
from pathlib import Path


def replace(s,old,new):
    if s.count(old)!=1: raise ValueError(f'Unexpected compatibility anchor: {old}')
    return s.replace(old,new)

def compatible_source(s):
    # Read only one explicitly tagged durable event. No free text, cause,
    # movement name, diagnostic code, or ordinary fatigue interpretation.
    anchor='function strideInterruptedForHealth(a){\n'
    s=replace(s,anchor,
      """// Reader-only compatibility. Do not interpret the marker as a pain report
// or amend the archived session. Invalid/ordinary legacy events keep old semantics.
function strideIsDurableReviewEvent(a,z){
 return a?.partial===true&&Number.isSafeInteger(a.start)&&a.start>0&&
  Number.isSafeInteger(a.stoppedAt)&&a.stoppedAt>=a.start&&
  (a.end==null||(Number.isSafeInteger(a.end)&&a.end>=a.stoppedAt))&&
  z!==null&&typeof z==='object'&&!Array.isArray(z)&&Object.keys(z).length===3&&
  ['reason','healthReview','date'].every(k=>Object.hasOwn(z,k))&&z.reason==='restriction'&&
  z.healthReview==='health_review_required_v1'&&z.date===a.stoppedAt;
}
function strideHasDurableReview(a){
 return (Array.isArray(a?.skipEvents)?a.skipEvents:[]).some(z=>strideIsDurableReviewEvent(a,z));
}
function strideInterruptedForHealth(a){
""")
    anchor="function strideCanResume(h){return !!h&&!d.active"
    s=replace(s,anchor,anchor+"&&!strideHasDurableReview(h)")
    anchor="(o.skipEvents==null||records(o.skipEvents));"
    s=replace(s,anchor,"(o.skipEvents==null||(Array.isArray(o.skipEvents)&&o.skipEvents.every(row=>\\n     (object(row)&&key(row.k))||strideIsDurableReviewEvent(o,row))));".replace('\\n','\n'))
    # Keep generic resume messaging for untagged legacy interruptions.
    anchor="function resumeStopped(){let a=d.active;if(!a?.partial)return;"
    s=replace(s,anchor,anchor+"if(strideHasDurableReview(a))return alert('Cette séance a été arrêtée pour sécurité. Ne la reprends pas sans réévaluation.');")
    anchor="reopenSession=function(i){\n const owner=profiles.current, source=d;\n const h=d.history[i];"
    s=replace(s,anchor,anchor+"if(strideHasDurableReview(h))return alert('Cette séance a été arrêtée pour sécurité. Ne la reprends pas sans réévaluation.');")
    anchor=" if(!confirm(message+stationNote))return;\n if(profiles.current!==owner||d!==source||d.active||d.history[i]!==h"
    s=replace(s,anchor," if(!confirm(message+stationNote))return;\n if(strideHasDurableReview(h))return alert('Cette séance a été arrêtée pour sécurité. Ne la reprends pas sans réévaluation.');\n if(profiles.current!==owner||d!==source||d.active||d.history[i]!==h")
    # Remove the false affordance on the active screen and Bilan only
    # for the neutral marker. Native unflagged data retain original UI.
    s=replace(s,"(coachScreenAllows(d.coachScreen)?btn('Reprendre','resumeStopped()'):'')",
                "(coachScreenAllows(d.coachScreen)&&!strideHasDurableReview(a)?btn('Reprendre','resumeStopped()'):'')")
    s=replace(s,"+btn(d.active.partial?'Continuer ma séance':'Retour',d.active.partial?'resumeStopped()':'document.getElementById(\"feedbackdialog\").remove()')",
                "+(strideHasDurableReview(d.active)?'':btn(d.active.partial?'Continuer ma séance':'Retour',d.active.partial?'resumeStopped()':'document.getElementById(\"feedbackdialog\").remove()'))")
    return s


if __name__=='__main__':
    import sys
    idx=Path(sys.argv[1])/'index.html'
    idx.write_text(compatible_source(idx.read_text()))
