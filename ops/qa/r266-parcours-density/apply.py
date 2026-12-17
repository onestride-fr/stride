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
a=s.index('</style>')
assert 'ux266-week-control' in s[:a]
s=s[:a]+(d/'density.css').read_text()+'\n'+s[a:]
p.write_text(s)
