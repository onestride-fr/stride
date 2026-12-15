#!/usr/bin/env python3
"""Replay the archived biset experiment against exact r239 Pages artifacts, localhost only."""
import argparse, os, re, shutil, subprocess
from pathlib import Path
from hashlib import sha256
from tempfile import TemporaryDirectory
html_expected='e6496ca95f319080d9165c75f24a84a7fb927736b39f1c98c2b04b669cd79082'
sw_expected='e5f1a9c97e2cfc17ec06c086d0676f94937c0e093d1f419f066a963cb90bc6d0'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('r238',type=Path)
parser.add_argument('chromium',type=Path)
parser.add_argument('--venue',choices=('primary','secondary','outside'),default='primary')
parser.add_argument('--calculated',action='store_true',help='Apply the isolated computed timing delta to the temporary copy')
parser.add_argument('--native-admission',action='store_true',help='Run the short stale-offer and observed timer witness')
parser.add_argument('--native-midpoint',action='store_true',help='Run the synthetic A1-only fallback, reload, time estimate and Journal witness')
parser.add_argument('--native-stock-missing',action='store_true',help='Replay the independent stock downgrade with B pending and no fixture module')
parser.add_argument('--native-overrun',action='store_true',help='Use the isolated wall-clock cutoff guard and replay a real elapsed overrun')
parser.add_argument('--stock-projection',action='store_true',help='Stage the separate stock-compatible cursor experiment')
parser.add_argument('--native-pwa-cycle',action='store_true',help='Use actual same-origin SW takeovers between exact stock r238 and the staged fixture')
parser.add_argument('--safety',action='store_true')
parser.add_argument('--native-safety',action='store_true')
args=parser.parse_args()
if args.native_pwa_cycle and (not args.stock_projection or args.native_stock_missing or args.native_admission or args.native_midpoint or args.native_overrun):
    parser.error('--native-pwa-cycle requires --stock-projection and no other native mode')
if args.stock_projection and (not args.calculated or args.native_admission or args.venue!='primary'):
    parser.error('--stock-projection requires calculated primary-venue admission')
if args.native_overrun and (not args.calculated or args.native_admission or args.native_midpoint or args.native_stock_missing or args.venue!='primary'):
    parser.error('--native-overrun requires --calculated and no other native mode')
if args.native_stock_missing and (not args.calculated or args.native_admission or args.native_midpoint or args.venue!='primary'):
    parser.error('--native-stock-missing requires --calculated and no other native mode')
if args.native_midpoint and (args.native_admission or args.venue!='primary'):
    parser.error('--native-midpoint requires primary venue and cannot combine with --native-admission')
if args.native_admission and (not args.calculated or args.venue!='primary'):
    parser.error('--native-admission requires --calculated and the primary venue')
release=args.r238.resolve(strict=True)
chromium=str(args.chromium.resolve(strict=True))
def digest(path): return sha256(path.read_bytes()).hexdigest()
if (digest(release/'index.html'),digest(release/'sw.js')) != (html_expected,sw_expected):
    raise SystemExit('Exact public r239 commit b7f557747a0a2cc1c41908baa35e4fb564b691e4 built artifacts required.')
def replace(src,old,new,expected=1):
    if src.count(old)!=expected: raise ValueError(f'Unexpected stale fixture anchor: {old}')
    return src.replace(old,new)
prototype=Path(__file__).parent
with TemporaryDirectory(prefix='coach-biset-r239-qa-') as name:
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
    if args.stock_projection:
        patch_name='r238-stock-projection.patch'
        subprocess.run(['patch','--batch','--forward','-p1','-i',str(prototype/patch_name)],cwd=patch,check=True)
    if args.native_overrun or args.stock_projection:
        subprocess.run(['patch','--batch','--forward','-p1','-i',str(prototype/'r238-expiry.patch')],cwd=patch,check=True)
    if args.safety: subprocess.run(['python3',str(prototype/'r239-safety-transform.py'),str(patch)],check=True)
    build=patch/'build-native-fixture.py'
    s=build.read_text()
    for old,new,n in [('ecf1edec6db66cc0bc1adf24b6138649b4eaf667bf39e10b58b353e2cb7c2cbc',html_expected,1),
        ('1bbdeca45e3acbaeb0fe0532c9d1b318a222369a2a7e597bd90238e6fff5e051',sw_expected,1),
        ('stride-demo-current-v1.0.177-r230-catalogue-5','stride-demo-current-v1.0.186-r239-catalogue-5',2),
        ('runtime-r230-local-only','runtime-r239-local-only',1)]:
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
    body=replace(body,'const port=19995','const port=Number(process.env.STRIDE_PAIR_CDP_PORT||19995)')
    if args.native_stock_missing:
        body=replace(body,'let offline=false;', 'let offline=false,stockOnly=false;')
        body=replace(body, 'if(offline){q.socket.destroy();return;}', "if(offline){q.socket.destroy();return;}if(stockOnly&&q.url.includes('stride-pair-native-fixture.js')){s.writeHead(404).end();return;}")
    if args.native_pwa_cycle:
        body=replace(body,'const root=path.resolve(process.argv[2]);let offline=false;', 'const fixtureRoot=path.resolve(process.argv[2]),stockRoot=path.resolve(process.env.STRIDE_STOCK_ROOT);let root=stockRoot,offline=false;')
        start=' await nav();\n await wait("navigator.serviceWorker && !!navigator.serviceWorker.controller");\n await wait("caches.match(\'./stride-pair-native-fixture.js?v=1\').then(Boolean)");\n'
        body=replace(body,start,'')
    if args.native_admission or args.native_midpoint or args.native_stock_missing or args.native_overrun or args.native_pwa_cycle or args.native_safety:
        a=body.index(' let baseline=await ev(')
        b=body.rfind(' }finally')
        report='native-pwa-cycle-r238.txt' if args.native_pwa_cycle else 'native-stock-projected-r238.txt' if args.stock_projection and args.native_stock_missing else 'native-overrun-r238.txt' if args.native_overrun else 'native-stock-missing-r238.txt' if args.native_stock_missing else 'native-midpoint-check.txt' if args.native_midpoint else 'calculated-native-check.txt'
        if args.native_safety: report='native-safety-r239.txt'
        witness=(prototype/report).read_text().replace('1.0.185-r238','1.0.186-r239').replace('runtime-r238-local','runtime-r239-local')
        if args.native_overrun and args.safety:
            # Reload intentionally does not auto-trigger B; test the separate
            # time gate by pressing the now-explicit Continue control.
            witness=replace(witness,' await nav();await ev(\'show("train")\');',
             ' await nav();await ev(\'show("train")\');\n await press(\'[data-pair-action=continue]:not([hidden]):not(:disabled)\');')
        body=body[:a]+witness+body[b:]
    native.write_text(body)
    for artifact in release.iterdir(): (stage/artifact.name).symlink_to(artifact)
    tests=sorted(str(p) for p in patch.glob('*.test.cjs') if p!=native and p.name!='live-fixture.test.cjs')
    subprocess.run(['node','--test',*tests],check=True)
    if args.stock_projection:
        subprocess.run(['node',str(patch/'r238-stock-projection-check.cjs'),str(patch)],check=True)
    subprocess.run(['python3',str(build),str(release),str(stage)],check=True)
    subprocess.run(['node',str(native),str(stage)],check=True,env={**os.environ,'STRIDE_CHROMIUM':chromium,'STRIDE_STOCK_ROOT':str(release)})
