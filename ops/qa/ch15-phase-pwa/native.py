"""Native Chromium PWA. Both releases isolated on one loopback origin, with no real accounts."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone
import hashlib,threading,os,sys,socket,json,re
stock,candidate=map(lambda x:Path(x).resolve(),sys.argv[1:3])
version=stock; network_off=False; hits=[]; rejected=0
def actual_cache(root):return re.search(r"const C='([^']+)'",(root/'sw.js').read_text())[1]
OLD=actual_cache(stock);NEW=actual_cache(candidate)
assert re.fullmatch(r'coach-demo2-v1\.0\.212-r265-catalogue-5-[a-f0-9]{16}',OLD),OLD
assert re.fullmatch(r'coach-demo2-v1\.0\.212-r265-ch15-phase-pwa-qa-[a-f0-9]{16}',NEW),NEW
ASSET='coach-salle-exercise-variation.js'
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(version),**kw)
 def log_message(self,*a):pass
 def end_headers(self):
  self.send_header('Cache-Control','no-store');super().end_headers()
 def do_GET(self):
  global rejected
  if network_off:
   rejected+=1;self.close_connection=True
   try:self.connection.shutdown(socket.SHUT_RDWR)
   except OSError:pass
   return
  hits.append([version.name,self.path]);super().do_GET()
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
def SHA(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def visit(page,expected):
 page.goto(origin,wait_until='commit',timeout=35000)
 page.wait_for_function("typeof strideUpcomingSession==='function' && !!document.querySelector('nav')",timeout=35000)
 assert page.evaluate("typeof window.OneStrideSalleExerciseVariation?.selectPhaseAccessory==='function'")==expected

def worker(page,expected,previous=None):
 page.evaluate("()=>{window.qaPriorController=navigator.serviceWorker.controller}")
 page.evaluate("""async()=>{const r=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});await r.update()}""")
 page.wait_for_function("""async({expected,previous})=>{const k=await caches.keys();return !!navigator.serviceWorker.controller&&k.includes(expected)&&(!previous||!k.includes(previous)&&navigator.serviceWorker.controller!==window.qaPriorController);}""",arg={'expected':expected,'previous':previous})
 assert page.evaluate("document.querySelector('meta[name=application-version]').content")== '1.0.212'
def check_cache(page,name,root,asset=False):
 async_hash="""async ({name,file})=>{const cache=await caches.open(name),r=await cache.match(file);if(!r)return null;const a=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');}"""
 assert page.evaluate(async_hash,{'name':name,'file':'./index.html'})==SHA(root/'index.html')
 assert page.evaluate(async_hash,{'name':name,'file':'./'+ASSET+('?v=3' if name==NEW else '?v=1')})==SHA(root/ASSET)
def switch_app(page,root,expected,previous):
 global version
 version=root
 worker(page,expected,previous);visit(page,expected==NEW);check_cache(page,expected,root)
def go_offline(ctx,page,expected):
 global network_off
 # Real test origin rejects all HTTP while Chromium network emulation is also offline.
 network_off=True;c0=len(hits);ctx.set_offline(True);page.close()
 page=ctx.new_page();page.set_default_timeout(15000)
 visit(page,expected==NEW)
 assert page.evaluate("!navigator.onLine && !!navigator.serviceWorker.controller")
 assert page.evaluate("""async()=>{try{await fetch('./qa-unavailable',{method:'POST'});return false}catch{return true}}""")
 assert len(hits)==c0,(hits[c0:],expected)
 return page
def reconnect(ctx,page):
 global network_off
 network_off=False;ctx.set_offline(False)
 page.wait_for_function('navigator.onLine')

from datetime import timedelta
A="Salle fictive";B="Autre salle fictive"
rest='button[onclick="strideFinishExerciseRest(d.active)"]'
def date(page,day):page.clock.set_fixed_time(t0+timedelta(days=day))
def advance(page,ms):page.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
def identity(page):return page.evaluate('JSON.stringify([d.program.id,d.program.focus,d.program.secondary,d.program.frequency,d.program.weeks])')
def history(page):return page.evaluate('JSON.stringify(d.history)')
def complete(page,idx,venue):
 recalls={}; resumed=False
 for attempt in range(125):
  st=page.evaluate("""()=>({now:Date.now(),i:d.active.i,s:d.active.s,n:d.active.plan.length,rest:d.active.rest,k:d.active.plan[d.active.i],timed:!!document.querySelector('#strideCardioAction')})""")
  if st['i']>=st['n']:break
  if st['rest']:
   advance(page,max(st['rest'],st['now'])+1000)
   if page.evaluate('!!d.active.rest'):page.locator(rest).click()
   continue
  if st['timed']:
   btn=page.locator('#strideCardioAction');btn.click()
   end=page.evaluate('d.active.cardioTimer.end')
   advance(page,end+1000);page.evaluate("strideUpdateCardioAction()");btn.click();continue
  k=st['k'];kg=page.locator('#kg')
  if not st['s'] and k not in recalls:
   recalls[k]=page.evaluate("""k=>({kg:document.querySelector('#kg').value,station:!!strideStationMemoryVenue(d.active,k),foreign:document.querySelector('[data-stride-foreign-load]')?.textContent||'',dose:d.active.prescription[k],same:d.history.filter(h=>(h.logs||[]).some(z=>z.k===k&&z.gym===gymName()&&z.status==='complete')).length,any:d.history.filter(h=>(h.logs||[]).some(z=>z.k===k&&z.status==='complete')).length})""",k)
   r=recalls[k]
   if r['station'] and not r['same'] and r['any'] and venue==B:
    assert r['kg'] in ('','0') and not (r['dose'].get('cycleTarget') or {}).get('kg'),(idx,k,r)
  kg.fill('33' if venue==A else '19')
  page.locator('#reps').fill('10');page.locator('#strideWorkSetAction').click()
  if idx in (3,12) and not resumed:
   before=page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.reload(wait_until='domcontentloaded')
   assert before==page.evaluate("JSON.stringify([d.active.plan,d.active.prescription,d.active.logs])")
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   resumed=True
 assert page.evaluate('d.active.i>=d.active.plan.length')
 assert (idx not in (3,12)) or resumed
 page.locator('button[onclick="finish()"]').click()
 page.get_by_role('button',name='Enregistrer mon bilan').click()
 page.wait_for_function('!d.active')
 assert page.evaluate("d.history.at(-1).closureKind==='finished'")
 return recalls,resumed

wire=r"""([focus,level,n,budget,inv])=>{
 const gym='Salle fictive',now=Date.now(),days=[1,2,4,6].slice(0,n),
 secondary=focus==='glutes'?['upper']:['chest','shoulders'].includes(focus)?['legs']:[],
 p={id:'ch27-'+[focus,level,n,budget,inv].join('-'),name:'Programme fictif',focus,secondary,frequency:n,weeks:8,
 completed:0,total:8*n,started:now,sessions:[],changes:[],gym,strideWeekdays:days};
 d={name:'Profil fictif',history:[],programHistory:[],gym,focus,secondary,level,preferredFrequency:n,
  birthDate:'1984-07-01',lastDuration:budget,strideGymConfirmed:true,strideGoalsConfirmed:true,stridePreferredWeekdays:days,
  strideResistanceExperience:level==='beginner'?'new':'familiar',coachScreen:'none',readiness:[],health:[],settings:{},photos:[],program:p};
 const have=['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf',
  'cablefly','dbpress','abduct','kick','kbdead','stepup','legext','eq_kettlebell','eq_box','eq_bench','eq_dumbbells',
  'facepull','rear','lowrow','highrow','dbrow','pullover','straightpull','dblateral','cablecurl','hammercurl','neutralpulldown',
  'assisted','assistpull','assistdip','box','standingham','seatedcalf','cablekick','wallpress','dbshoulder',
  'eq_highpulley','eq_straightbar','overheadtri','trxpress','eq_trx','backext','kbgoblet','eq_doublepulley','eq_lowpulley','eq_handle',
  'hack','cablepress','eq_rack','eq_barbell','eq_mat','eq_latbar','eq_rope','eq_singlepulley','glutebridge'];
 const remove=({limited:['press','ham','shoulder','row','hip','pec','hack','eq_barbell'],hinge:['ham','lyingham','standingham','hip','hipglute','abduct','kick','cablekick','backext','legext'],vertical:['shoulder'],fly:['pec'],pulley:['press','dbpress','trxpress','decline','barbench']})[inv]||[];
 gyms={[gym]:{present:have.filter(k=>!remove.includes(k)),absent:inv==='vertical'||inv==='fly'?[]:remove}};
 const history=({vertical:'dbshoulder',pulley:'cablepress',fly:'cablefly',hinge:'glutebridge'})[inv];
 profiles={current:'fixture',items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin fictif',data:{marker:'untouched'}}}};
 if(history)for(const ago of [12,8]){
  const end=now-ago*86400000;
  d.history.push({programId:'ancien-fictif',once:true,gym,originalGym:gym,start:end-100000,end,
   closureKind:'finished',originalPlan:[history],originalPrescription:{[history]:{sets:2,reps:'10–12',rest:90}},
   feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2].map(setNumber=>({k:history,kg:37,reps:10,feel:'normal',status:'complete',gym,setNumber,date:end-1000*setNumber}))});
 }
 document.querySelector('nav').style.visibility='';show('home');save();
}"""
def setup(page,c):
 page.clock.set_fixed_time(t0);page.evaluate(wire,c)
 page.evaluate(r"""([focus,n])=>{
 const p=d.program,g=gymName(),inv=gyms[g],key=focus==='chest'?'cableflylow':'cablekick';
 inv.present.push(key,'eq_anklestrap','eq_lowpulley','eq_doublepulley','eq_handle');
 if(focus==='glutes'){inv.present=inv.present.filter(k=>!['abduct','legext'].includes(k));inv.absent.push('abduct','legext');}
 const now=Date.now();
 for(const [i,day] of [5,9].entries()){
  const end=now+day*86400000;
  d.history.push({programId:'fictif-local',id:'seed'+i,gym:g,originalGym:g,start:end-300000,end,closureKind:'finished',sessionNumber:i+1,
   originalPlan:[key],originalPrescription:{[key]:{sets:2,reps:focus==='glutes'?'10–15 par côté':'10–12',rest:90}},
   feedback:{difficulty:'normal',fatigue:'medium'},logs:[1,2].map(setNumber=>({k:key,gym:g,kg:0,reps:10,setNumber,date:end-500,status:'complete',feel:'normal'}))});
 }
 const end=now+14*86400000, prior=focus==='chest'?'pec':'kick', anchor=focus==='chest'?'press':'hip';
 d.history.push({programId:p.id,sessionNumber:7,sessionKind:focus==='chest'?'upperA':'lowerA',gym:g,originalGym:g,start:end-180000,end,
  closureKind:'finished',originalPlan:[anchor,prior],originalPrescription:{[prior]:{sets:2,reps:focus==='glutes'?'10–15 par côté':'10–12',rest:90}},
  feedback:{difficulty:'normal',fatigue:'medium'},logs:[1,2].map(setNumber=>({k:prior,gym:g,kg:33,reps:10,setNumber,
    date:end-1000,status:'complete',feel:'normal'}))});
 p.completed=3*n;save();show('home');
 }""",c[:1]+c[2:3])

def raw(page): return page.evaluate('localStorage.getItem(profileKey)')
def show_preview(page):
 snap=raw(page)
 page.locator('nav [data-route="journey"]').click()
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]')
 rows=dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()
 notices=dlg.locator('[data-stride-week-complement]').all_text_contents()
 dlg.get_by_role('button',name='Fermer',exact=True).click()
 assert raw(page)==snap
 return rows,notices
