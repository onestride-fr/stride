"""Native stock comparison for failed one-off closures. No installed bridge."""
from pathlib import Path
parent=Path(__file__).resolve().parent.parent/'reconcile'
exec((parent/'run.py').read_text().split('audit=(here')[0].replace('here=Path(__file__).resolve().parent','here=parent'))
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for partial in [False,True]:
  c,old,p,tab=start(b)
  p.evaluate("goalEditor()")
  p.locator('[onclick="strideOnceDialog()"]').first.click()
  p.select_option('#onceFocus','upper')
  p.locator('[onclick="strideSaveOnce()"]').first.click()
  launch60(p)
  assert p.evaluate('!!d.active.once')
  batch(p,stop_after_set=partial)
  if partial:p.evaluate('stopSession()')
  else:p.locator('button[onclick="finish()"]').click(force=True)
  p.locator('#fd').select_option('easy')
  p.locator('#ff').select_option('low')
  before=p.evaluate('localStorage.getItem(profileKey)')
  p.evaluate("""()=>{
   const set=Storage.prototype.setItem;
   window.rejections=0;
   Storage.prototype.setItem=function(k,v){
    if(k===profileKey){window.rejections++;throw new DOMException('QA','QuotaExceededError')}
    return set.call(this,k,v)
   }
  }""")
  p.get_by_role('button',name='Enregistrer mon bilan').click(force=True)
  view=p.evaluate('({history:d.history.length,active:!!d.active,dialog:!!document.querySelector("#feedbackdialog"),refused:rejections})')
  assert view['refused'] and not view['active'] and not view['dialog'] and view['history']==2
  assert p.evaluate('localStorage.getItem(profileKey)')==before
  reload_offline(p,candidate)
  persisted=p.evaluate('({history:d.history.length,active:!!d.active,logs:d.active.logs.length})')
  assert persisted['history']==1 and persisted['active']
  print(json.dumps(dict(stockOncePartial=partial,view=view,reopened=persisted)),flush=True)
  c.close()
 b.close()
srv.shutdown()
