"""Classical health-hold reader, no biset dependency. Stage only on local output."""
from pathlib import Path
from argparse import ArgumentParser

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

if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path)
    parser.add_argument('target',type=Path)
    args=parser.parse_args()
    # Read source without modification. A new copy is the only output.
    args.target.mkdir()
    (args.target/'index.html').write_text(compatible_source((args.source/'index.html').read_text()))
