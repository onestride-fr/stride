from pathlib import Path
import subprocess as sp
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import threading, mimetypes, json, hashlib, re
from urllib.parse import unquote,urlparse
from playwright.sync_api import sync_playwright
here=Path(__file__).parent
release='72fb6dfa3797c83f0e7f25c7d99a989c1b496ccd'
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  path=unquote(urlparse(self.path).path).lstrip('/')
  if path in ('','index.html'): raw=(here/'stock.html').read_bytes();typ='text/html'
  elif path=='stride-gym-reports.js':
   raw=(here/path).read_bytes();typ='text/javascript'
  else:
   if not path or '..' in path.split('/'):return self.send_error(404)
   cached=sp.run(['git','show',release+':demo2/'+path],capture_output=True)
   if cached.returncode: return self.send_error(404)
   raw=cached.stdout;typ=mimetypes.guess_type(path)[0] or 'application/octet-stream'
  self.send_response(200);self.send_header('Content-Type',typ);self.send_header('Content-Length',str(len(raw)));self.end_headers();self.wfile.write(raw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
env=f'http://127.0.0.1:{srv.server_port}'
fixture=(here/'fixture.cjs').read_text().split('module.exports')[0]
def seed(p,count,active=False,multiple=False):
 p.evaluate("""([count,active,multiple,source])=>{
  const build=eval('('+source+')'),t=build(count),local=build(0);
  d=t.data;if(!active)d.active=null;
  const profile={avatar:t.avatar,name:t.name,data:d};
  profiles={current:'qa-owner',items:{'qa-owner':profile,...multiple?{'qa-neighbour':{name:'Témoin intact',data:{...local.data,active:null,goalText:'Témoin intact'}}}:{}}};
  gyms={'Salle fictive':{present:['press','row','leg','ham','assistpull','bike'],absent:[]}};
  save();show('home');
 }""",[count,active,multiple,fixture])
def state(p):return p.evaluate("localStorage.getItem(profileKey)")
def close(p):p.locator('#healthbackup[open]').get_by_role('button',name='Fermer',exact=True).click()
def menu(p):
 p.get_by_role('button',name='Menu',exact=True).click()
 p.get_by_role('button',name='Sauvegarde et restauration',exact=True).click()
 return p.locator('#healthbackup[open]')
def input_json(p,obj):
 if not p.locator('#healthbackup[open]').count():menu(p)
 payload=json.dumps(obj,ensure_ascii=False,separators=(',',':')).encode()
 p.locator('#restorefile').set_input_files({'name':'test-one-stride.json','mimeType':'application/json','buffer':payload})
 return len(payload)
def open_page(b):
 c=b.new_context(viewport={'width':390,'height':844},timezone_id='UTC',accept_downloads=True,service_workers='block',locale='fr-FR')
 c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(env) else r.abort())
 p=c.new_page(); p.set_default_timeout(12000);
 log=[];errs=[];p.on('pageerror',lambda e:errs.append(str(e)))
 def on_dialog(d):
  log.append([d.type,d.message]); d.dismiss() if any('QA-CANCEL' in x[1] for x in log) and d.type=='confirm' else d.accept()
 p.on('dialog',on_dialog);p.goto(env,wait_until='domcontentloaded');p.wait_for_function("typeof routeBackup==='function'")
 assert p.evaluate("typeof StrideBackupPilot==='undefined'&&typeof OneStrideAccount==='undefined'")
 return c,p,log,errs
def saved_profile(p,id='qa-owner'):
 return json.loads(state(p))['items'][id]
def evidence(result):print(json.dumps(result,ensure_ascii=False),flush=True)
with sync_playwright() as pw:
 br=pw.chromium.launch(args=['--no-sandbox'])
 c,p,a,errs=open_page(br);seed(p,468,True)
 initial=saved_profile(p)
 dlg=menu(p)
 def download(label):
  with p.expect_download() as e:dlg.get_by_role('button',name=label,exact=True).click()
  d=e.value; f=Path(d.path()); raw=f.read_bytes();return json.loads(raw),len(raw)
 full,total=download('Exporter tous les profils')
 solo,one=download('Exporter le profil actif')
 assert len(full['items'])==1 and full['items'][0]['data']==initial['data']==solo['data']
 assert full['items'][0]['avatar']==initial['avatar'] and 'avatar' not in solo
 assert len(solo['data']['history'])==468 and len(solo['data']['health'])==156
 assert total>220000 and one>220000 and len(solo['data']['photos'])==2 and not errs
 evidence({'test':'r266-local-download','sessions':468,'measures':156,'allBytes':total,'individualBytes':one})
 c.close()
 c,p,a,errs=open_page(br);seed(p,0,False,True)
 before=json.loads(state(p));input_json(p,full)
 p.wait_for_function("Object.keys(profiles.items).length===3")
 p.reload(wait_until='domcontentloaded');p.wait_for_function("typeof routeBackup==='function'")
 after=json.loads(state(p)); added=list(set(after['items'])-set(before['items']))
 assert len(added)==1 and after['current']==before['current'] and all(after['items'][k]==before['items'][k] for k in before['items'])
 restored=after['items'][added[0]]
 assert restored['data']==initial['data'] and restored['avatar']==initial['avatar'] and not errs
 evidence({'test':'r266-local-import-all-then-reload','history':len(restored['data']['history']),'kept_existing':2,'draft':restored['data']['active']['i']})
 c.close()
 c,p,a,errs=open_page(br);seed(p,0,False,True)
 witness=saved_profile(p,'qa-neighbour')
 prior=saved_profile(p)
 input_json(p,solo)
 p.wait_for_function("d.history.length===468")
 assert saved_profile(p)['data']==initial['data'] and saved_profile(p)['avatar']==prior['avatar']
 assert saved_profile(p,'qa-neighbour')==witness and not errs
 evidence({'test':'r266-local-import-individual','history':468,'neighbour_untouched':True})
 c.close()
 c,p,a,errs=open_page(br);seed(p,0,True,True)
 before=state(p);input_json(p,solo)
 p.wait_for_function("document.getElementById('restorefile').value===''")
 assert state(p)==before and any('Termine la séance' in m for _,m in a) and not errs
 evidence({'test':'r266-active-reject','alerts':a})
 c.close()
 for method in ('all','individual','malformed','quit'):
  c,p,a,errs=open_page(br);seed(p,0,False,True);before=state(p)
  if method in ('all','individual'):
   p.evaluate("""()=>{const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,...a){
    if(k===profileKey)throw new DOMException('quota QA','QuotaExceededError');return set.call(this,k,...a)};}""")
  if method=='quit':a.append(['fixture','QA-CANCEL'])
  obj=full if method=='all' else {**solo,'data':{**solo['data'],'history':[{'logs':{} } ]}} if method=='malformed' else solo
  input_json(p,obj);p.wait_for_function("document.getElementById('restorefile').value===''")
  assert before==state(p) and not errs
  if method in ('all','individual'):assert any(re.search('plein|indisponible',m,re.I) for kind,m in a if kind=='alert'),a
  if method=='malformed':assert any('incompatible' in m.lower() for kind,m in a if kind=='alert'),a
  if method=='quit':assert not any(kind=='alert' for kind,m in a),a
  evidence({'test':'r266-failure-'+method,'alerts':a,'unchanged':True})
  c.close()
