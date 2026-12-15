from pathlib import Path
s=Path('trial.py').read_text()
s=s.replace('  dlg.evaluate(\'(x)=>x.close()\')\n  page.evaluate("show(\'home\')")',"""  direct=i==3 and gear in ('normal','return')
  future=None
  if i==3 and gear=='expiry':
   page.clock.set_fixed_time(t0+timedelta(days=7,minutes=2))
   dlg.get_by_role('button',name='Démarrer cette séance').click()
   page.wait_for_function("!d.active && document.querySelector('[data-stride-joint-status]').textContent.includes('Le contexte a changé')")
   assert dlg.get_by_role('button',name='Démarrer cette séance').count()==0
  if not direct or gear=='return':dlg.get_by_role('button',name='Fermer',exact=True).click()
  if i==3 and gear in ('future','return'):
   page.locator('button[onclick="strideUpcomingSession(4)"]').click()
   future=page.locator('#strideUpcomingSession[open]')
   future.wait_for()
   assert not future.get_by_role('button',name='Démarrer cette séance').count()
   future.get_by_role('button',name='Fermer',exact=True).click()
   if gear=='return':
    page.locator('button[onclick="strideUpcomingSession()"]').click()
    dlg.wait_for()
    assert dlg.get_by_role('button',name='Démarrer cette séance').count()==1
    desired=page.evaluate('window.strideWeekQaPreview')
  if not direct:page.evaluate("show('home')")
""")
s=s.replace("('date','duration','venue')","('date','duration','venue','future','expiry','closed')")
s=s.replace("  page.get_by_role('button',name='C’est parti',exact=False).first.click()","""  if direct:
   assert dlg.locator('[data-stride-joint-status]').is_visible()
   dlg.get_by_role('button',name='Démarrer cette séance').click()
  else:page.get_by_role('button',name='C’est parti',exact=False).first.click()""")
s=s.replace("   snapshot=page.evaluate('JSON.stringify(d.active)')","""   snapshot=page.evaluate('JSON.stringify(d.active)')
   if gear=='normal':
    page.evaluate('strideUpcomingSession(4)')
    assert page.evaluate('JSON.stringify(d.active)')==snapshot
    assert not page.locator('#strideUpcomingSession[open]').count()""")
Path('ticket-trial.py').write_text(s)
