from playwright.sync_api import sync_playwright
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from datetime import datetime,timezone
import os,sys,threading,json,re
root=Path(sys.argv[1]).resolve();mode=sys.argv[2]
class H(SimpleHTTPRequestHandler):
 def __init__(self,*a,**k):super().__init__(*a,directory=str(root),**k)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
def fixture(pg,mode):
 pg.clock.set_fixed_time(datetime(2026,1,28,18,tzinfo=timezone.utc))
 pg.evaluate(r"""mode=>{
 const gym='Salle fictive A',now=Date.now(),p={id:'manual-proof-fictif',name:'Cycle fictif 8×3',focus:'glutes',secondary:['upper'],
  weeks:8,frequency:3,total:24,completed:7,started:now-21*86400000,changes:[],sessions:[],gym};
 d={name:'Fictif A',birthDate:'1984-07-01',gym,program:p,programHistory:[],health:[],photos:[],settings:{},focus:'glutes',secondary:['upper'],
  history:[],readiness:[],active:null,lastDuration:60,preferredFrequency:3,strideGymConfirmed:true,strideGoalsConfirmed:true,level:'regular',
  strideResistanceExperience:'familiar',coachScreen:'none'};
 const work=(k,n,end,full)=>({id:'record-'+n,programId:p.id,sessionNumber:n,start:end-240000,end,gym,originalGym:gym,
   originalPlan:[k],plan:[k],originalPrescription:{[k]:{sets:2,reps:'8–12',rest:90,minutes:6}},
   prescription:{[k]:{sets:2,reps:'8–12',rest:90,minutes:6}},i:1,mins:60,targetMinutes:60,s:0,
   closureKind:full?'finished':'interrupted',partial:!full,progressionAdvanced:true,
   logs:Array.from({length:full?2:1},(_,i)=>({k,kg:12+i,reps:10,setNumber:i+1,date:end-500,gym,status:'complete',feel:'normal'})),
   feedback:{difficulty:'normal',fatigue:'medium'},skips:[],skipEvents:[]});
 d.history=[work('hip',6,now-3*86400000,false),work('hip',7,now-2*86400000,true)];
 gyms={[gym]:{present:['bike','hip','row','press','lat','leg','ham','shoulder','eq_mat','eq_latbar'],absent:[]}};
 profiles={current:'fixture',items:{fixture:{name:d.name,data:d},neighbor:{name:'Voisin fictif',data:{marker:'intact',history:[]}}}};
 document.querySelector('nav').style.visibility='';show('home');save();
 }""",mode)
def open_program(pg):
 existing=pg.locator('#programdialog[open]')
 if existing.count():return existing
 pg.locator('nav [data-route="home"]').click()
 pg.locator('button.routeprogram[data-stride-program-roadmap]').click()
 pg.locator('#strideProgramRoadmap[open]').get_by_role('button',name='Détails du programme et calendrier',exact=True).click()
 return pg.locator('#programdialog[open]')
def open_manual(pg):
 dlg=open_program(pg)
 dlg.get_by_role('button',name='Ajuster ou réévaluer mon programme').click()
 dlg.get_by_role('button',name='Réglages manuels').click()
 return dlg
def state(pg):
 return pg.evaluate("JSON.stringify([d.program,d.programHistory,d.history,d.active,profiles.items.neighbor,d.pendingGoalReview])")
def shape(pg):
 return pg.evaluate("()=>[d.program.weeks,d.program.frequency,d.program.completed,d.program.total]")

def raw(pg):return pg.evaluate('localStorage.getItem(profileKey)')
def set_draft(dlg,w,f):
 dlg.locator('#pweeks').select_option(str(w));dlg.locator('#pfreq').select_option(str(f))
def propose(pg,dlg,w,f):
 set_draft(dlg,w,f);dlg.get_by_role('button',name='Valider',exact=True).click()
 review=pg.locator('#strideReviewProgramRhythm[open]');review.wait_for()
 return review
def open_active_program(pg):
 pg.locator('.routeworkhead .routejourneybutton').click()
 pg.get_by_role('button',name='Mon programme',exact=True).click()
 pg.locator('#strideProgramRoadmap[open]').get_by_role('button',name='Détails du programme et calendrier',exact=True).click()
 return pg.locator('#programdialog[open]')
