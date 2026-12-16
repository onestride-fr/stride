from pathlib import Path
s=Path("run-fifteen.py").read_text()
found="  page.clock.set_fixed_time(t0+timedelta(days=day))"
assert s.count(found)==1
s=s.replace(found,"  if gear=='edge-move' and i==4:day-=1\n  page.clock.set_fixed_time(t0+timedelta(days=day))\n  if i==0 and gear in ('edge','edge-move'):page.evaluate('window.qaUpperWeekEdge=true')")
found="  action=dlg.get_by_role('button',name='Essayer cette rotation')"
assert s.count(found)==1
s=s.replace(found,"""  if i%3==1:
   e=page.evaluate("n=>{coachPrescription(n,d.program,Date.now());return window.qaEdgeCounts||null}",lt)
   print(json.dumps({'edgeCase':gear,'session':i+1,'countEvidence':e},ensure_ascii=False),flush=True)
"""+found)
compile(s,"edge-fifteen.py","exec")
Path("edge-fifteen.py").write_text(s)
