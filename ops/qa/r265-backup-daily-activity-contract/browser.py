from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
import os,threading,sys,json,hashlib
stock,parts=map(Path,sys.argv[1:3])
here=Path(__file__).parent
def module(s):
 return "(function(){const module={exports:{}};\n"+s+"\nreturn module.exports;})()"
bundle="const qaV4="+module((parts/'v4.cjs').read_text())+";\nconst qaM="+module((parts/'model.cjs').read_text())+";\nconst qaC="+module((here/'activity-contract.cjs').read_text())+".createDailyAdapter(qaV4,qaM);\n"+(here/'browser-fixture.js').read_text()
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(stock),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
value={'version':1,'habits':{'work':{'context':'work-seated','daysPerWeek':5},'walk':{'context':'walk','minutes':22},'bike':{'context':'bike','effort':'moderate'},'ebike':{'context':'ebike','daysPerWeek':3,'effort':'easy','assistance':'high'}},'event':{'context':'ebike','affected':'legs','effort':'hard','usualComparison':'more-than-usual','endedAt':1767636000000}}
oldvalue={'version':1,'habits':{'walk':{'context':'walk','minutes':10}}}
unknown={'version':7,'habits':[],'memo':'NE_PAS_EXPORTER_OPAQUE'}
def seed(page,who,habit):
 page.goto(origin,wait_until='domcontentloaded')
 page.evaluate("""({who,habit,unknown})=>{
  const defaults={gym:'QA',birthDate:'1990-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,strideProgramRemoved:true,history:[],health:[],photos:[],readiness:[],settings:{},coachScreen:'none',active:null};
  d={...defaults,photos:[{date:'FICTIF',data:'data:image/png;base64,QA_PHOTO_NE_PAS_EXPORTER'}],avatarToken:'PRIVATE_NE_PAS_EXPORTER'};
  if(habit!==null)d.strideDailyActivity=habit;
  gyms={QA:{present:['bike','press','row','leg'],absent:[]}};
  profiles={current:who,items:{[who]:{name:'Fictif '+who+' NOM_NE_PAS_EXPORTER',data:d},other:{name:'Témoin opaque',data:{...defaults,strideDailyActivity:unknown}}}};
  save();bootProfile();
 }""",{'who':who,'habit':habit,'unknown':unknown})
def snapshot(p):return p.evaluate('localStorage.getItem(profileKey)')
def open_backup(p,qa=True):
 if not p.locator('#healthbackup[open]').count():
  p.locator('nav [data-route="home"]').click()
  p.locator('button[onclick="routeMenu()"]').click()
  p.get_by_role('button',name='Sauvegarde et restauration',exact=True).click()
 dlg=p.locator('#healthbackup[open]');dlg.wait_for()
 if qa:
  if not p.evaluate("typeof mountActivityFixture==='function'"):p.add_script_tag(content=bundle)
  dlg.evaluate("(x)=>mountActivityFixture(x,qaV4,qaC)")
 return dlg
def export(p,dlg,clear=False):
 if clear:dlg.locator('[data-qa-clear]').check()
 with p.expect_download() as sign:dlg.locator('[data-qa-export]').click()
 dl=sign.value;assert dl.failure() is None
 raw=dl.path().read_bytes()
 assert b'NE_PAS_EXPORTER' not in raw and b'photos' not in raw
 return raw
def stage(p,dlg,raw,expected):
 with p.expect_file_chooser() as sign:dlg.locator('[data-qa-import]').click()
 sign.value.set_files({'name':'activite.json','mimeType':'application/json','buffer':raw})
 p.wait_for_function("(s)=>document.querySelector('[data-qa-status]')?.textContent.includes(s)",arg=expected)
