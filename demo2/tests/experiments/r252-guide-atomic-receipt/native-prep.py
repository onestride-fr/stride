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
assert s.count(a)==1
s=s.replace(a,"""    if gear=='adjust' and attested and st['k']=='press' and not perturbed:
     page.get_by_role('button',name=__import__('re').compile('Ajouter une série à')).click()
     assert page.locator('.stride-rest-extra-set').get_attribute('aria-pressed')=='true'
     perturbed=True
    if not(gear=='early' and attested and st['k']=='press' and not perturbed):
     now_shift(max(st['rest'],st['now'])+(6500 if gear=='delayed' else 1000))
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
   if gear=='restart' and attested and st['k']=='press' and not perturbed and page.evaluate('d.active.s>0'):
    perturbed=True
    old=page.evaluate('d.active.start')
    now_shift(page.evaluate('Date.now()')+2000)
    page.locator('button[onclick*="optionsdialog"]').first.click()
    page.get_by_role('button',name='Recommencer la séance',exact=True).click()
    try:page.wait_for_function('old=>d.active?.start>old',arg=old,timeout=3500)
    except Exception:
     print(json.dumps({'restartFailure':dialogs,'facts':page.evaluate("()=>({secure:isSecureContext,crypto:!!crypto.subtle,input:strideUnstartedSessionHasInput(),current:Date.now(),previous:d.active?.start,mismatch:(()=>{const x=JSON.parse(localStorage.getItem(profileKey)),other=x.items[profiles.current].data;return {ownerMatches:x.current===profiles.current,diff:Object.keys({...d,...other}).filter(k=>JSON.stringify(d[k])!==JSON.stringify(other[k]))}})(),history:d.history.length})")}),flush=True)
     raise
    assert page.evaluate('d.active.logs.length===0 && window.qaGuideReceipt===null')
    continue
   if attested and st['k']!='press' and not post:
    dlg=guide();confirm=dlg.get_by_role('button',name='Confirmer la technique')
    if gear in ('ok','delayed','double','finish-quota'):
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
    assert page.evaluate("window.qaGuideReceipt===null && window.qaGuideTrace.some(x=>x.reason==='work-not-committed')")
    print(json.dumps({'mode':gear,'trace':page.evaluate('window.qaGuideTrace'),'receipt':None}),flush=True);return 'stop'
   if gear=='pain' and attested:
    assert page.evaluate('d.active.partial && window.qaGuideReceipt===null')
    print(json.dumps({'mode':gear,'trace':page.evaluate('window.qaGuideTrace'),'receipt':None}),flush=True);return 'stop'
""")
a="  page.get_by_role('button',name='Enregistrer mon bilan').click()"
s=s.replace(a,"""  now_shift(page.evaluate('Date.now()')+2000)
  before=page.evaluate('JSON.stringify([d.active,d.history,d.program])')
  disk=page.evaluate('localStorage.getItem(profileKey)')
  if gear=='finish-quota':tripQuota()
  save_button=page.get_by_role('button',name='Enregistrer mon bilan')
  if gear=='double':save_button.evaluate('(x)=>{x.click();x.click()}')
  else:save_button.click()
  if gear=='finish-quota':
   assert before==page.evaluate('JSON.stringify([d.active,d.history,d.program])')
   assert disk==page.evaluate('localStorage.getItem(profileKey)')
   assert page.locator('#feedbackdialog[open]').count()==1
   page.evaluate('window.guideQAFault=false')
   save_button.click()
  trace=page.evaluate('window.qaGuideTrace')
  receipt=page.evaluate('window.qaGuideReceipt')
  stored=page.evaluate("()=>{const x=JSON.parse(localStorage.getItem(profileKey));return x.items[profiles.current].data.history.map(row=>row.strideQaGuideEvidenceV1||null)}")
  if gear in ('ok','delayed','double'):
   assert receipt and receipt['station']=='Presse A-01',trace
   assert stored==[receipt], stored
   assert [x['event'] for x in trace if x['event']!='discard']==['guide-station','native-set','native-rest','native-set','native-rest','native-set','guide-technique','native-journal'],trace
   probe=page.evaluate('window.qaGuideReaderProbe()')
   assert probe.pop('readOnly')
   assert probe.pop('match')['kind']=='same-context-technique' and all(x is None for x in probe.values()),probe
   print(json.dumps({'matchedActualArchive':True,'syntheticFutureProposal':True,'refusals':list(probe)}),flush=True)
   page.reload(wait_until='domcontentloaded')
   assert page.evaluate('!window.qaGuideReaderProbe')
   assert page.evaluate('window.qaGuideReceipt===null && d.history.at(-1).strideQaGuideEvidenceV1?.v===1')
  else:assert not receipt and stored==[None],(trace,stored)
  if gear=='station':assert any(x['reason']=='station-or-load-changed' for x in trace),trace
  if gear=='finish-quota':assert any(x['reason']=='journal-not-saved' for x in trace) and any(x['event']=='native-journal-without-proof' for x in trace),trace
  print(json.dumps({'mode':gear,'trace':trace,'receipt':receipt,'stored':stored},ensure_ascii=False),flush=True)
""")
s=s.replace("  cancelled=complete()","  cancelled=complete()\n  if cancelled=='stop':break")
s=s.replace(" page=ctx.new_page()", " page=ctx.new_page();page.set_default_timeout(7500);page.on('pageerror',lambda e:print('PAGE ERROR',e,flush=True))")
compile(s,'guide-native.py','exec');Path('guide-native.py').write_text(s)
