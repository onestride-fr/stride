#!/usr/bin/env python3
"""Rebase the archived producer fixture only; no code runs outside localhost."""
import argparse, importlib.util, os, subprocess, json
from pathlib import Path
from hashlib import sha256
from time import perf_counter
p=argparse.ArgumentParser()
for name in ('kit','stock','chrome'):p.add_argument(name,type=Path)
p.add_argument('mode',choices=('health','ordinary','mixed','busy'))
a=p.parse_args()
kit,stock,chrome=[x.resolve(strict=True) for x in (a.kit,a.stock,a.chrome)]
def read(p):return p.read_text()
def one(s,x,y):
 if s.count(x)!=1:raise ValueError('rebase anchor: '+x)
 return s.replace(x,y)
def sha(p):return sha256(p.read_bytes()).hexdigest()
def module(name):
 sp=importlib.util.spec_from_file_location(name,kit/(name+'.py'));m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m);return m
html,sw=(stock/f for f in ('index.html','sw.js'))
assert sha(html)=='b571e7b55de23237a45f5737044baf5b73c107cc34d01356ba45dc21bad3703a'
assert sha(sw)=='d6e5eeee91242ea9d986694ab5bad3fd411855ebe1f3c65b41a8399bec9a31ae'
for name in ('pair-browser.test.cjs','native-fixture.test.cjs'):
 q=kit/name
 q.write_text(one(read(q),"'--no-sandbox','--disable-dev-shm-usage'","'--headless','--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1'"))
assert "function strideHasDurableReview" in read(html) and "stride-pair-native-fixture" not in read(html)
stock_cache='stride-demo-current-v1.0.200-r253-catalogue-5'
pair_cache='stride-demo-current-pair-runtime-r253-local-only'
assert stock_cache in read(sw) and 'stride-pair-native-fixture' not in read(sw)
q=kit/'pair-browser.test.cjs'
j=read(q)
j=one(j," const port=19999,dir="," let port;const dir=")
j=one(j,"'--remote-debugging-port='+port","'--remote-debugging-port=0'")
j=one(j,"  for(let i=0;i<80;i++){try{tab=","  for(let i=0;i<220;i++){try{port=Number(fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\\n')[0]);tab=")
q.write_text(j)
mod=module('r240-classic-health-compat')
trans=kit/'r239-safety-transform.py'
mod.stage_writer(trans)
# The new stock transaction logs a set without persistProfiles(). Keep the
# localhost fixture's observed revision honest before and after that call.
# Forward the genuine DOM action to preserve r252's detached-button guard.
with trans.open('a') as f:
 f.write("""
change('native-fixture-entry',
 ('log=function(){','log=function(...args){'),
 (' return stockLog();',' return stockLog(...args);'),
 ('const stockLog=log;',""" + repr("""const stockCommitSet=strideCommitLoggedWorkSet;
strideCommitLoggedWorkSet=function(...args){
 if(!ownProfile())return stockCommitSet(...args);
 const old=readRaw();
 if(old!==observedRaw){alert('Version de profil plus récente. Recharge cet onglet.');return false;}
 const ok=stockCommitSet(...args);
 if(ok&&readRaw()!==old)notePersisted(readRaw());
 return ok;
};
const stockLog=log;""") + """))
""")
health=read(kit/'native-health-rollback-r240.txt')
for x,y in [('stride-demo-current-v1.0.187-r240-catalogue-5',stock_cache),('stride-demo-current-classic-health-compat-r239-local-only',stock_cache),('stride-demo-current-pair-runtime-r240-local-only',pair_cache),("stock:'r239'","stock:'r253-public-reader'")]:
 health=one(health,x,y)
ordinary=read(kit/'native-pwa-cycle-r238.txt').replace('stride-demo-current-v1.0.185-r238-catalogue-5',stock_cache).replace('stride-demo-current-pair-runtime-r238-local-only',pair_cache)
# Modes deliberately share the exact public reader as initial and fallback.
if a.mode in ('health','ordinary'):
 (kit/'native-pwa-cycle-r238.txt').write_text(health if a.mode=='health' else ordinary)
if a.mode=='mixed':
 archived=read(kit/'native-fixture.test.cjs')
 mixed=module('r240-integrated-bench').mixed_witness(archived)
 (kit/'native-safety-r239.txt').write_text(mixed)
replay=read(kit/'r239-replay.py')
for x,y in [('e6496ca95f319080d9165c75f24a84a7fb927736b39f1c98c2b04b669cd79082',sha(html)),('e5f1a9c97e2cfc17ec06c086d0676f94937c0e093d1f419f066a963cb90bc6d0',sha(sw)),('1.0.186-r239','1.0.200-r253'),('runtime-r239-local','runtime-r253-local')]:
 assert x in replay,x
 replay=replay.replace(x,y)
tail="    subprocess.run(['python3',str(build),str(release),str(stage)],check=True)"
replay=one(replay,tail,tail+"""
    bundle=stage/'stride-pair-native-fixture.js'
    assert all(x in bundle.read_text() for x in ("location.hostname!=='127.0.0.1'","profiles.current==='pair-fixture'","health_review_required_v1"))
    assert (stage/'index.html').read_text().count('src="./stride-pair-native-fixture.js?v=1"')==1
    assert (stage/'sw.js').read_text().count("'./stride-pair-native-fixture.js?v=1'")==1
    print('WRITER_QA_SHA',json.dumps({key:digest(stage/key) for key in ('index.html','sw.js','stride-pair-native-fixture.js')}),flush=True)
""".replace("json.dumps(","str("))
run=kit/'r253-replay.py';run.write_text(replay)
brow=kit/'local-browser/chrome-headless-shell-linux64/chrome-headless-shell';brow.parent.mkdir(parents=True,exist_ok=True);brow.symlink_to(chrome)
mode={'mixed':'native-safety','health':'native-pwa-cycle','ordinary':'native-pwa-cycle','busy':'native-midpoint'}[a.mode]
begin=perf_counter()
subprocess.run(['python3',str(run),str(stock),str(chrome),'--calculated','--stock-projection','--safety','--'+mode],cwd=kit,check=True,env={**os.environ,'STRIDE_HEALTH_COMPAT':'1','STRIDE_HEALTH_LEGACY_MARKER':'0','STRIDE_ROLLBACK_ROOT':str(stock)})
print('WRITER_QA_PASS',json.dumps({'mode':a.mode,'seconds':round(perf_counter()-begin,2),'noDeployment':True}),flush=True)
