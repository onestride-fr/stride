from pathlib import Path
s=Path('ticket-trial.py').read_text()
s=s.replace("('date','duration','venue','future','expiry','closed')","('date','duration','venue','future','expiry','closed','legacy')")
s=s.replace("  if i==3:\n   print(json.dumps", '''  if i==2 and gear=='legacy':
   snapshot=page.evaluate('JSON.stringify(d.active)')
   page.evaluate("window.strideWeekQaOptIn=true;strideUpcomingSession(3)")
   assert page.evaluate('JSON.stringify(d.active)')==snapshot
   assert not page.locator('#strideUpcomingSession[open]').count()
   page.reload(wait_until='domcontentloaded')
   assert page.evaluate('JSON.stringify(d.active)')==snapshot
   page.get_by_role('button',name='Reprendre',exact=False).first.click()
   assert page.evaluate('JSON.stringify(d.active)')==snapshot
   print(json.dumps({'legacyActiveResumedUnchanged':True}),flush=True)
  if i==3:
   print(json.dumps''')
Path('legacy-trial.py').write_text(s)
