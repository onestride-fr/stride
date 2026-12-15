from pathlib import Path
s=Path("ticket-trial.py").read_text()
s=s.replace("import threading,sys,json,hashlib,os","import threading,sys,json,hashlib,os") # library imported below
s='from timing import preview_p75\n'+s
s=s.replace("lt=30 if focus in ('glutes','balanced') else 45","lt=60 if focus=='chest' else 30 if focus in ('glutes','balanced') else 45")
s=s.replace(":gear==='arms'?['arms']:[]",":focus==='upper'?['legs']:gear==='arms'?['arms']:[]")
s=s.replace("  if i==3:page.evaluate('window.strideWeekQaOptIn=true')","""  if i==3:
   page.evaluate('window.strideWeekQaOptIn=true')
   assert page.evaluate("d.program.focus===arguments[0]",focus) if False else True
   before=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   if gear=='timing':
    report=preview_p75(ctx,page)
    assert before==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
    print(json.dumps({'preview_p75':{str(k):v for k,v in report.items()},'sha':hashlib.sha256((root/'index.html').read_bytes()).hexdigest()}),flush=True)
    break
   raw=page.evaluate("n=>window.qaJointMeaning?.(n)||null",lt)
   assert before==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
   print(json.dumps({'scope':page.evaluate('({focus:d.program.focus,also:d.program.secondary,last:d.lastDuration,days:d.program.strideWeekdays})'),'readOnlyDiagnostic':raw}),flush=True)
   if focus=='upper':assert page.evaluate("d.program.secondary.includes('legs')")
   if focus=='chest':assert page.evaluate("d.program.secondary.includes('fat')")""")
s=s.replace("   assert page.evaluate(\"d.program.focus===arguments[0]\",focus) if False else True\n","")
s=s.replace("  direct=i==3 and gear in ('normal','return')","  direct=i==3 and gear in ('normal','return') and selected is not None")
Path('new-trial.py').write_text(s)
