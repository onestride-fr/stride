from pathlib import Path
import os,json
os.environ['QA_LEVEL']='regular'
exec(Path('fixture.py').read_text().split('\ntry:\n with sync_playwright()',1)[0])
from playwright.sync_api import expect
def route(p,n):p.locator(f'body > nav button[data-route="{n}"]').tap()
def state(p):return p.evaluate('JSON.stringify([d.program,d.active,d.history,d.strideSessionOrders])')
failures=[]
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ['CHROME'],args=['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
 for w,h in [(320,568),(390,844),(430,932),(667,375)]:
  for n,sched in [(3,[1,3,5]),(4,[1,2,4,6]),(7,[1,2,3,4,5,6,0])]:
   ctx=br.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,timezone_id='UTC',service_workers='block')
   p=ctx.new_page();p.set_default_timeout(6000);prep(p)
   p.evaluate("""([n,sched,w])=>{
    d.theme=w===390?'purple':'green';
    Object.assign(d.program,{frequency:n,strideWeekdays:sched,started:+new Date('2026-01-05T12:00:00Z'),weeks:8,total:n*8,completed:2*n,name:'Renforcement musculaire du haut du corps'});
    d.history=[{programId:d.program.id,sessionNumber:1,sessionName:'Référence historique',sessionKind:'upperA',start:Date.now()-4000,end:Date.now()-1000,logs:[{k:'press',kg:20,reps:9,feel:'normal'}],plan:['press'],prescription:{press:{sets:1}}}];
    save();show('home')
   }""",[n,sched,w])
   route(p,'journey');before=state(p)
   expect(p.locator('.os-ag-day')).to_have_count(7)
   expect(p.locator('.os-ag-rest')).to_have_count(7-n)
   slots=p.locator('[data-par-slot]').evaluate_all('x=>x.map(e=>Number(e.dataset.parSlot)+1)')
   assert slots==list(range(n*2+1,n*3+1)),slots
   p.screenshot(path=f'screens/{w}-{n}-future.png')
   box=p.locator('.os-par').evaluate("""e=>({w:e.scrollWidth,cw:e.clientWidth,bottom:e.getBoundingClientRect().bottom,nav:document.querySelector('body > nav').getBoundingClientRect().top,rows:[...e.querySelectorAll('.os-ag-day')].map(r=>r.getBoundingClientRect().bottom)})""")
   print('LAYOUT',w,h,n,box,flush=True)
   if box['w']>box['cw']+1:
    print('OVERFLOW',p.locator('.os-par').evaluate("""e=>[...e.querySelectorAll('*')].filter(x=>!x.closest('.os-par-rail')&&x.scrollWidth>x.clientWidth+1).map(x=>[x.tagName,x.className,x.getBoundingClientRect().right,x.scrollWidth,x.clientWidth,getComputedStyle(x).overflowX])"""),flush=True)
   if box['w']>box['cw']+1 or max(box['rows'])>box['nav']+1:failures.append((w,h,n,box))
   p.locator('[data-par-week="0"]').tap();row=p.locator('[data-par-record="0"]');row.tap()
   expect(p.locator('#sessionpage')).to_be_visible()
   p.locator('#sessionpage .sessionback').tap();expect(row).to_be_focused()
   p.locator('[data-par-week="2"]').tap()
   p.locator(f'button[data-par-slot="{2*n}"]').tap();expect(p.locator('#strideUpcomingSession[open]')).to_be_visible()
   p.locator('#strideUpcomingSession[open]').get_by_role('button',name='Retour au parcours').tap()
   assert state(p)==before
   if n==3:
    p.evaluate("""()=>{d.active={plan:['press'],prescription:{press:{sets:2}},start:Date.now(),logs:[],i:0,programId:d.program.id,sessionNumber:d.program.completed+1,sessionName:'Séance témoin',coachNotes:['Note témoin']};show('journey')}""")
    expect(p.get_by_role('button',name='Reprendre ma séance')).to_be_visible()
    p.get_by_role('button',name='Adaptations du Coach').tap()
    expect(p.locator('.os-par-extras[open]')).to_contain_text('Note témoin')
   ctx.close()

assert not failures,failures
