from pathlib import Path
s=Path("edge-stress.py").read_text()
p="  complete()\n  assert page.evaluate('d.history.length')==closed_before+1"
assert s.count(p)==1
s=s.replace(p,p+"""
  facts=page.evaluate('''()=>{const h=d.history.at(-1), p=d.program;return {sites:h.logs.filter(z=>strideSeriesLogged(z)&&z.feel!=='pain').map(z=>({at:z.date||h.end,k:z.k,credits:muscleCredits(z.k)})), caps:Object.fromEntries(goalMuscles.upper.map(m=>[m,goalCap(p,m)]))}}''')
  print(json.dumps({'events':facts,'n':i+1},ensure_ascii=False),flush=True)""")
p='   print(json.dumps({\'edgeCase\':gear,\'session\':i+1,\'countEvidence\':e},ensure_ascii=False),flush=True)'
assert s.count(p)==1
s=s.replace(p,p+"""
   if i==4:
    scope=page.evaluate('''()=>{const p=d.program,t=Date.now(),start=new Date(t);start.setHours(0,0,0,0);start.setDate(start.getDate()-6);const bound=Math.min(+start,t-7*86400000+4*3600000); const original=JSON.stringify([d.program,d.history,d.active]);const two=strideQaComparableUpperEdge({...p,frequency:2},t,bound);const force=strideQaComparableUpperEdge({...p,secondary:['upper','force']},t,bound);return {frequency2:two===null,force:force===null,unmutated:original===JSON.stringify([d.program,d.history,d.active])}}''')
    assert all(scope.values());print(json.dumps({'scopeControls':scope}),flush=True)""")
compile(s,'edge-events.py','exec');Path('edge-events.py').write_text(s)
