import collections,json,pathlib,sys,threading,os,http.server,functools,socket
from playwright.sync_api import sync_playwright,expect
base,candidate=map(pathlib.Path,sys.argv[1:3])
def load(root,name):return json.loads((root/'animation-lab/project-coach'/name).read_text())
p0,p1=load(base,'progress.json'),load(candidate,'progress.json')
l0,l1=load(base,'lots.json'),load(candidate,'lots.json')
assert p1['demo']=='1.0.215 r268' and p0['demo']=='1.0.214 r267'
for key in ['history','date','official','coach','indicators']:assert p1[key]==p0[key],key
assert [z['id'] for z in p0['rows']]==[z['id'] for z in p1['rows']]
assert [z['percent'] for z in p0['rows']]==[z['percent'] for z in p1['rows']]
def ids(l):return [(k,[x['id'] for x in y['lots']]) for k,y in l['rows'].items()]
assert ids(l0)==ids(l1) and l0['related']==l1['related'] and len(ids(l1))==37
assert [[lot['status'] for lot in y['lots']] for y in l0['rows'].values()]==[[lot['status'] for lot in y['lots']] for y in l1['rows'].values()]
assert [i for i,(old,new) in enumerate(zip(p0['rows'],p1['rows']),1) if old!=new]==[6,25,36]
assert [k for k in l0['rows'] if l0['rows'][k]!=l1['rows'][k]]==['6','25','36']
counts=collections.Counter(l['status'] for v in l1['rows'].values() for l in v['lots'])
assert sum(counts.values())==111
print("IDENTITY_AND_COUNTS",counts,flush=True)
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  self.server.requests.append(self.path)
  if self.server.offline:
   self.close_connection=True;self.connection.shutdown(socket.SHUT_RDWR);return
  super().do_GET()
def launch(root):
 server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
 server.requests=[];server.offline=False;threading.Thread(target=server.serve_forever,daemon=True).start()
 return server,f'http://127.0.0.1:{server.server_port}/animation-lab/'
def workshop(page,key):
 page.locator('#labMenuButton').tap()
 page.locator('#lab-tab-'+key).tap()
def coach(page,demo):
 workshop(page,'projet-coach')
 panel=page.locator('#labProjectCoach')
 expect(panel.locator('.project-coach-meta')).to_contain_text('Démo '+demo)
 expect(panel.locator('.project-coach-meta')).to_contain_text('Officielle 1.2.24 r84')
 expect(panel.locator('.project-coach-card:not(.project-coach-related)')).to_have_count(37)
 expect(panel.locator('.project-coach-lot-dashboard')).to_contain_text('111 lots identifiés · 37 chapitres')
 meters=panel.locator('progress').evaluate_all('xs=>xs.map(x=>x.value)')
 marks=panel.locator('.project-coach-tick').evaluate_all('xs=>xs.map(x=>[x.title,x.style.getPropertyValue("--pos"),x.dataset.morning||null])')
 assert len(meters)==38 and len(marks)>37 and meters[0]==69,(len(meters),len(marks),meters[:2])
 return panel,meters,marks
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 old,u0=launch(base);new,u1=launch(candidate)
 for w,h in [(390,844),(667,375)]:
  got=[]
  for n,(server,url,model) in enumerate([(old,u0,p0),(new,u1,p1)]):
   ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True)
   page=ctx.new_page();errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(url)
   panel,meters,marks=coach(page,model['demo'])
   got.append((meters,marks))
   if n:
    for text in ['0b5a1a27','3c7fe1de','5dd0127a','b2c080f6','59ce90e6','35 jours','Retours iPhone']:
     assert text.lower() in panel.text_content().lower(),text
    for state,count in counts.items():
     expect(panel.locator('.project-coach-lot-dashboard [data-state='+state+']')).to_contain_text(str(count)+' ')
   for key,selector in [('qualite-fiabilite','#labQualityReliability'),('personnalisation-partage','#labPersonalisationPartage')]:
    workshop(page,key);root=page.locator(selector);expect(root).to_be_visible()
    expect(root.locator('h2').first).to_be_visible()
    expect(root).not_to_contain_text('Impossible de charger')
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   workshop(page,'projet-coach')
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   if n:
    page.wait_for_function("!!navigator.serviceWorker.controller")
    keys=page.evaluate("(async()=>{const ks=await caches.keys();return await Promise.all(ks.map(async k=>[k,(await (await caches.open(k)).keys()).map(r=>new URL(r.url).pathname)]))})()")
    assert len(keys)==1 and keys[0][1]==['/animation-lab/offline.html'],keys
    server.offline=True
    ctx.set_offline(True)
    page.goto(url+'?qa-offline=1',wait_until='domcontentloaded')
    expect(page.get_by_role('heading',name='Tu es hors connexion')).to_be_visible()
    assert page.locator('#labProjectCoach').count()==0
    ctx.set_offline(False);server.offline=False;page.goto(url);coach(page,p1['demo'])
    print("OFFLINE_ONLY_FALLBACK_AND_FRESH_DATA",w,keys,flush=True)
   assert not errors,errors;ctx.close()
  assert got[0]==got[1]
  print("THREE_WORKSHOPS_AND_IDENTICAL_MARKS",w,h,len(got[1][1]),flush=True)