def field(p,who):
 return json.loads(snapshot(p))['items'][who]['data'].get('strideDailyActivity')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 # Two logical devices with independent browser storage. No transport.
 a=b.new_context(accept_downloads=True,viewport={'width':390,'height':844},service_workers='block');p=a.new_page()
 z=b.new_context(accept_downloads=True,viewport={'width':390,'height':844},service_workers='block');q=z.new_page()
 notes=[]
 for page in [p,q]:
  page.set_default_timeout(8000)
  page.on('dialog',lambda d:(notes.append((d.type,d.message)),d.accept()))
 seed(p,'source-device',value);source=open_backup(p)
 src0=snapshot(p);full=export(p,source);assert snapshot(p)==src0
 # r265 without the test adapter does not understand the capsule.
 seed(q,'destination-device',oldvalue);dst0=snapshot(q)
 old=open_backup(q,qa=False)
 with q.expect_file_chooser() as sign:old.get_by_role('button',name='Restaurer une sauvegarde',exact=True).click()
 sign.value.set_files({'name':'activite-v5.json','mimeType':'application/json','buffer':full})
 q.wait_for_function("!document.getElementById('restorefile')?.value")
 assert any('Sauvegarde incompatible' in msg for _,msg in notes) and snapshot(q)==dst0
 target=open_backup(q)
 stage(q,target,full,'Vérifie')
 target.locator('[data-qa-cancel]').click();assert snapshot(q)==dst0
 stage(q,target,b'{oops','Fichier non restauré');assert snapshot(q)==dst0
 stage(q,target,full,'Vérifie')
 q.evaluate("""()=>{window.rawSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey)throw new DOMException('QA','QuotaExceededError');return rawSet.call(this,k,v)}}""")
 target.locator('[data-qa-apply]').click()
 assert 'Stockage indisponible' in target.locator('[data-qa-status]').inner_text() and snapshot(q)==dst0
 q.evaluate('()=>{Storage.prototype.setItem=window.rawSet;delete window.rawSet;}')
 stage(q,target,full,'Vérifie')
 # Simulated second-device sync arrival; there is no real sync server involved.
 remote={'version':1,'habits':{'walk':{'context':'walk','minutes':39}}}
 q.evaluate("""r=>{const p=JSON.parse(localStorage.getItem(profileKey));p.items[p.current].data.strideDailyActivity=r;localStorage.setItem(profileKey,JSON.stringify(p));}""",remote)
 stale=snapshot(q);target.locator('[data-qa-apply]').click()
 assert 'Aucun réglage écrasé' in target.locator('[data-qa-status]').inner_text() and snapshot(q)==stale
 q.reload(wait_until='domcontentloaded');assert field(q,'destination-device')==remote
 target=open_backup(q)
 stage(q,target,full,'Vérifie');target.locator('[data-qa-apply]').click()
 restored=snapshot(q)
 assert field(q,'destination-device')==value and field(q,'other')==unknown and snapshot(p)==src0
 delta=json.loads(restored);raw=json.loads(stale);del delta['items']['destination-device']['data']['strideDailyActivity'];del raw['items']['destination-device']['data']['strideDailyActivity']
 assert delta==raw
 q.reload(wait_until='domcontentloaded');assert snapshot(q)==restored and field(q,'destination-device')==value
 target=open_backup(q)
 v4=q.evaluate("""async()=>JSON.stringify((await qaV4.encode({health:[],history:[]}, {now:1767636000000})).envelope)""").encode()
 stage(q,target,v4,'aucun changement');assert snapshot(q)==restored
 # An absent new capsule also leaves the destination untouched.
 p.evaluate("delete d.strideDailyActivity;save()")
 absent=export(p,source);stage(q,target,absent,'aucun changement');assert snapshot(q)==restored
 clear=export(p,source,True);stage(q,target,clear,'Vérifie');assert field(q,'destination-device')==value
 target.locator('[data-qa-apply]').click();assert field(q,'destination-device') is None and field(q,'other')==unknown
 after_clear=snapshot(q);q.reload(wait_until='domcontentloaded');assert snapshot(q)==after_clear and field(q,'destination-device') is None
 # Legacy stock saves ordinary preferences without rewriting the opaque field.
 assert q.evaluate("!('StrideSalleDailyContext' in window) && typeof qaC==='undefined'")
 q.evaluate('save()');assert field(q,'other')==unknown
 q.evaluate('profilePicker()');q.get_by_role('button',name='Témoin opaque',exact=False).click()
 q.wait_for_function("profiles.current==='other'")
 peer_before=snapshot(q);peer=open_backup(q)
 stage(q,peer,full,'autre version conservé')
 assert peer.locator('[data-qa-apply]').is_disabled() and snapshot(q)==peer_before
 print(json.dumps({'bytes':[len(full),len(absent),len(clear)],'r265LegacyRejected':True,'r265UnknownPreserved':True,'v4NoChange':True,'explicitClearOnly':True,'staleSimulatedConflictRefused':True,'differentContext':True,'quotaAndMalformedPreserved':True,'peerExact':True,'unknownTargetRefused':True},ensure_ascii=False),flush=True)
 b.close()
srv.shutdown()
