import os,json,re,sys
from pathlib import Path
os.environ['QA_LEVEL']='regular'
exec(Path('fixture.py').read_text().split('\ntry:\n with sync_playwright()',1)[0])
from playwright.sync_api import expect
arm=os.environ['FICHE_ARM']
out=Path(os.environ['FICHE_OUTPUT']);out.mkdir(parents=True,exist_ok=True)
def route(p,n):p.locator('nav button[data-route="'+n+'"]').click()
def raw(p):return p.evaluate('JSON.stringify([localStorage.getItem(profileKey),d.program,d.history,d.active,d.strideSessionOrders])')
def intercept(p):
 p.evaluate("""()=>{window.qaFicheWrites=[];const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,...args){if(k===profileKey)qaFicheWrites.push(k);return write.call(this,k,...args)}}""")
def fit(d):
 b=d.evaluate("""e=>{const r=e.getBoundingClientRect();return {right:r.right,bottom:r.bottom,sh:e.scrollHeight,ch:e.clientHeight,sw:e.scrollWidth,cw:e.clientWidth,w:innerWidth,h:innerHeight}}""")
 if arm=='candidate':assert b['sh']<=b['ch']+1 and b['sw']<=b['cw']+1 and b['right']<=b['w']+1 and b['bottom']<=b['h']+1,b
 return b
