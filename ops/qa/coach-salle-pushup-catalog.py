from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from datetime import datetime,timezone,timedelta
import threading,sys,json,os
root=Path(sys.argv[1]).resolve()
focus=sys.argv[2]
experience=sys.argv[3]
target_key=sys.argv[7]
trace=sys.argv[8]
material=sys.argv[5]
options=sys.argv[9] if len(sys.argv)>9 else 'auto'
minutes=int(sys.argv[6])
weeks=int(sys.argv[4])
follow_targets=False
dialogs=[]
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw):super().__init__(*a,directory=str(root),**kw)
 def log_message(self,*a):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin=f'http://127.0.0.1:{srv.server_port}/'
cases=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['STRIDE_CHROMIUM'],args=['--no-sandbox','--no-proxy-server','--disable-dev-shm-usage'])
 ctx=b.new_context(timezone_id='Europe/Paris',viewport={'width':390,'height':844},service_workers='block')
 ctx.route('**/*',lambda route:route.continue_() if route.request.url.startswith(origin) else route.abort())
 page=ctx.new_page()
 page.on('dialog',lambda d:(dialogs.append(d.message),d.accept()))
 page.goto(origin,wait_until='domcontentloaded')
 t0=datetime(2026,1,5,18,tzinfo=timezone.utc)
 page.clock.set_fixed_time(t0)
 page.evaluate("""([focus,material,minutes,experience,target,options])=>{
 const gym='Salle fictive';d={gym,birthDate:'1984-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary:[],preferredFrequency:3,lastDuration:minutes,level:'regular',strideResistanceExperience:experience,...(options!=='auto'?{strideSeriesPreference:options}:{}),coachScreen:'none',history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Témoin fictif',data:d},other:{name:'Autre profil fictif',data:{history:[],meta:{sentinel:'intact'}}}}};
 gyms={[gym]:{present:['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','seatedcalf','overheadtri','abduct','kick','dbrow','hammercurl','dblateral','cableflylow','cablebartri','facepull'],absent:material==='unavailable'?['hammercurl','dblateral','cableflylow','cablefly','cablebartri','facepull','cablecurl']:[]}};
 if(material==='cable-only') gyms[gym].absent.push('hammercurl','dblateral','cablebartri','facepull','cablecurl');
 if(material==='free-only') gyms[gym].absent.push('cableflylow','cablefly','cablebartri','facepull','cablecurl');
 if(material==='presumed') gyms[gym].present=gyms[gym].present.filter(k=>!['hammercurl','dblateral','cableflylow','cablefly','cablebartri','facepull','cablecurl'].includes(k));
 gyms[gym].present=gyms[gym].present.filter(k=>k!=='row');
 if(material==='confirmed')gyms[gym].present.push(target);
 gyms[gym].absent.push('row',...(target==='highrow'?['lowrow']:['highrow']));
 if(material==='absent')gyms[gym].absent.push(target);
 if(material==='presumed')gyms[gym].absent.push('dbrow','trxrow','cableone');
 if(material==='confirmed') gyms[gym].present.push('eq_trx');
 if(material==='absent') gyms[gym].absent.push('eq_trx','trxpress');
 if(options==='restricted') d.coachRestrictions=['upper'];
 show('home');save();
 }""",[focus,material,minutes,experience,target_key,options])
 page.get_by_role('button',name='Objectifs',exact=False).first.click()
 objective=page.locator('#goaldialog[open]')
 objective.locator('#focus').select_option(focus)
 objective.locator('#level').select_option('regular')
 objective.locator('#sports').fill('Padel et course')
 objective.locator('#sportfreq').select_option('3')
 objective.get_by_role('button',name='Enregistrer',exact=True).click()
 page.wait_for_function('!document.querySelector("#goaldialog[open]")')
 if not page.locator('#programdialog[open]').is_visible():
  page.get_by_role('button',name='Définir mes objectifs',exact=False).click()
 if not page.get_by_role('button',name='Réglages manuels',exact=True).is_visible():
  page.locator('#programdialog').get_by_role('button',name='Ajuster ou réévaluer mon programme',exact=True).click()
 page.get_by_role('button',name='Réglages manuels',exact=True).click()
 page.locator('#pweeks').select_option('4')
 page.locator('#pfreq').select_option('3')
 page.get_by_role('button',name='Valider',exact=True).click()
 assert page.evaluate("d.program.frequency===3 && d.program.completed===0 && !d.history.length")

 before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 page.evaluate("show('journey')")
 page.locator('button[onclick="strideUpcomingSession()"]').click()
 dlg=page.locator('#strideUpcomingSession[open]');dlg.wait_for()
 assert before==page.evaluate('JSON.stringify([d.program,d.history,d.active])')
 catalog=page.evaluate("""()=>({
  exercises:Object.keys(E).filter(k=>/pompes/i.test(E[k]?.[0])).sort().map(k=>[k,E[k][0],safeAvailable(k),exercisePresent(k),equipmentDeps[k]||[]]),
  gripAsExercise:!!E.pushup,
  context:{experience:d.strideResistanceExperience,restricted:d.coachRestrictions||[]},
  plan:strideRouteProgramAt(d.program,d.program.completed,strideRouteTarget()).plan
 })""")
 assert [x[0] for x in catalog['exercises']]==['strideWallPush','trxpress'],catalog
 assert not catalog['gripAsExercise'],catalog
 assert catalog['exercises'][1][3]==(material=='confirmed'),catalog
 if material=='absent' or options=='restricted': assert not catalog['exercises'][1][2],catalog
 if options=='restricted': assert not catalog['exercises'][0][2],catalog
 assert catalog['context']['experience']==experience,catalog
 print(json.dumps({'material':material,'scenario':options,'catalog':catalog,
    'view':dlg.locator('.stride-route-preview-row .journey-step b').all_text_contents()},ensure_ascii=False),flush=True)
 b.close()
srv.shutdown()
