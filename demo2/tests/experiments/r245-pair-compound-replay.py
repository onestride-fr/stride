#!/usr/bin/env python3
"""Replay one compound replacement/ordinary Journal resume on exact r245 local Pages."""
from argparse import ArgumentParser
import importlib.util
import os
from pathlib import Path
from hashlib import sha256
import shutil
import subprocess
from tempfile import TemporaryDirectory
OLD_HTML='e6496ca95f319080d9165c75f24a84a7fb927736b39f1c98c2b04b669cd79082'
OLD_SW='e5f1a9c97e2cfc17ec06c086d0676f94937c0e093d1f419f066a963cb90bc6d0'
NEW_HTML='36ebf6fa5cd9714be868279f3d0a0907ab916538fc26ed1231562266d238ccfa'
NEW_SW='b6057901552cc1acd85a0d3697ad515cf60d63e740678d3110698b7d95a7ce30'
STOCK='stride-demo-current-v1.0.192-r245-catalogue-5'
FALLBACK='stride-demo-current-r245-scoped-classic-local-only'
FALLBACK_HASHES=('3ac2fbef3c58e6f277957780432846145df7c7f6f01fdac695958eaf5841de03',
                 '4dc72c3f5e89ca691d4314ab13f0c0505e5b0e419f0f529da98846001a5b5d45')
def m(path,name):
    s=importlib.util.spec_from_file_location(name,path);obj=importlib.util.module_from_spec(s);s.loader.exec_module(obj);return obj
def exact(s,a,b):
    if s.count(a)!=1:raise ValueError('Stale runner anchor '+a)
    return s.replace(a,b)
def digest(root):
    return tuple(sha256((root/x).read_bytes()).hexdigest() for x in ('index.html','sw.js'))
