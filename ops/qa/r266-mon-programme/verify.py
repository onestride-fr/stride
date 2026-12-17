from pathlib import Path
import subprocess as sp
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import threading, mimetypes, json, os
from urllib.parse import unquote,urlparse
from playwright.sync_api import sync_playwright
here=Path(__file__).parent
repo=Path(os.environ.get('QA_REPO','/workspace/scratch/23b9fe91f5af/stride')).resolve()
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  path=unquote(urlparse(self.path).path).lstrip('/')
  if path in ('','index.html'): raw=(here/'candidate.html').read_bytes(); typ='text/html'
  else:
   if not path or '..' in path.split('/'):return self.send_error(404)
   cached=sp.run(['git','-C',str(repo),'show','77571df:demo2/'+path],capture_output=True)
   if cached.returncode: return self.send_error(404)
   raw=cached.stdout;typ=mimetypes.guess_type(path)[0] or 'application/octet-stream'
  self.send_response(200);self.send_header('Content-Type',typ);self.send_header('Content-Length',str(len(raw)));self.end_headers();self.wfile.write(raw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
env=f'http://127.0.0.1:{srv.server_port}'
probe="""()=>{let x=document.querySelector('#strideProgramRoadmap'), y=x.querySelector('.os-rm-display');return {vw:innerWidth,vh:innerHeight,h:x.clientHeight,sh:x.scrollHeight,w:x.clientWidth,sw:x.scrollWidth,bh:y.clientHeight,bsh:y.scrollHeight,visible:x.innerText,off:x.getBoundingClientRect().bottom>innerHeight,children:[...x.children].map(c=>[c.className,c.clientWidth,c.scrollWidth,Math.round(c.getBoundingClientRect().right)])}}"""
with sync_playwright() as pw:
 br=pw.chromium.launch(args=['--no-sandbox'])
 for w,h,theme,state in [(320,568,'green','long'),(667,375,'purple','active'),(844,390,'opale','complete'),(320,568,'blue','none'),(390,844,'red','ordinary')]:
  c=br.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True,is_mobile=True,service_workers='block',locale='fr-FR')
  c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(env) else r.abort())
  pg=c.new_page(); errors=[];pg.on('pageerror',lambda e: errors.append(str(e)))
  pg.goto(env,wait_until='domcontentloaded');pg.wait_for_function("typeof show==='function'")
  pg.evaluate("""([theme,state])=>{
   for(const x of document.querySelectorAll('dialog[open]'))x.close();
   d={...d,gym:'QA',theme,birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
   lastDuration:60,level:'regular',strideResistanceExperience:'familiar',coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{},active:null,strideOnce:null,strideBackupRecovery:null};
   profiles={current:'test',items:{test:{name:'Profil fictif',data:d}}};
   gyms={QA:{present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')),absent:[]}};
   const p={...recommendProgram(),id:'qa-roadmap-only',name:state==='long'?'Renforcement progressif à la salle et préparation complète pour développer mes fessiers, mes jambes et mon haut du corps avec un intitulé très long':'Renforcement et développement des fessiers',focus:'glutes',secondary:['strength','chest','sport'],weeks:state==='long'?12:8,frequency:state==='long'?7:3,completed:state==='complete'?24:7,total:state==='long'?84:24,reason:state==='long'?('La stratégie tient compte de la priorité de l’entraînement, de tes exercices repères et des récupérations réellement prévues. '.repeat(11)):'Le travail du bas du corps est prioritaire, avec un rappel haut du corps.',changes:['Ajustement prévu pour rester compatible avec tes objectifs.']};
   d.program=state==='none'?null:p;
   if(state==='active')d.active={plan:['press'],programId:p.id,sessionNumber:8,i:0,s:1,logs:[],prescription:{}};
   show('home');
  }""",[theme,state])
  before=pg.evaluate("JSON.stringify([d.program,d.history,d.active])")
  pg.locator('[data-stride-program-roadmap]').click()
  dlg=pg.locator('#strideProgramRoadmap[open]');dlg.wait_for()
  assert 'Mon programme' in dlg.inner_text()
  assert not dlg.get_by_text('Détails du programme et calendrier').count()
  keys=['Vue d’ensemble','Répartition','Progression','Pourquoi ?'] if state!='none' else [None]
  for tab in keys:
   if tab:
    b=dlg.get_by_role('button',name=tab,exact=True)
    b.tap()
    assert b.get_attribute('aria-pressed')=='true',(tab,dlg.inner_text())
   p=pg.evaluate(probe); print(w,h,theme,state,tab,p['h'],p['sh'],p['bh'],p['bsh'],p['children'],flush=True)
   assert p['sh']<=p['h']+1 and p['sw']<=p['w']+1 and p['bsh']<=p['bh']+1 and not p['off'],p
   if tab=='Pourquoi ?':
    count=0
    while dlg.get_by_role('button',name='Lire la suite').is_visible() and dlg.get_by_role('button',name='Lire la suite').is_enabled():
     dlg.get_by_role('button',name='Lire la suite').click()
     count+=1
     p=pg.evaluate(probe);assert p['bsh']<=p['bh']+1,p
     assert count<30
    if state=='long':assert count>1,count
   if tab in ('Vue d’ensemble','Répartition',None):pg.screenshot(path=str(here/(state+'-'+str(w)+'-'+str(keys.index(tab))+'.png')))
  if state=='ordinary':
   dlg.get_by_role('button',name='Réévaluer',exact=True).click()
   legacy=pg.locator('#programdialog[open]')
   legacy.get_by_role('button',name='Retour',exact=True).click()
   dlg.wait_for()
  if state=='active':
   assert not dlg.get_by_role('button',name='Réglages',exact=True).count()
   assert dlg.get_by_text('Ajustements après la séance en cours.').is_visible()
  if state=='complete':assert dlg.get_by_role('button',name='Bilan du programme').is_visible()
  dlg.get_by_role('button',name='Retour',exact=True).click()
  pg.wait_for_function("document.activeElement===document.querySelector('[data-stride-program-roadmap]')")
  assert before==pg.evaluate("JSON.stringify([d.program,d.history,d.active])")
  print('ERRORS:',errors,flush=True)
  c.close()
 br.close()
