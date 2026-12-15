#!/usr/bin/env python3
"""Stage and replay the r230 biset experiment against the pinned r237 assets, localhost only."""
import argparse, os, re, shutil, subprocess
from pathlib import Path
from hashlib import sha256
from tempfile import TemporaryDirectory
html_expected='87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d'
sw_expected='a8817fb672983fc5095c65267fc1618c4c424c583e7b63678d183765fe15e2ef'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('r237',type=Path)
parser.add_argument('chromium',type=Path)
parser.add_argument('--venue',choices=('primary','secondary','outside'),default='primary')
parser.add_argument('--calculated',action='store_true',help='Apply the isolated computed timing delta to the temporary copy')
parser.add_argument('--native-admission',action='store_true',help='Run the short stale-offer and observed timer witness')
parser.add_argument('--native-midpoint',action='store_true',help='Run the synthetic A1-only fallback, reload, time estimate and Journal witness')
args=parser.parse_args()
if args.native_midpoint and (args.native_admission or args.venue!='primary'):
    parser.error('--native-midpoint requires primary venue and cannot combine with --native-admission')
if args.native_admission and (not args.calculated or args.venue!='primary'):
    parser.error('--native-admission requires --calculated and the primary venue')
release=args.r237.resolve(strict=True)
chromium=str(args.chromium.resolve(strict=True))
def digest(path): return sha256(path.read_bytes()).hexdigest()
if (digest(release/'index.html'),digest(release/'sw.js')) != (html_expected,sw_expected):
    raise SystemExit('Exact candidate 9aae4f6db6785c8f57342263239c1b55cbe0659f built artifacts required.')
def replace(src,old,new,expected=1):
    if src.count(old)!=expected: raise ValueError(f'Unexpected stale fixture anchor: {old}')
    return src.replace(old,new)
prototype=Path(__file__).parent
with TemporaryDirectory(prefix='coach-biset-r237-qa-') as name:
    root=Path(name)
    patch=root/'patch'; stage=root/'stage'
    patch.mkdir(); stage.mkdir()
    for f in prototype.iterdir():
        if f.is_file() and (f.name.endswith('.cjs') or f.name=='build-native-fixture.py'):
            shutil.copyfile(f,patch/f.name)
    if args.calculated:
        for p in patch.glob('*.cjs'):
            p.write_text(p.read_text().rstrip('\n')+'\n')
        subprocess.run(['patch','--batch','--forward','-p1','-i',str(prototype/'r237-calculated-admission.patch')],cwd=patch,check=True)
    else:
        (patch/'calculated-timing.test.cjs').unlink(missing_ok=True)
    build=patch/'build-native-fixture.py'
    s=build.read_text()
    for old,new,n in [('ecf1edec6db66cc0bc1adf24b6138649b4eaf667bf39e10b58b353e2cb7c2cbc',html_expected,1),
        ('1bbdeca45e3acbaeb0fe0532c9d1b318a222369a2a7e597bd90238e6fff5e051',sw_expected,1),
        ('stride-demo-current-v1.0.177-r230-catalogue-5','stride-demo-current-v1.0.184-r237-catalogue-5',2),
        ('runtime-r230-local-only','runtime-r237-local-only',1)]:
        s=replace(s,old,new,n)
    build.write_text(s)
    entry=patch/'native-fixture-entry.cjs'
    entry.write_text(replace(entry.read_text(),"active()?.coachRevision==='0.3.124'","active()?.coachRevision==='0.3.127'"))
    native=patch/'native-fixture.test.cjs'
    body=replace(native.read_text(),"path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell')","process.env.STRIDE_CHROMIUM")
    body=replace(body,"d.active.coachRevision='0.3.124'","d.active.coachRevision='0.3.127'",2)
    if args.venue!='primary':
        a=body.index('async function seed'); b=body.index('async function lowerLayout')
        seed=body[a:b]
        for old,new in [("gym='Salle fictive'","gym='Seconde salle fictive'"),("'native-cycle'","'second-native-cycle'"),("[12,8]","[14,10]"),("k==='dbpress'?20:16","k==='dbpress'?26:19")]:
            seed=replace(seed,old,new)
        if args.venue=='outside':
            for old,new,n in [('lastDuration:60','lastDuration:75',1),('coachPrescription(60,p,now)','coachPrescription(75,p,now)',1),("value='60'","value='75'",2)]:
                seed=replace(seed,old,new,n)
        body=body[:a]+seed+body[b:]
    if args.venue=='outside':
        old='let baseline=await ev(\'(\'+seed.toString()+\')()\');'
        a=body.index(old)+len(old)
        report=r'''
 const witness=await ev(`(()=>({gym:d.gym,target:d.active.targetMinutes,
    sets:['dbpress','dbrow'].map(k=>d.active.prescription[k].sets),
    historical:d.history.map(h=>['dbpress','dbrow'].map(k=>h.originalPrescription[k].sets)),
    classic:!!document.getElementById('strideWorkSetAction')&&!d.active.coachPair&&!document.querySelector('[data-stride-pair-offer]')}))()`);
 assert.equal(witness.target,75);assert.deepEqual(witness.sets,[4,4]);
 assert.deepEqual(witness.historical,[[3,3],[3,3]]);assert(witness.classic);
 console.log(JSON.stringify(witness));return;
'''
        body=body[:a]+report+body[a:]
    if args.native_admission or args.native_midpoint:
        a=body.index(' let baseline=await ev(')
        b=body.rfind(' }finally')
        report='native-midpoint-check.txt' if args.native_midpoint else 'calculated-native-check.txt'
        body=body[:a]+(prototype/report).read_text()+body[b:]
    native.write_text(body)
    for artifact in release.iterdir(): (stage/artifact.name).symlink_to(artifact)
    tests=sorted(str(p) for p in patch.glob('*.test.cjs') if p!=native)
    subprocess.run(['node','--test',*tests],check=True)
    subprocess.run(['python3',str(build),str(release),str(stage)],check=True)
    subprocess.run(['node',str(native),str(stage)],check=True,env={**os.environ,'STRIDE_CHROMIUM':chromium})
