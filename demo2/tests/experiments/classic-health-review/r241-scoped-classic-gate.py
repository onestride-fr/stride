#!/usr/bin/env python3
"""Stage isolated r241 release-shaped QA; no deployments and no write to inputs."""
from argparse import ArgumentParser
from pathlib import Path
from hashlib import sha256,sha1
import importlib.util
import json
import shutil
import subprocess
BASE="4670074eef8314cf13684169efb1d7b56af903d1"
EXACT={"index.html":"070f45279f24dc6e174b43fada7764648f7e50f099eede8d9ed8be2ed9709969","sw.js":"0191a07b45de86ccde05645d4018c5cf5fddd9c3777136614d8d13f9bf6322d5"}
SOURCE={"index.html":"b108f51e3e71ba36c1582318ca9f018d21c379c2","sw.js":"b08d94e388a7a81a748937e16d4d811b67561bcb"}
OLD='stride-demo-current-v1.0.188-r241-catalogue-5'
NEW='stride-demo-current-r241-scoped-classic-local-only'
INPUTS={
 'safety':'5f88fd541b08101e5de720dd811f3db3946e2f3d',
 'progression':'211c91942a78e0c5080a7a47d923e896b562f430',
 'force':'ff522daadcbe6fb82cc46f024dff5a8df0eeae96',
 'force-rotation':'2496d6ef558628e9100f04c8cf6719f3073c9b58',
 'complementary-phase':'aa90d616b70e47160818c04c40fdf3f37920d8c6',
 'local-consolidation':'6e26b208286b4da7d9c116a2db4f4d93f443ee99',
 'resistance-experience':'b2041b6faadb36bbda3f2b514d77fdce0d4b060c',
 'gym-intro':'9423822651e4fa375266f72b4f54fc6fa2274531',
 'side-basis':'7b45f1111d44ffde711ee22d7ddb7c095f44a804',
 'history-source':'24834c9df62b65d825e5180703c0093003ce5fdd',
 'history-health':'9b2475e882530f334fe0fd0165ef332f7a4b7526',
}
PATCHED={'history-source','history-health'}
def digest(p):return sha256(p.read_bytes()).hexdigest()
def gitblob(p):
    data=p.read_bytes()
    return sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()
def module(reader):
    s=importlib.util.spec_from_file_location('scoped',reader)
    m=importlib.util.module_from_spec(s);s.loader.exec_module(m);return m
def stage(root,target,patch):
    target.mkdir(parents=True)
    for f in root.iterdir():
        if f.name not in {'index.html','sw.js','tests'}:(target/f.name).symlink_to(f)
    html=patch.compatible_source((root/'index.html').read_text())
    assert 'function strideHasSessionBoundReview' in html and 'stride-pair-native-fixture.js' not in html
    sw=(root/'sw.js').read_text()
    keys=[k for k in (OLD,'coach-demo2-v1.0.188-r241') if sw.count(k)==1]
    assert len(keys)==1
    (target/'index.html').write_text(html)
    (target/'sw.js').write_text(sw.replace(keys[0],NEW))
def main():
    p=ArgumentParser(description=__doc__)
    for key in ('stock','sources','reader','extractor','history_test','out'):p.add_argument(key,type=Path)
    p.add_argument('--no-run',action='store_true')
    a=p.parse_args()
    stock,sources,reader,extractor,history_test=(x.resolve(strict=True) for x in (a.stock,a.sources,a.reader,a.extractor,a.history_test))
    out=a.out.resolve()
    assert not out.exists()
    assert {f:digest(stock/f) for f in EXACT}==EXACT
    assert {f:gitblob(sources/f) for f in SOURCE}==SOURCE
    assert all(gitblob(sources/'tests'/f'coach-{n}.cjs')==h for n,h in INPUTS.items())
    patch=module(reader)
    site=out/'site'/'demo2'; source=out/'source'/'demo2'
    stage(stock,site,patch)
    stage(sources,source,patch)
    shutil.copytree(sources/'tests',source/'tests')
    shutil.copyfile(extractor,source/'tests'/'coach-history-source.cjs')
    shutil.copyfile(history_test,source/'tests'/'coach-history-health.cjs')
    current={x.name:digest(x) for x in (source/'tests').rglob('*') if x.is_file() and x.parent==source/'tests'}
    changed=[x.name for x in (sources/'tests').iterdir() if x.is_file() and digest(x)!=current[x.name]]
    assert sorted(changed)==sorted(f'coach-{n}.cjs' for n in PATCHED),changed
    assert set(f.name for f in site.iterdir() if not f.is_symlink())=={'index.html','sw.js'}
    forms=(('safety',False),('progression',False),('force',False),('force-rotation',False),('complementary-phase',False),
       ('local-consolidation',True),('resistance-experience',True),('gym-intro',True))
    cmds=[['node',*(['--test'] if t else []),f'source/demo2/tests/coach-{s}.cjs',*([] if t else ['site/demo2'])] for s,t in forms]
    print(json.dumps({"base":BASE,"stock":EXACT,"patched":{f:digest(site/f) for f in EXACT},"changedTests":changed,"commands":cmds}),flush=True)
    if a.no_run:return
    logs=[]
    for cmd in cmds:
        print('QA_CMD '+' '.join(cmd),flush=True)
        r=subprocess.run(cmd,cwd=out,encoding='utf-8',stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
        print(r.stdout,flush=True)
        if r.returncode:raise SystemExit(r.returncode)
        logs.append(r.stdout)
    assert 'Coach historique classique : 5 cas' in logs[0], 'Scoped tests must execute, not skip'
    print('QA_GATE_PASS 8/8; historical marker witnesses executed',flush=True)
if __name__=='__main__':main()
