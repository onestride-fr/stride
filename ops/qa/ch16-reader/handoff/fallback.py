"""Isolated fallback using only read transactions and an offline shell."""
from pathlib import Path
exec(Path(__file__).with_name('run.py').read_text().rsplit('with sync_playwright() as w:',1)[0])
here=Path(__file__).resolve().parent
def view(p):
 p.wait_for_function("document.querySelector('#state')?.textContent && !document.querySelector('#state').textContent.includes('en cours')")
 assert 'Activation refusée' in p.inner_text('h1')
 assert p.evaluate("typeof Journal==='undefined' && typeof save==='undefined' && typeof commitFeedback==='undefined'")
 assert p.locator('iframe,#seed').count()==0
 return p.inner_text('#state')
def serve_hold(p):
 srv.cut=False;srv.build=here
 p.evaluate("""async()=>{window.previous=navigator.serviceWorker.controller;
 await (await navigator.serviceWorker.ready).update()}""")
 p.wait_for_function("navigator.serviceWorker.controller!==window.previous")
 srv.cut=True
 response=p.reload(wait_until='domcontentloaded')
 assert response.from_service_worker and response.body()==(here/'index.html').read_bytes()
 return view(p)
def fresh_hold(c,tab):
 c.set_offline(True)
 p=tab()
 assert p.evaluate('navigator.onLine') is False
 for path in ['frame.html','index.html']:
  response=p.goto(url+path,wait_until='domcontentloaded')
  assert response.from_service_worker and response.body()==(here/'index.html').read_bytes()
  view(p)
 assert p.evaluate("fetch('./bridge.js').then(()=>false,()=>true)")
 return p
def existing(b):
 c,old,p,tab,_=begin(b)
 p.click('#seed')
 f=reader(p);base_head=wait(p)
 launch(p,f,True);prior=work(p,f,True);confirm(f)
 h=wait(p);check_closed(p,base_head,prior,h,True,True)
 expected=keys(p)
 source=raw(p)
 status=serve_hold(p)
 assert 'exclusivité inconnue' in status,status
 assert raw(p)==source and keys(p)==expected
 # Capture transaction modes on a manual re-read.
 modes=p.evaluate("""async()=>{
  const proto=IDBDatabase.prototype,fn=proto.transaction,seen=[];
  try{
   proto.transaction=function(name,mode,...rest){
    if(this.name==='qa-c1-r276-atomic')seen.push(mode);
    return fn.call(this,name,mode,...rest)
   };
   await review();return seen;
  }finally{proto.transaction=fn}
 }""")
 assert modes==['readonly']
 assert p.evaluate('async()=> (await inspectCopy()).h')==h
 guards=p.evaluate("""async()=>{
  const x=await inspectCopy(),out=[];
  for(const mutate of [y=>y.r.bytes+=' ',y=>y.r.key+='x',y=>delete y.r,
   y=>y.p.doc.items.neighbor.data.weight++,y=>y.v.rev++,y=>y.p.doc.items['qa-actual'].data.active.logs.pop()]){
   const y=structuredClone(x);mutate(y);
   try{check(y);out.push('FAIL')}catch(e){out.push(e.message)}
  }
  return out
 }""")
 assert guards==['RECU_INCOHERENT']*4+['VERSION_INCOHERENTE','CLOTURE_INCOHERENTE'],guards
 # The worker cannot disable an already resident script.
 old_write(old,45)
 p.wait_for_function("document.querySelector('#state').innerText.includes('Divergence')")
 final=raw(p)
 assert final!=source
 p.close();old.close()
 q=fresh_hold(c,tab)
 assert 'Divergence' in view(q)
 result=q.evaluate("async()=> (await inspectCopy()).h")
 assert result==h and keys(q)==expected and raw(q)==final
 for field,count in [('old',1),('copy',2)]:
  obj=json.loads(q.inner_text('#'+field))
  assert list(obj['items'])==['qa-actual']
  assert len(data(dict(doc=obj))['history'])==count
 out(case='fallback',receipt=h['lastReceipt'],keys=expected,initial=status,
     final=view(q),modes=modes,guards=guards,oldWriterStillLive=True,activation=False,
     offline=True,history=[1,2],heading=q.inner_text('h1'))
 c.close()
def empty(b):
 c,old,p,tab,_=begin(b)
 assert keys(p)==[]
 source=raw(p)
 p.evaluate('''()=>{
  const proto=IDBObjectStore.prototype,add=proto.add;
  proto.add=function(v,k){
   if(k==='v1'){proto.add=add;return add.call(this,v,'head')}
   return add.call(this,v,k)
  }
 }''')
 p.click('#seed');refuse(p,'ConstraintError')
 assert keys(p)==[] and raw(p)==source
 offline(p);p.wait_for_selector('#seed')
 assert keys(p)==[] and raw(p)==source
 assert 'Aucune capture' in serve_hold(p)
 p.close();old.close()
 q=fresh_hold(c,tab)
 assert 'Aucune capture' in view(q) and keys(q)==[] and raw(q)==source
 out(case='empty',aborted='ConstraintError',state=view(q),entries=0,offline=True,activation=False)
 c.close()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 out(browser=b.version,review={k:digest((here/k).read_bytes()) for k in ['sw.js','index.html','review.js']})
 for name in os.getenv('CASES','existing empty').split():globals()[name](b)
 b.close()
srv.shutdown()
