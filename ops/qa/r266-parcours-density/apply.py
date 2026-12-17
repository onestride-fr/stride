"""Small, guarded Parcours/fiche delta. Can follow the Programme-only delta independently."""
from pathlib import Path
import hashlib,sys
d=Path(__file__).parent
p=Path(sys.argv[1]); s=p.read_text()
a=s.index('function strideJourneyPage(')
b=s.index('function strideJourneySetTab(',a)
assert hashlib.sha256(s[a:b].encode()).hexdigest()==(d/'base-pager.sha256').read_text().strip()
s=s[:a]+(d/'pager.js').read_text()+s[b:]
old="const rows=section.querySelector('[data-stride-journey-week-rows]');rows.innerHTML=strideJourneyWeekRows"
assert s.count(old)==1
s=s.replace(old,"const rows=section.querySelector('[data-stride-journey-week-rows]');delete rows.dataset.uxAnchor;rows.innerHTML=strideJourneyWeekRows")
old=">Semaine '+(w+1)+'/'+p.weeks+(w===current?' · actuelle':'')+(w===activeWeek?' · séance en cours':'')"
new=">'+(w+1)+' / '+p.weeks+(w===activeWeek?' · en cours':w===current?' · actuelle':'')"
assert s.count(old)==1
s=s.replace(old,new)
a=s.index('</head>')
assert 'ux266-week-control' in s[:a] and 'stride-consult-instruction-controls' in s[:a]
s=s[:a]+'<style id="stride-parcours-adaptive-density">\n'+(d/'density.css').read_text()+'\n</style>'+s[a:]
p.write_text(s)
