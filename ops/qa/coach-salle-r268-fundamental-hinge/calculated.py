import json,sys,os
from pathlib import Path
from threading import Thread
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve()
class Local(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Local,directory=str(root)))
Thread(target=srv.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 p=b.new_page(service_workers='block',viewport={'width':390,'height':844},timezone_id='Europe/Paris')
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(url) else r.abort())
 p.goto(url,wait_until='domcontentloaded')
 scenarios=p.evaluate("""()=>{
 const out=[],T=Date.parse('2026-01-05T17:00:00Z');
 const machines=['bike','walkmill','ergellip','ergrow','press','row','lat','leg','ham','pec','shoulder','curl','tri','hip','kick','abduct','legext','calf','highrow','lowrow'];
 const polyvalent=['cablelatbar','cablefly','cableflylow','cableflyhigh','dbpress','dbrow','barbench','kbgoblet','kbdead','stepup','pushup','pushupknee','plank','pal','dead','eq_highpulley','eq_lowpulley','eq_singlepulley','eq_handle','eq_latbar','eq_barbell','eq_bench','eq_dumbbells','eq_kettlebell','eq_box'];
 const gear=k=>k==='bike'||isTimed(k)?'aerobic':(/^db|^kb/.test(k)?'free':/^bar/.test(k)?'bar':/^cable|^pal$/.test(k)?'pulley':/pushup|plank|dead|bird/.test(k)?'body':'machine');
 const known=Object.keys(E);
 for(const focus of ['upper','glutes','legs'])for(const mixed of [false,true])for(const sets of [2,3])for(const restricted of [false])for(const experience of ['new','familiar'])for(const mode of ['normal','presumed','restricted','established','short','held-hinge','bar-confirmed','bar-presumed']){
 const gym='Fixture QA',present=[...machines,...(mixed?polyvalent:[])].filter(k=>known.includes(k)||k.startsWith('eq_')).filter(k=>(mode!=='presumed'||!['kbdead','eq_kettlebell'].includes(k))&&(mode!=='bar-presumed'||k!=='eq_barbell'));
 const absent=mixed?[]:known.filter(k=>['free','bar','pulley','body'].includes(gear(k)));
 const secondary=focus==='upper'?['chest','core']:['upper'];
 d={gym,birthDate:'1984-04-07',strideGymConfirmed:true,strideGoalsConfirmed:true,focus,secondary,lastDuration:60,preferredFrequency:3,level:['bar-confirmed','bar-presumed'].includes(mode)?'advanced':'regular',strideResistanceExperience:experience,strideSeriesPreference:sets===2?'two':'three',sports:'Padel',sportFrequency:1,coachScreen:'none',movementRestrictions:restricted?['overhead']:mode==='restricted'?['hinge']:[],coachRestrictions:[],history:[],health:[],photos:[],readiness:[],settings:{}};
 profiles={current:'synthetic',items:{synthetic:{name:'Fixture QA',data:d}}};gyms={[gym]:{present,absent}};
 createProgram(8,3);d.program.started=T;
 const p0=d.program;
 const plans=[];
 for(let i=0;i<24;i++){
  const now=T+(Math.floor(i/3)*7+[0,2,4][i%3])*86400000;
  if(['established','held-hinge'].includes(mode)) {
    const prev=now-2*86400000;
    d.history=[{date:prev,start:prev-3600000,end:prev,gym,originalGym:gym,programId:p0.id,sessionNumber:i%3+1,closureKind:'finished',originalPlan:mode==='held-hinge'?['hip','leg','kbdead']:['hip','leg','legext'],
     originalPrescription:{press:{sets:2,reps:'10–12',rest:90},hip:{sets:2,reps:'10–12',rest:90}},
     feedback:{difficulty:'normal',fatigue:'normal'},logs:(mode==='held-hinge'?['hip','leg','kbdead']:['hip','leg','legext']).flatMap(k=>[1,2].map(setNumber=>({k,kg:10,reps:10,gym,feel:'normal',setNumber,status:'complete',date:prev}))) }];
  }
  const p={...p0,completed:i};
  const mins=mode==='short'?35:60;
 const s=coachPrescription(mins,p,now,{futurePreview:true});
  const rows=(s.plan||[]).map((k,j)=>{const q=s.details?.[k]||{};return {k,title:E[k]?.[0]||k,family:gear(k),pattern:movementPatterns[k]||null,dose:q,
   plannedMinutes:Number.isFinite(q.minutes)?q.minutes:null,confirmed:exercisePresent(k),allowed:safeAvailable(k),timed:isTimed(k),first:j===0};});
  plans.push({slot:i+1,week:(i/3|0)+1,phase:cyclePhase(p).phase,kind:s.kind,valid:s.valid,rows,estimate:strideEstimateTarget(s,mins),
   warnings:s.warnings||[],template:typeof sessionTemplate==='function'?sessionTemplate(p,i):[],admissions:known.filter(k=>present.includes(k)||['free','bar','pulley','body'].includes(gear(k))).map(k=>[k,gear(k),exercisePresent(k),safeAvailable(k),movementPatterns[k]||null])});
 }
 out.push({focus,mixed,sets,restricted,mode,experience,nativeExperienceField:typeof strideResistanceExperienceField==='function',plans});
 }
 return out;
 }""")
 print(json.dumps(scenarios,ensure_ascii=False))
 b.close()
srv.shutdown()
