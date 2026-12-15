#!/usr/bin/env python3
"""Integrated biset QA gate, exact local Pages. No deployment, no real data."""
import argparse, importlib.util, json, os, shutil, subprocess
from time import perf_counter
from pathlib import Path
from tempfile import TemporaryDirectory
from hashlib import sha256

HERE=Path(__file__).resolve().parent
OLD=('e6496ca95f319080d9165c75f24a84a7fb927736b39f1c98c2b04b669cd79082',
     'e5f1a9c97e2cfc17ec06c086d0676f94937c0e093d1f419f066a963cb90bc6d0')
NEW=('908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed',
     '73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f')
CACHE_OLD='stride-demo-current-classic-health-compat-r239-local-only'
CACHE='stride-demo-current-classic-health-compat-r240-local-only'
STOCK='stride-demo-current-v1.0.187-r240-catalogue-5'
FILES=('index.html','sw.js')
def read(p):return p.read_text(encoding='utf-8')
def replace(s,old,new,expected=1):
    if s.count(old)!=expected:raise ValueError('stale kit anchor: '+old)
    return s.replace(old,new)
def mod(p,name):
    spec=importlib.util.spec_from_file_location(name,p)
    module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module);return module
def digest(p):return tuple(sha256((p/f).read_bytes()).hexdigest() for f in FILES)
def section(s,a,b):
    start=s.index(a);end=s.index(b,start+len(a));return s[start:end]

def mixed_witness(archived):
    # Reuse the native full-workout and compatible substitution witnesses;
    # neither calls an artificial plan generator. Match the paired screen's
    # logical key, not the deliberate stock-compatible persisted pointer.
    rest=section(archived," const subSeed=await ev(", " // Fully generated workout from its first exercise")
    mixed=section(archived," // Fully generated workout from its first exercise"," const layoutParity=[];")
    mixed=replace(mixed,"k:a.plan[a.i],pair:a.coachPair?.state?.phase||null,",
        "k:a.coachPair?['dbpress','dbrow'][a.coachPair.state.next]:a.plan[a.i],pair:a.coachPair?.state?.phase||null,")
    a=" assert.equal(new Set(repeated.map(x=>x.k+':'+x.pairRound)).size,repeated.length);"
    mixed=replace(mixed,a,a+"""
 assert(repeated.filter(x=>x.k==='dbpress').every(x=>x.kg===22&&x.reps===10&&x.repetitionBasis==='total'));
 assert(repeated.filter(x=>x.k==='dbrow').every(x=>x.kg===18&&x.reps===9&&x.repetitionBasis==='per_side'));
""")
    return rest+mixed+"\n console.log(JSON.stringify({replacementFullProof,fullMixedProof,routeFallback}));\n"