def launch(page):
 page.locator('nav [data-route="home"]').click()
 page.get_by_role('button',name='C’est parti',exact=False).first.click()
 q=page.locator('#launchadvice[open] [data-stride-ordinary-launch]')
 if q.count():q.click()
 page.wait_for_function('!!d.active')
 assert page.evaluate('d.active.programId===d.program.id&&!d.active.supplemental')
def step_to_target(page,key):
 for i in range(100):
  row=page.evaluate("""()=>({key:d.active.plan[d.active.i],i:d.active.i,n:d.active.plan.length,rest:d.active.rest,
     timed:!!document.querySelector('#strideCardioAction')})""")
  assert row['i']<row['n'],(row,key)
  if row['rest']:
   advance(page,row['rest']+1000)
   if page.evaluate('!!d.active.rest'):page.locator(rest).click()
  elif row['timed']:
   timer=page.locator('#strideCardioAction');timer.click()
   advance(page,page.evaluate('d.active.cardioTimer.end')+1000)
   page.evaluate('strideUpdateCardioAction()');timer.click()
  elif row['key']==key:return
  else:
   page.locator('#kg').fill('33');page.locator('#reps').fill('10');page.locator('#strideWorkSetAction').click()
 raise AssertionError('Could not advance to variation')
def journal(page,key,count):
 page.locator('nav [data-route="history"]').click()
 rows=page.locator('[onclick^="sessionDetail("]')
 assert rows.count()==count,(key,rows.count(),count)
 rows.first.click()
 assert page.locator('#sessionpage .sessiondetail').is_visible()
 title=page.evaluate('k=>E[k][0]',key)
 assert title in page.locator('#sessionpage .sessiondetail').inner_text()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  for focus in (os.environ['STRIDE_PHASE_FOCUS'],):
   version=stock
   c=[focus,'advanced',3,75,'equipped']; target='cableflylow' if focus=='chest' else 'cablekick'; source='pec' if focus=='chest' else 'kick'
   ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844} if focus=='chest' else {'width':844,'height':390})
   page=ctx.new_page();page.set_default_timeout(14000);page.on('dialog',lambda d:d.accept())
   visit(page,False);worker(page,OLD);check_cache(page,OLD,stock)
   setup(page,c)
   page.evaluate("""()=>{const a=structuredClone(d.history.at(-1));const offset=7*86400000;
    a.sessionNumber=10;a.start+=offset;a.end+=offset;for(const z of a.logs)z.date+=offset;
    d.history.push(a);d.program.completed=11;save();show('home');
   }""")
   print('STOCK_READY15',focus,flush=True)
   passive=ctx.new_page();initial=raw(page);visit(passive,False);assert raw(page)==initial==raw(passive)
   for slot in (11,):
    date(page,21+2*(slot%3))
    prior=page.evaluate('d.history')
    launch(page)
    if slot==9:assert page.evaluate('k=>d.active.originalPlan.includes(k)',source)
    complete(page,slot,A)
    assert page.evaluate('d.program.completed')==slot+1 and page.evaluate('d.history')[:-1]==prior
   date(page,28)
   before=raw(page); history0=page.evaluate('d.history')
   rows,notes=show_preview(page)
   names=page.evaluate('ks=>ks.map(strideRouteExerciseName)',[source,target])
   assert names[0] in rows and names[1] not in rows and not any(x.startswith('Ce bloc alterne') for x in notes)
   print('STOCK_CLOSURE15',focus,flush=True)
   switch_app(page,candidate,NEW,OLD)
   print('CANDIDATE_WORKER15',focus,flush=True)
   page=go_offline(ctx,page,NEW);page.on('dialog',lambda d:d.accept());date(page,28)
   assert raw(page)==raw(passive)==before and page.evaluate('d.program.completed')==12
   rows,notes=show_preview(page)
   assert names[1] in rows and names[0] not in rows and any(x.startswith('Ce bloc alterne') for x in notes),(focus,rows,notes)
   launch(page);step_to_target(page,target)
   assert page.locator('#kg').input_value() in ('0','')
   page.locator('#kg').fill('7');page.locator('#reps').fill('10');page.locator('#strideWorkSetAction').click()
   active=raw(page);assert raw(passive)==active
   assert page.evaluate("k=>d.active.logs.some(x=>x.k===k&&x.kg===7&&x.status==='complete')",target)
   assert page.evaluate('d.history')==history0 and page.evaluate('d.program.completed')==12
   # Re-open the installed variant offline before returning to the older client.
   page=go_offline(ctx,page,NEW);page.on('dialog',lambda d:d.accept());date(page,28)
   assert raw(page)==raw(passive)==active
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   assert raw(page)==active
   print('CANDIDATE_ACTIVE15',focus,flush=True)
   reconnect(ctx,page);switch_app(page,stock,OLD,NEW)
   print('ROLLBACK_WORKER15',focus,flush=True)
   page=go_offline(ctx,page,OLD);page.on('dialog',lambda d:d.accept());date(page,28)
   assert raw(page)==raw(passive)==active
   page.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
   assert raw(page)==active
   assert page.evaluate("k=>d.active.plan.includes(k)&&d.active.logs.some(x=>x.k===k&&x.kg===7)",target)
   complete(page,13,A)
   assert page.evaluate('d.program.completed')==13 and page.evaluate('d.history')[:-1]==history0
   assert page.evaluate("k=>d.history.at(-1).logs.some(x=>x.k===k&&x.kg===7&&x.status==='complete')",target)
   durable=raw(page);assert raw(passive)==durable and durable!=active
   journal(page,target,len(history0)+1);assert raw(page)==durable
   reconnect(ctx,page);page.reload(wait_until='domcontentloaded');date(page,28)
   assert raw(page)==raw(passive)==durable
   journal(page,target,len(history0)+1)
   print('PWA_PHASE15',focus,'1 final phase-4 native r265 close + phase variant preview + 2 native resumes + 1 offline r265 journal close; no restore',flush=True)
   ctx.close()
  b.close()
finally:srv.shutdown()
