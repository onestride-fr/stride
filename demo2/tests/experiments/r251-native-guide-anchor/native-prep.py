from pathlib import Path
s=Path('native.py').read_text()
s=s.replace("lt=30 if focus in ('glutes','balanced') else 45","lt=60")
s=s.replace(" for i in range(3 if focus=='glutes' else 6):"," for i in range(1):")
a='  empty_value=None;seen_alt=False'
s=s.replace(a, a+"""
  attested=False;post=False;perturbed=False
  def guide():
   page.get_by_role('button',name='ⓘ Guide',exact=True).click()
   dlg=page.locator('#techdialog[open]');dlg.wait_for();return dlg
  def tripQuota():
   page.evaluate('''()=>{const set=Storage.prototype.setItem;window.guideQAFault=true;Storage.prototype.setItem=function(k,v){if(k===profileKey&&window.guideQAFault)throw new DOMException('QA quota','QuotaExceededError');return set.call(this,k,v)}}''')
""")
a="    now_shift(max(st['rest'],st['now'])+1000)"
s=s.replace(a,"""    if gear=='adjust' and attested and st['k']=='press' and not perturbed:
     page.get_by_role('button',name=__import__('re').compile('Ajouter une série à')).click()
     assert page.locator('.stride-rest-extra-set').get_attribute('aria-pressed')=='true'
     perturbed=True
    if not(gear=='early' and attested and st['k']=='press' and not perturbed):
     now_shift(max(st['rest'],st['now'])+1000)
    else:perturbed=True
""")
a="   kg=page.locator('#kg')"
s=s.replace(a,"""   if st['k']=='press' and not attested:
    now_shift(st['now']+2000)
    dlg=guide()
    if gear=='close':
     dlg.get_by_role('button',name='Retour à la série').click()
    else:
     dlg.get_by_label('Identifiant du poste utilisé').fill('Presse A-01')
     dlg.get_by_label('J’utilise une charge externe, pas une assistance.').check()
     dlg.get_by_role('button',name='Attester ce poste').click()
    dlg.wait_for(state='hidden');attested=True
    if gear=='reload':
     page.reload(wait_until='domcontentloaded')
     page.get_by_role('button',name='Reprendre →',exact=True).click()
    if gear=='work-quota':tripQuota()
    if gear=='venue':page.evaluate("d.gym='Autre salle fictive';gyms[d.gym]={present:['press','row','bike','leg','lat','pec','shoulder','curl'],absent:[]}")
    if gear=='pain':page.locator('#feel').select_option('pain')
   if attested and st['k']!='press' and not post:
    dlg=guide();confirm=dlg.get_by_role('button',name='Confirmer la technique')
    if gear in ('ok','finish-quota'):
     assert confirm.count()==1, page.evaluate('window.qaGuideTrace')
     dlg.get_by_role('checkbox').check();confirm.click()
    elif gear=='station':
     assert confirm.count()==1, page.evaluate('window.qaGuideTrace')
     dlg.get_by_role('button',name='Poste ou type de charge changé').click()
    else:
     assert not confirm.count(), (gear,page.evaluate('window.qaGuideTrace'))
     dlg.get_by_role('button',name='Retour à la série').click()
    dlg.wait_for(state='hidden');post=True
   now_shift(page.evaluate('Date.now()')+2000)
   kg=page.locator('#kg')""")
a="   page.locator('#strideWorkSetAction').click()"
s=s.replace(a,a+"""
   if gear=='interrupt' and attested:
    page.get_by_role('button',name='Terminer',exact=True).click()
    page.get_by_role('button',name='Continuer ma séance',exact=True).click()
    assert page.evaluate("window.qaGuideReceipt===null && window.qaGuideTrace.some(x=>x.reason==='stop-requested')")
    print(json.dumps({'mode':gear,'trace':page.evaluate('window.qaGuideTrace'),'receipt':None}),flush=True);return 'stop'
   if gear=='work-quota' and attested:
    assert page.evaluate("window.qaGuideReceipt===null && window.qaGuideTrace.some(x=>x.reason==='work-persistence-or-context')")
    print(json.dumps({'mode':gear,'trace':page.evaluate('window.qaGuideTrace'),'receipt':None}),flush=True);return 'stop'
   if gear=='pain' and attested:
    assert page.evaluate('d.active.partial && window.qaGuideReceipt===null')
    print(json.dumps({'mode':gear,'trace':page.evaluate('window.qaGuideTrace'),'receipt':None}),flush=True);return 'stop'
""")
a="  page.get_by_role('button',name='Enregistrer mon bilan').click()"
s=s.replace(a,"""  now_shift(page.evaluate('Date.now()')+2000)
  if gear=='finish-quota':tripQuota()
  page.get_by_role('button',name='Enregistrer mon bilan').click()
  trace=page.evaluate('window.qaGuideTrace')
  receipt=page.evaluate('window.qaGuideReceipt')
  persisted=page.evaluate("()=>{const x=JSON.parse(localStorage.getItem(profileKey));return JSON.stringify(x).includes('Presse A-01')}")
  assert not persisted
  if gear=='ok':
   assert receipt and receipt['station']=='Presse A-01',trace
   assert [x['event'] for x in trace if x['event']!='discard']==['guide-station','native-set','native-rest','native-set','native-rest','native-set','guide-technique','native-journal'],trace
  else:assert not receipt,trace
  if gear=='station':assert any(x['reason']=='station-or-load-changed' for x in trace),trace
  if gear=='finish-quota':assert any(x['reason']=='journal-not-saved' for x in trace),trace
  print(json.dumps({'mode':gear,'trace':trace,'receipt':receipt,'proofNeverPersisted':not persisted},ensure_ascii=False),flush=True)
""")
s=s.replace("  cancelled=complete()","  cancelled=complete()\n  if cancelled=='stop':break")
s=s.replace(" page=ctx.new_page()", " page=ctx.new_page();page.set_default_timeout(7500);page.on('pageerror',lambda e:print('PAGE ERROR',e,flush=True))")
compile(s,'guide-native.py','exec');Path('guide-native.py').write_text(s)
