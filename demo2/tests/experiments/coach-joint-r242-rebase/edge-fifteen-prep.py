from pathlib import Path
s=Path("run-fifteen.py").read_text()
s=s.replace("  page.clock.set_fixed_time(t0+timedelta(days=day))","  if gear=='edge-move' and i==4:day-=1\n  page.clock.set_fixed_time(t0+timedelta(days=day))\n  if i==0 and gear in ('edge','edge-move'):page.evaluate('window.qaUpperWeekEdge=true')")
s=s.replace("  if i==1:","  if i%3==1:")
s=s.replace("  old_history=page.evaluate","  old_history=page.evaluate")
s=s.replace("  muscles=page.evaluate", """  if i%3==1:
   e=page.evaluate("n=>{coachPrescription(n,d.program,Date.now());return window.qaEdgeCounts||null}",lt)
   print(json.dumps({'edgeCase':gear,'session':i+1,'countEvidence':e},ensure_ascii=False),flush=True)
  muscles=page.evaluate""")
Path("edge-fifteen.py").write_text(s)
