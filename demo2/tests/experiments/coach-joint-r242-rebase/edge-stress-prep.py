from pathlib import Path
s=Path("edge-fifteen.py").read_text()
s=s.replace(" for i in range(15):"," for i in range(15 if gear in ('stock','edge') else 6):")
s=s.replace("if i==0 and gear in ('edge','edge-move')","if i==0 and gear!='stock'")
needle="  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')"
assert needle in s
s=s.replace(needle,"""  if gear=='early' and i==4:page.clock.set_fixed_time(t0+timedelta(days=day,hours=-2))
  if gear=='pain' and i==4:page.evaluate("d.painExcluded=['press','incline'];d.movementRestrictions=['push']")
  if gear=='missing' and i==4:page.evaluate("gyms[d.gym].present=gyms[d.gym].present.filter(k=>k!=='incline');gyms[d.gym].absent.push('incline')")
"""+needle)
# At preview time, explicitly clear stale diagnostic: stock may bypass this rule entirely for pain.
s=s.replace("n=>{coachPrescription(n,d.program,Date.now());return window.qaEdgeCounts||null}","n=>{window.qaEdgeCounts=null;coachPrescription(n,d.program,Date.now());return window.qaEdgeCounts||null}")
# Record actual selected dose, estimated time and acute-restriction invariant separately.
s=s.replace("  if focus=='glutes' and i==2:","  if gear=='missing' and i==4:assert 'incline' not in actual['plan']\n  if gear=='pain' and i==4:assert 'incline' not in actual['plan'] and 'press' not in actual['plan']\n  if focus=='glutes' and i==2:")
s=s.replace("'samePrescription':True,'muscles':muscles","'samePrescription':True,'minutes':sum(v['minutes'] for v in actual['details'].values()),'muscles':muscles")
compile(s,'edge-stress.py','exec')
Path('edge-stress.py').write_text(s)