def main():
    p=argparse.ArgumentParser(description=__doc__)
    for key in ('kit','stock','old','chromium','reader'):p.add_argument(key,type=Path)
    p.add_argument('--mode',choices=('build','all','mixed','health','ordinary','busy','overrun','stops'),default='all')
    a=p.parse_args()
    kit,stock,old,browser,reader=(x.resolve(strict=True) for x in (a.kit,a.stock,a.old,a.chromium,a.reader))
    assert digest(stock)==NEW and digest(old)==OLD,'exact published source artifacts required'
    source_reader=mod(reader,'classic_reader')
    writer=mod(kit/'r240-classic-health-compat.py','marker_writer')
    with TemporaryDirectory(prefix='coach-r240-integrated-local-') as name:
        tmp=Path(name)
        working=tmp/'working';shutil.copytree(kit,working)
        fallback=tmp/'fallback';shutil.copytree(stock,fallback)
        (fallback/'index.html').write_text(source_reader.compatible_source(read(stock/'index.html')))
        (fallback/'sw.js').write_text(replace(read(stock/'sw.js'),STOCK,CACHE))
        writer.stage_writer(working/'r239-safety-transform.py')
        archived_native=read(kit/'native-fixture.test.cjs')
        mixed=mixed_witness(archived_native)
        health=replace(read(kit/'native-health-rollback-r240.txt'),CACHE_OLD,CACHE)
        health=replace(health,"stock:'r239'","stock:'r240-compatible'")
        ordinary=read(kit/'native-pwa-cycle-r238.txt')
        ordinary=replace(ordinary," await takeover(stockRoot,stockCache,false);",
          " await takeover(process.env.STRIDE_ROLLBACK_ROOT,'"+CACHE+"',false);")
        replay=read(kit/'r239-replay.py')
        for before,after in [*zip(OLD,NEW),('1.0.186-r239','1.0.187-r240'),('runtime-r239-local','runtime-r240-local')]:
            assert before in replay,before
            replay=replay.replace(before,after)
        replay=replace(replay,"    subprocess.run(['node','--test',*tests],check=True)",
            "    if os.environ.get('STRIDE_BUILD_ONLY')!='1':subprocess.run(['node','--test',*tests],check=True)")
        replay=replace(replay,"    if args.stock_projection:\n        subprocess.run(['node',str(patch/'r238-stock-projection-check.cjs'),str(patch)],check=True)",
            "    if args.stock_projection and os.environ.get('STRIDE_BUILD_ONLY')!='1':\n        subprocess.run(['node',str(patch/'r238-stock-projection-check.cjs'),str(patch)],check=True)")
        b="    subprocess.run(['python3',str(build),str(release),str(stage)],check=True)"
        replay=replace(replay,b,b+"""
    subprocess.run(['python3',os.environ['STRIDE_INTEGRATED_BUILD'],str(release),str(stage),
        os.environ['STRIDE_ROLLBACK_ROOT'],os.environ['STRIDE_INTEGRATED_READER'],os.environ['STRIDE_INTEGRATED_OLD']],check=True)
    if os.environ.get('STRIDE_BUILD_ONLY')=='1':raise SystemExit(0)
""")
        runner=working/'integrated-replay.tmp.py';runner.write_text(replay)
        brow=working/'local-browser/chrome-headless-shell-linux64/chrome-headless-shell'
        brow.parent.mkdir(parents=True,exist_ok=True)
        if brow.exists():brow.unlink()
        brow.symlink_to(browser)
        modes=['build','mixed','health','ordinary','busy','overrun','stops'] if a.mode=='all' else [a.mode]
        env={**os.environ,'STRIDE_INTEGRATED_BUILD':str(HERE/'r240-integrated-build.py'),
            'STRIDE_INTEGRATED_READER':str(reader),'STRIDE_INTEGRATED_OLD':str(old),
            'STRIDE_ROLLBACK_ROOT':str(fallback),'STRIDE_HEALTH_COMPAT':'1','STRIDE_HEALTH_LEGACY_MARKER':'0'}
        passes=[]; elapsed_seconds={}
        for mode in modes:
            if mode in ('health','ordinary','build'):
                (working/'native-pwa-cycle-r238.txt').write_text(ordinary if mode=='ordinary' else health)
            if mode in ('mixed','stops'):
                (working/'native-safety-r239.txt').write_text(mixed if mode=='mixed' else read(kit/'native-safety-r239.txt'))
            extra={'mixed':'native-safety','stops':'native-safety','health':'native-pwa-cycle',
                   'ordinary':'native-pwa-cycle','build':'native-pwa-cycle','busy':'native-midpoint','overrun':'native-overrun'}[mode]
            e={**env,'STRIDE_BUILD_ONLY':'1' if mode=='build' else '0'}
            print('QA_STAGE '+mode,flush=True)
            began=perf_counter()
            subprocess.run(['python3',str(runner),str(stock),str(browser),'--calculated','--stock-projection','--safety','--'+extra],
              cwd=working,check=True,env=e)
            assert digest(stock)==NEW and digest(old)==OLD,'source changed during QA'
            elapsed_seconds[mode]=round(perf_counter()-began,3)
            print('QA_TIME '+json.dumps({'mode':mode,'elapsedSeconds':elapsed_seconds[mode]}),flush=True)
            passes.append(mode)
            if mode!='build':print('NATIVE_PASS '+mode,flush=True)
        print('QA_PASS '+json.dumps({'modes':passes,'elapsedSeconds':elapsed_seconds,'noDeployment':True,'exactArtifactsStillMatch':True}),flush=True)
if __name__=='__main__':main()
