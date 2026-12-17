from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
def replace(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
replace("import threading,sys,json,hashlib,os","import threading,sys,json,hashlib,os\nepisode=os.environ.get('EPISODE','standard')")
replace("   low=os.environ.get('LOW_PRESS')=='1' and focus=='glutes' and j==5 and st['k']=='press'",
"""   low=episode in ('difficulty','pause') and focus=='glutes' and j==5 and st['k']=='press'
   if episode=='bonus' and j==5 and st['k']=='press' and page.evaluate("d.active.s===0"):
    page.evaluate(""" + '"""'+ """()=>{const a=d.active; const n=a.originalPrescription.press.sets; const gym=d.gym;
      // Fixture intentionally duplicates no planned series; a same-day voluntary row should not certify technique.
      if(!a.logs.some(x=>x.qaBonus))a.logs.push({k:'press',kg:20,reps:8,feel:'normal',status:'complete',gym,setNumber:n+1,qaBonus:true});}""" + '"""' + """)""")
replace("for j,offset in enumerate([w*7+j for w in range(3) for j in offsets]):","for j,offset in enumerate([w*7+j for w in range(min(waves,page.evaluate('d.program.weeks'))) for j in offsets]):")
replace("  page.clock.set_fixed_time(t0+timedelta(days=offset))\n  state=program()", """  pause=18 if episode=='pause' and j>=2*freq else 0
  page.clock.set_fixed_time(t0+timedelta(days=offset+pause))
  if episode in ('late','venue') and (j==0 or j==2*freq or j==3*freq):
   page.evaluate(""" + '"""' + """([episode,j,freq])=>{
    const gym='Salle fictive', alt='Salle fictive B';
    const g=gyms[gym];
    if(episode==='late'&&j===0){g.present=g.present.filter(k=>k!=='press');g.absent.push('press')}
    if(episode==='late'&&j===2*freq){g.absent=g.absent.filter(k=>k!=='press');g.present.push('press')}
    if(episode==='venue'&&j===2*freq){gyms[alt]=structuredClone(g);d.gym=alt}
    if(episode==='venue'&&j===3*freq)d.gym=gym;
    save();
   }""" + '"""' + """,[episode,j,freq])
  if episode=='partial' and j==2*freq:
   page.evaluate('()=>{const h=d.history.find(x=>x.sessionNumber===6);h.partial=true;h.closureKind="partial";save();}')
  state=program()""")
replace("  if j==freq:resume_paq()","  if j in (freq,2*freq):resume_paq()")
replace("  summary.append({'technique'", "  summary.append({'gym':page.evaluate('d.gym'),'preference':page.evaluate('d.strideSeriesPreference||null'),'technique'")
replace(" print(json.dumps({'variant':variant,'level':level", " print(json.dumps({'episode':episode,'variant':variant,'level':level")
Path(sys.argv[2]).write_text(s)
