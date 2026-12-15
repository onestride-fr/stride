from pathlib import Path
s=Path('glute-native-run.py').read_text()
start=s.index("  action=dlg.get_by_role(")
end=s.index("  if not page.evaluate('!!d.active'):",start)
s=s[:start]+"""  action=dlg.get_by_role('button',name='Essayer cette rotation')
  offered=page.evaluate('window.qaGluteProtectedProof||null')
  desired=page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)
  if i==1:
   if gear=='legacy':assert not action.count()
   else:
    print(json.dumps({'donorProtected':offered,'scenario':gear},ensure_ascii=False),flush=True)
    if action.count() and gear=='lost':
     page.evaluate("()=>{const g=gyms[d.gym];g.present=g.present.filter(k=>k!=='dbpress');g.absent.push('dbpress')}")
     action.click()
     page.wait_for_function("!d.active&&document.querySelector('[data-qa-paired-preview] [role=status]').textContent.includes('plus applicable')")
     desired=page.evaluate('n=>strideRouteProgramAt(d.program,d.program.completed,n)',lt)
    elif action.count():
     action.click()
     page.wait_for_function('!!d.active')
     desired=offered['planned']
  else:assert not action.count(),i
"""+s[end:]
s=s.replace("  if gear=='lost':assert 'incline' not in actual['plan']","  if gear=='lost':assert 'dbpress' not in actual['plan']; assert i!=1 or 'incline' in actual['plan']")
s=s.replace("  closed_before=page.evaluate('d.history.length')","  if i==2:assert 'hip' in actual['plan'] and 'dbpress' not in actual['plan']\n  closed_before=page.evaluate('d.history.length')")
Path('protected-run.py').write_text(s)
