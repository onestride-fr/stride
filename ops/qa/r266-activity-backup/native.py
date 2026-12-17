import os, struct, zlib, tempfile
os.environ['QA_LEVEL']='regular'
exec(open('fixture.py').read().split('def add_fatigue(page):',1)[0])
from playwright.sync_api import expect
def go(p,route):p.locator('nav button[data-route="'+route+'"]').click()
def panel(p,name):
 go(p,'home')
 p.get_by_role('button',name='Menu',exact=True).click()
 p.locator('dialog[open]').get_by_role('button',name=name,exact=True).click()
def sport(p,typ=None,minutes=None,effort=None,minute=0):
 go(p,'home')
 p.locator('[data-stride-program-roadmap]').click()
 p.get_by_role('button',name='Détails du programme et calendrier').click()
 p.get_by_role('button',name='Sport hors OneStride',exact=True).click()
 dlg=p.locator('#activitydialog[open]')
 expect(dlg).to_be_visible()
 if typ:
  p.clock.set_fixed_time(t0+timedelta(minutes=minute))
  dlg.locator('#exttype').select_option(typ)
  dlg.locator('#extdate').fill('2026-01-05T18:'+str(minute).zfill(2))
  dlg.locator('#extminutes').fill(str(minutes))
  dlg.locator('#exteffort').select_option(effort)
  dlg.get_by_role('button',name='Enregistrer',exact=True).click()
 return dlg
def png(r,g,b):
 def chunk(tag,data):
  return struct.pack('>I',len(data))+tag+data+struct.pack('>I',zlib.crc32(tag+data))
 return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>2I5B',6,6,8,2,0,0,0))+chunk(b'IDAT',zlib.compress((b'\0'+bytes([r,g,b])*6)*6))+chunk(b'IEND',b'')
def dl(p,label):
 with p.expect_download() as dload:
  p.locator('#healthbackup[open]').get_by_role('button',name=label,exact=True).click()
 return dload.value.path().read_bytes()
def choose(p,drawer,payload):
 with p.expect_file_chooser() as ev:
  drawer.get_by_role('button',name='Restaurer une sauvegarde',exact=True).click()
 ev.value.set_files({'name':'témoin-local.json','mimeType':'application/json','buffer':payload})
with sync_playwright() as w:
 browser=w.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 outbound=[]
 def context():
  c=browser.new_context(accept_downloads=True,viewport={'width':420,'height':860},timezone_id='UTC')
  c.on('request',lambda q: outbound.append(q.method) if not q.url.startswith(origin) and q.method not in ('GET','HEAD') else None)
  return c
 a=context();p=a.new_page();prep(p)
 p.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
 for typ,mins,eff,minu in [('cycling',53,'easy',2),('running',41,'hard',9)]:
  sport(p,typ,mins,eff,minu).get_by_role('button',name='Fermer',exact=True).click()
  p.keyboard.press('Escape')
  expect(p.locator('#programdialog[open]')).to_have_count(0)
 rows=p.evaluate('externalSportEvents()')
 assert [(e['type'],e['minutes'],e['effort'],e['date']) for e in rows]==[
  ('cycling',53,'easy',int((t0+timedelta(minutes=2)).timestamp()*1000)),
  ('running',41,'hard',int((t0+timedelta(minutes=9)).timestamp()*1000))]
 assert p.evaluate('d.history.length===0 && d.program.completed===0')
 # Upload separate, synthetic image bytes through the two real pickers.
 panel(p,'Verrouillage du profil')
 p.locator('#profilepicker[open] input[type=file]').set_input_files({'name':'avatar-fixture.png','mimeType':'image/png','buffer':png(31,90,100)})
 p.wait_for_function("profiles.items[profiles.current].avatar?.startsWith('data:image/jpeg')")
 p.keyboard.press('Escape')
 go(p,'health')
 p.get_by_role('button',name='Mes photos',exact=True).click()
 p.locator('#healthphotos[open] input[type=file]').set_input_files({'name':'progress-fixture.png','mimeType':'image/png','buffer':png(90,80,20)})
 p.wait_for_function("d.photos[0]?.data?.startsWith('data:image/jpeg')")
 avatar,photos=p.evaluate('[profiles.items[profiles.current].avatar,d.photos]')
 assert avatar!=photos[0]['data']
 print('ROUTES',p.evaluate("({pilot:!!window.StrideBackupPilot,preview:!!window.StrideBackupPreview,google:!!window.StrideGooglePilot})"),flush=True)
 panel(p,'Sauvegarde et restauration')
 single=dl(p,'Exporter le profil actif'); allfile=dl(p,'Exporter tous les profils')
 s=json.loads(single);m=json.loads(allfile)
 assert s['data']['externalSports']==m['items'][0]['data']['externalSports']==rows
 assert s['data']['photos']==m['items'][0]['data']['photos']==photos
 assert 'avatar' not in s and m['items'][0]['avatar']==avatar and 'credential' not in m['items'][0]
 b=context();q=b.new_page()
 prompts=[]
 q.on('dialog',lambda d:(prompts.append(d.message),d.accept()))
 q.goto(origin,wait_until='domcontentloaded');q.clock.set_fixed_time(t0+timedelta(minutes=30))
 q.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
 expect(q.locator('.routewelcome')).to_be_visible()
 assert q.evaluate('!profiles.current && Object.keys(profiles.items).length===0')
 cut=True
 resp=q.reload(wait_until='domcontentloaded')
 assert hashlib.sha256(resp.body()).hexdigest()==hashlib.sha256((root/'index.html').read_bytes()).hexdigest()
 choose(q,q.locator('.routewelcome'),single)
 q.wait_for_function('document.getElementById("welcomeRestore").value===""')
 assert any('Crée un profil' in x for x in prompts)
 assert q.evaluate('!profiles.current') 
 choose(q,q.locator('.routewelcome'),allfile)
 q.wait_for_function('!!profiles.current && d.externalSports?.length===2')
 assert q.evaluate('externalSportEvents()')==rows
 assert q.evaluate('[profiles.items[profiles.current].avatar,d.photos]')==[avatar,photos]
 assert q.evaluate('d.program.completed===0 && d.history.length===0')
 q.reload(wait_until='domcontentloaded')
 assert q.evaluate('externalSportEvents()')==rows
 # Make a native edit on the blank-restored device, then prove active-profile import overwrites only that profile data and restores the exact date, effort and id.
 dlg=sport(q);dlg.get_by_role('button',name='Supprimer',exact=True).first.click()
 dlg=q.locator('#activitydialog[open]')
 q.wait_for_function('externalSportEvents().length===1')
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 q.keyboard.press('Escape')
 expect(q.locator('#programdialog[open]')).to_have_count(0)
 panel(q,'Sauvegarde et restauration')
 choose(q,q.locator('#healthbackup[open]'),single)
 q.wait_for_function('externalSportEvents().length===2')
 assert q.evaluate('externalSportEvents()')==rows and q.evaluate('[profiles.items[profiles.current].avatar,d.photos]')==[avatar,photos]
 assert networkFailed>0 and not outbound,(networkFailed,outbound)
 print('LOCAL_ROUND_TRIP',{'dateEffortMinutesIds':[(e['type'],e['date'],e['effort'],e['minutes']) for e in rows],'allToColdBlank':True,'singleToBlankRejected':True,'singleToExisting':True,'progressPhotosInFiles':True,'avatarInAllFileOnly':True,'originFailures':networkFailed,'nonlocalWrites':len(outbound)},flush=True)
 browser.close()
