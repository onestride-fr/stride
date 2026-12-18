"""Stage a read-only CH17 pilot in an isolated HTML build. No reader changes."""
from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
a="function strideProgressionCue(p,k,dose){"
b=" if(dose?.cycleTarget)return strideCycleTargetText(strideCycleLiveTarget(d.active,p,k,dose,now));"
assert s.count(a)==s.count(b)==1 and "function strideCycleCarryReference(" not in s
h=(Path(__file__).parent/"carry.js").read_text()
m=" const carry=strideCycleCarryReference(p,k,dose,now,gymName());\n if(carry) return carry.state==='consolidate'\n  ?'Ton objectif de répétitions n’a pas encore été atteint sur ce type d’appareil dans cette salle. Retrouve d’abord une exécution stable ; aucune hausse conseillée au début du nouveau cycle.'\n  :'Cycle précédent, même type d’appareil, même salle et même dose : '+carry.kg+' kg était un repère maîtrisé. Reprends-le seulement si le geste reste confortable ; aucune hausse conseillée.';\n"
s=s.replace(a,h+a,1).replace(b,m+b,1)
p.write_text(s)