def run(pg,dialogs,decide):
 def record_writes():
  return pg.evaluate('window.qaWrites')
 pg.evaluate(r"""()=>{const prior=Storage.prototype.setItem;window.qaWrites=0;
 Storage.prototype.setItem=function(k,v){
  const canonical=this===localStorage&&k===profileKey;
  if(canonical&&window.qaDenyProfileWrite)throw new DOMException('Fixture quota only','QuotaExceededError');
  const result=prior.call(this,k,v);if(canonical)window.qaWrites++;return result;
 };}""")
 before=state(pg);persist=raw(pg);writes=record_writes()
 dlg=open_manual(pg)
 assert [dlg.locator('#pweeks').input_value(),dlg.locator('#pfreq').input_value()]==['8','3']
 assert '8 semaines' in dlg.inner_text() and '3 séances par semaine' in dlg.inner_text()
 dlg.get_by_role('button',name='Valider',exact=True).click()
 assert not dlg.count() and state(pg)==before and raw(pg)==persist and record_writes()==writes
 dlg=open_manual(pg);set_draft(dlg,6,2)
 dlg.get_by_role('button',name='Retour au programme',exact=True).click()
 assert state(pg)==before and raw(pg)==persist and record_writes()==writes
 dlg=open_manual(pg);set_draft(dlg,4,1)
 dlg.get_by_role('button',name='Valider',exact=True).click()
 assert any('aucune séance à venir' in k for k in dialogs)
 assert not pg.locator('#strideReviewProgramRhythm[open]').count() and state(pg)==before and raw(pg)==persist and record_writes()==writes
 review=propose(pg,dlg,6,2);msg=review.inner_text()
 assert '7 / 24' in msg and '7 / 12' in msg and '5 étapes' in msg and 'répartition' in msg
 assert state(pg)==before and raw(pg)==persist and record_writes()==writes
 review.get_by_role('button',name='Retour sans modifier',exact=True).click()
 assert state(pg)==before and raw(pg)==persist and record_writes()==writes
 review=propose(pg,dlg,6,2)
 pg.evaluate('d.pendingGoalReview=true') # stale open confirmation, no synthetic persistent change
 review.get_by_role('button',name='Appliquer ces réglages',exact=True).click()
 assert any('Rouvre les réglages' in x for x in dialogs) and shape(pg)==[8,3,7,24] and raw(pg)==persist and record_writes()==writes
 pg.evaluate('delete d.pendingGoalReview');assert state(pg)==before
 review=propose(pg,dlg,6,2);pg.evaluate('window.qaDenyProfileWrite=true')
 review.get_by_role('button',name='Appliquer ces réglages',exact=True).click()
 assert any('stockage est indisponible ou plein' in t for t in dialogs)
 assert state(pg)==before and raw(pg)==persist and record_writes()==writes
 pg.evaluate('window.qaDenyProfileWrite=false')
 review=propose(pg,dlg,6,2)
 review.get_by_role('button',name='Appliquer ces réglages',exact=True).click()
 assert shape(pg)==[6,2,7,12] and record_writes()==writes+1 and raw(pg)!=persist
 history=pg.evaluate('d.history');p=pg.evaluate('d.program');raw_applied=raw(pg)
 assert p['id']=='manual-proof-fictif' and len(p['changes'])==1 and history==json.loads(before)[2]
 pg.locator('nav [data-route="journey"]').click()
 pg.locator('details[data-stride-program-timeline] summary').click()
 partial=pg.locator('.journey-step').filter(has_text=re.compile(r'Séance 6 ·')).first
 complete=pg.locator('.journey-step').filter(has_text=re.compile(r'Séance 7 ·')).first
 assert 'Partielle · étape validée' in partial.inner_text() and 'Terminée' in complete.inner_text()
 complete.click()
 assert 'Terminée' in pg.locator('#sessionpage .sessiondetail').inner_text()
 assert pg.locator('#sessionpage .sessiondetail').get_by_role('button',name=re.compile('Reprendre|Rattraper')).count()==0
 pg.locator('nav [data-route="journey"]').click()
 timeline=pg.locator('details[data-stride-program-timeline]')
 if timeline.get_attribute('open') is None:timeline.locator('summary').click()
 resume=pg.get_by_role('button',name='Reprendre cette séance →',exact=True)
 assert resume.count()==1
 decide['resume']=False;resume.click()
 assert raw(pg)==raw_applied and not pg.evaluate('!!d.active')
 decide['resume']=True;resume.click()
 pg.wait_for_function('!!d.active')
 assert pg.evaluate('d.active.progressionAdvanced&&d.active.sessionNumber===6&&d.active.logs.length===1&&d.active.s===1') and pg.evaluate('d.program.completed')==7
 active=raw(pg)
 active_dlg=open_active_program(pg)
 active_dlg.get_by_role('button',name='Ajuster ou réévaluer mon programme').click()
 assert any('séance en cours' in t for t in dialogs)
 assert not active_dlg.locator('#pweeks').count() and raw(pg)==active
 active_dlg.get_by_role('button',name='Retour',exact=True).first.click()
 pg.locator('nav [data-route="home"]').click()
 pg.get_by_role('button',name=re.compile(r'^Reprendre\s*→$')).click()
 kg=pg.locator('#kg');kg.fill('13');pg.locator('#reps').fill('10');pg.locator('#strideWorkSetAction').click()
 if pg.evaluate('!!d.active.rest&&d.active.i<d.active.plan.length'):
  ms=pg.evaluate('d.active.rest')+1000
  pg.clock.set_fixed_time(datetime.fromtimestamp(ms/1000,timezone.utc))
  if pg.evaluate('!!d.active.rest'):pg.locator('button[onclick="strideFinishExerciseRest(d.active)"]').click()
 pg.locator('button[onclick="finish()"]').click()
 pg.get_by_role('button',name='Enregistrer mon bilan').click()
 pg.wait_for_function('!d.active')
 assert shape(pg)==[6,2,7,12]
 assert pg.evaluate("d.history.length===2&&d.history.some(h=>h.sessionNumber===6&&h.logs.length===2&&h.progressionAdvanced)") 
 assert pg.evaluate("d.history.find(h=>h.sessionNumber===7)")==history[1]
 assert pg.evaluate("profiles.items.neighbor.data.marker==='intact'")
 print('CANDIDATE_MANUAL_OK',shape(pg),'no-op/cancel/invalid/stale, one manual application; real partial resumed and completed without duplicate credit',flush=True)
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
  for dims in ((390,844),(844,390)):
   ctx=browser.new_context(timezone_id='Europe/Paris',viewport={'width':dims[0],'height':dims[1]},service_workers='block')
   ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
   pg=ctx.new_page();pg.set_default_timeout(12000);decide={'resume':False};dialogs=[]
   def modal(d):
    dialogs.append(d.message)
    (d.dismiss if d.type=='confirm' and 'Reprendre uniquement' in d.message and not decide['resume'] else d.accept)()
   pg.on('dialog',modal);pg.goto(origin,wait_until='domcontentloaded');fixture(pg,mode)
   run(pg,dialogs,decide);ctx.close()
  browser.close()
finally:srv.shutdown()