def exercise(p,row,w,h,state,label=None,exercise_key=''):
 assert row.count()==1
 expect(row).to_be_visible()
 row.click();sheet=p.locator('#strideExerciseInfo[open]');sheet.wait_for()
 box=fit(sheet)
 context=sheet.locator('[data-stride-consult-context]')
 if arm=='candidate':
  expect(context).to_have_attribute('data-stride-consult-context',state)
  assert label in context.inner_text(),(label,context.inner_text())
 else:expect(context).to_have_count(0)
 front,back=sheet.locator('.stride-bike-pilot-front'),sheet.locator('.stride-bike-pilot-back')
 expect(front).to_be_visible();expect(back).to_be_visible()
 colors=[x.evaluate("el=>{const s=getComputedStyle(el);return [s.backgroundColor,s.borderTopWidth,s.boxShadow]}") for x in [front,back]]
 if arm=='candidate':assert colors==[['rgba(0, 0, 0, 0)','0px','none']]*2,colors
 track=sheet.locator('.stride-mannequin-track');expect(track).to_be_visible()
 panels=sheet.locator('[data-stride-zone-inline]')
 assert panels.count()==1 and panels.get_attribute('data-stride-zone-inline')==exercise_key
 coords=[x.bounding_box() for x in [front,track,back]]
 assert coords[0]['x']+coords[0]['width']<=coords[1]['x']+1 and coords[1]['x']+coords[1]['width']<=coords[2]['x']+1,coords
 atlas=sheet.locator('.stride-atlas-image').first
 if atlas.count():
  expect(sheet.locator('[data-pose-state="ready"]').first).to_be_visible(timeout=8000)
  art=atlas.get_attribute('data-pose-original')
  assert art==p.evaluate('k=>strideAvatarAtlasEntry(k).images[0].url',exercise_key),art
  if w==390 or w>h:
   gallery_button=track.locator('.stride-avatar-frame-button').first
   gallery_button.click()
   gallery=p.locator('#strideLargeViewer[open]');gallery.wait_for()
   expect(gallery.locator('[data-pose-state="ready"]').first).to_be_visible(timeout=8000)
   assert gallery.locator('.stride-atlas-image').first.get_attribute('data-pose-original')==art
   gallery.get_by_role('button',name='Fermer',exact=True).click()
  fmt='atlas'
 else:fmt='media fallback'
 choices=sheet.locator('[data-consult-choice]:visible')
 if arm=='candidate':
  if w>=390 and h>w:assert sheet.locator('[data-consult-step]:visible').count()==3,context.inner_text()
  else:assert choices.count()>=3,choices.count()
  if w>h:
   for choice in choices.all():
    metrics=choice.evaluate("""el=>{const range=document.createRange();range.selectNodeContents(el);const rect=el.getBoundingClientRect();return {text:el.innerText,lines:range.getClientRects().length,font:parseFloat(getComputedStyle(el).fontSize),w:rect.width,h:rect.height,overflow:el.scrollWidth>el.clientWidth}}""")
    assert metrics['font']>=14 and metrics['w']>=44 and metrics['h']>=44 and metrics['lines']==1 and not metrics['overflow'],metrics
 for i in range(choices.count()):
  choices.nth(i).click()
  assert sheet.locator('[data-consult-current]').first.inner_text().strip()
  fit(sheet)
 if choices.count()>1:choices.nth(1).click()
 expected_plan=(sheet.locator('h2').inner_text(),fmt)
 p.screenshot(path=str(out/f'{arm}-{state}-{w}x{h}.png'))
 sheet.get_by_role('button',name='Retour à la liste').click()
 expect(sheet).to_have_count(0)
 assert row.evaluate('el=>document.activeElement===el')
 return expected_plan,box
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for width,height,theme,sex in [(320,568,'green','male'),(390,844,'purple','female'),(430,932,'green','male'),(667,375,'green','male')]:
  ctx=br.new_context(viewport={'width':width,'height':height},timezone_id='UTC',has_touch=True)
  p=ctx.new_page();p.set_default_timeout(12000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));prep(p)
  p.evaluate("([theme,sex])=>{d.theme=theme;d.powerCharacter=sex;save();show('home')}",[theme,sex])
  route(p,'journey');intercept(p)
  before=raw(p)
  if arm=='candidate':
   p.get_by_role('button',name='Semaine 2 · à venir',exact=True).click()
  else:
   p.get_by_role('button',name='Semaines').click()
   p.locator('#strideJourneyWeek').select_option('1')
  p.locator('[data-stride-journey-week-rows] > button:visible').first.click()
  dlg=p.locator('#strideUpcomingSession[open]');dlg.wait_for()
  row=dlg.locator('button.stride-exercise-row:visible').filter(has_text=re.compile(r'séries? ×')).first
  expect(row).to_be_visible()
  key=re.search(r"strideExerciseInfo\('([^']+)'",row.get_attribute('onclick'))[1]
  target=row.locator('small',has_text=re.compile('séries? ×')).inner_text()
  expectedZone=p.evaluate('k=>({id:strideZoneSelection(k).id,labels:strideZoneSelection(k).entry.principales})',key)
  assert expectedZone['id']==('amethyst-f' if theme=='purple' else 'emerald-h')
  ex,box=exercise(p,row,width,height,'preview',target,key)
  dlg.get_by_role('button',name='Retour au parcours').click()
  if arm=='candidate':expect(p.locator('.os-par-week')).to_have_attribute('data-par-selected','1')
  else:expect(p.locator('#strideJourneyWeek')).to_have_value('1')
  assert raw(p)==before and p.evaluate('qaFicheWrites.length===0')
  route(p,'home');p.get_by_role('button',name='C’est parti',exact=False).first.click();p.wait_for_function('!!d.active')
  batch(p);finish(p)
  route(p,'history');p.locator('#sessionpage button[onclick^="sessionDetail"]').first.click()
  preview=p.locator('#sessionpage .sessiondetail')
  preview.wait_for()
  hist=preview.locator('button.ux266-journal-exercise').filter(has_text=re.compile('Chest Press|Développé|Tirage|Presse|Row',re.I)).first
  expect(hist).to_be_visible()
  hist_key=re.search(r"strideExerciseInfo\('([^']+)'",hist.get_attribute('onclick'))[1]
  summary=hist.locator('xpath=ancestor::section[1]').locator('.journal-target').inner_text()
  before=raw(p);p.evaluate('qaFicheWrites.length=0')
  hist_ex,hbox=exercise(p,hist,width,height,'history',summary,hist_key)
  if arm=='candidate':
   actual=p.evaluate("""k=>{
    const row=d.history[0].logs.filter(z=>z.k===k&&z.status==='complete'&&z.reps>0).at(-1);
    return row?row.kg:null;
   }""",hist_key)
   if actual is not None:assert actual==20,actual
   attrs=hist.get_attribute('data-consult-secondary') or ''
   assert 'Dernière série validée :' in attrs and '20 kg notés' in attrs,attrs
  assert raw(p)==before and p.evaluate('qaFicheWrites.length===0')
  assert not errors,errors
  print('FICHE_NATIVE',json.dumps({'arm':arm,'size':[width,height],'theme':theme,'planned':ex,'history':hist_ex,'zone':expectedZone,'fit':[box,hbox],'weeksKept':True,'writes':0},ensure_ascii=False),flush=True)
  ctx.close()