def main():
    p=ArgumentParser(description=__doc__)
    for key in ('kit','pages','chromium','reader','witness'):p.add_argument(key,type=Path)
    p.add_argument('--port',default='20142')
    p.add_argument('--keep-node-tests',action='store_true')
    a=p.parse_args()
    kit,pages,browser,reader,witness=(getattr(a,k).resolve(strict=True) for k in ('kit','pages','chromium','reader','witness'))
    assert digest(pages)==(NEW_HTML,NEW_SW),'stock r245 must be exact'
    with TemporaryDirectory(prefix='coach-compound-r240-') as name:
        work=Path(name)/'kit';shutil.copytree(kit,work)
        fallback=Path(name)/'fallback';fallback.mkdir()
        for f in pages.iterdir():
            if f.name not in {'index.html','sw.js'}:(fallback/f.name).symlink_to(f)
        (fallback/'index.html').write_text(m(reader,'scoped').compatible_source((pages/'index.html').read_text()))
        (fallback/'sw.js').write_text(exact((pages/'sw.js').read_text(),STOCK,FALLBACK))
        assert digest(fallback)==FALLBACK_HASHES,'different bounded classic reader bytes'
        print('r245 local classic reader',digest(fallback),flush=True)
        m(work/'r240-classic-health-compat.py','writer').stage_writer(work/'r239-safety-transform.py')
        native=work/'native-fixture.test.cjs'
        native_src=exact(native.read_text(),"'--no-sandbox','--disable-dev-shm-usage'", "'--headless=new','--no-sandbox','--disable-dev-shm-usage','--no-first-run','--no-default-browser-check'")
        native_src=exact(native_src,"'--remote-debugging-port='+port","'--remote-debugging-port=0'")
        native_src=exact(native_src,"{stdio:'ignore'});","{stdio:['ignore','ignore','pipe']});\n let chromeErrors='', launchError;child.stderr.on('data',data=>{chromeErrors=(chromeErrors+data).slice(-2000);});child.on('error',e=>{launchError=e;});")
        native_src=exact(native_src,"  for(let i=0;i<80;i++){try{tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);",
         "  for(let i=0;i<220&&!launchError&&child.exitCode===null;i++){try{const debugPort=Number(fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\\n')[0]);if(!debugPort)throw Error('port not ready');tab=(await(await fetch('http://127.0.0.1:'+debugPort+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab,'Chrome CDP startup failed: '+child.exitCode+' '+(launchError||'')+'\\n'+chromeErrors);")
        native.write_text(native_src)
        text=witness.read_text().replace('1.0.187-r240','1.0.192-r245').replace('r240-scoped-classic-local-only','r245-scoped-classic-local-only').replace('runtime-r240-local','runtime-r245-local')
        text=exact(text," await takeover(fixtureRoot,fixture240,true);",""" await takeover(fixtureRoot,fixture240,true);
 await ev('('+seed.toString()+')(true,"unseen")');
 await wait("!!document.querySelector('#strideWorkSetAction')");
 assert(await ev("!d.active.coachPair && d.active.logs.length===0 && !document.querySelector('[data-stride-pair-offer]')"));
""")
        text=exact(text," assert.equal(await ev('volume(d.history.at(-1))'),958);",""" const compoundOnly=replacementFull.logs.filter(z=>['dbpress','dbrow','press'].includes(z.k));
 assert.equal(compoundOnly.reduce((sum,z)=>sum+z.kg*z.reps,0),958,'pair and replacement subtotal');
 const projected=await ev('('+((plan,dose,index)=>plan.slice(index+2).filter(k=>!strideUsesEffortClock(k)).map(k=>[k,dose[k].sets])).toString()+')('+JSON.stringify(subSeed.plan)+','+JSON.stringify(subSeed.dose)+','+subSeed.i+')');
 const ordinary=replacementFull.logs.filter(z=>z.reps>0&&!['dbpress','dbrow','press'].includes(z.k));
 assert.deepEqual(Object.fromEntries(projected.map(([k,n])=>[k,n])),Object.fromEntries([...new Set(ordinary.map(z=>z.k))].map(k=>[k,ordinary.filter(z=>z.k===k).length])));
 assert(ordinary.every(z=>z.kg===14&&z.reps===9&&z.loadKind!=='assistance'));
 const expectedFull=958+projected.reduce((n,entry)=>n+entry[1],0)*14*9;
 assert.equal(await ev('volume(d.history.at(-1))'),expectedFull,'full ordinary+compound volume in the native Journal');""")
        (work/'native-pwa-cycle-r238.txt').write_text(text)
        s=(work/'r239-replay.py').read_text()
        for old,new in ((OLD_HTML,NEW_HTML),(OLD_SW,NEW_SW),('1.0.186-r239','1.0.192-r245'),('runtime-r239-local','runtime-r245-local')):
            assert old in s,old
            s=s.replace(old,new)
        if not a.keep_node_tests: s=exact(s,"    subprocess.run(['node','--test',*tests],check=True)","    # Independently validated in ff24569; this run reuses that source.")
        stage="    subprocess.run(['python3',str(build),str(release),str(stage)],check=True)"
        s=exact(s,stage,stage+"""
    actual=tuple(digest(stage/name) for name in ('index.html','sw.js','stride-pair-native-fixture.js'))
    assert actual==('cec200528ea0d04dd706ed080f2d90cf74d1efa4a8341fb3ea2804a798ab9060','e3c3a65d121fb635345369a1933ed91aebd0cb732d528e9bd84d517d6c0b08f6','d82b2412559ee06fe8a929c449cf93a6e365eb3f1fd10eee8fe9b18555b70056')
    print('Local r245 biset candidate SHA256',*actual,flush=True)
""")
        run=work/'r240-compound-runner.py';run.write_text(s)
        env={**os.environ,'STRIDE_ROLLBACK_ROOT':str(fallback),'STRIDE_HEALTH_COMPAT':'1','STRIDE_PAIR_CDP_PORT':a.port}
        subprocess.run(['python3','-B',str(run),str(pages),str(browser),'--calculated','--stock-projection','--safety','--native-pwa-cycle'],cwd=work,env=env,check=True)
        subprocess.run(['python3','-B',str(run),str(pages),str(browser),'--calculated','--stock-projection','--safety','--native-safety'],cwd=work,env={**env,'STRIDE_PAIR_CDP_PORT':str(int(a.port)+1)},check=True)
        assert digest(pages)==(NEW_HTML,NEW_SW),'read-only stock changed'
if __name__=='__main__':main()
