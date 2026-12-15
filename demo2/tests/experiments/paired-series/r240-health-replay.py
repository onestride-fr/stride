#!/usr/bin/env python3
"""Replay the archived r239 biset on exact r240 Pages, without editing either release."""
import argparse, importlib.util, os, shutil, subprocess
from pathlib import Path
from hashlib import sha256
from tempfile import TemporaryDirectory
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('kit',type=Path,help='Merged isolated r238 + r239 QA kit')
p.add_argument('r240',type=Path,help='r240 built demo2')
p.add_argument('r239',type=Path,help='r239 built demo2')
p.add_argument('chromium',type=Path)
p.add_argument('--mode',choices=('health-rollback','health-compat','health-legacy-marker','classic-pwa','native-safety','overrun','busy'),default='health-rollback')
a=p.parse_args()
r239=a.r239.resolve(strict=True);r240=a.r240.resolve(strict=True);chrome=a.chromium.resolve(strict=True)
hashes={
 'r239':('e6496ca95f319080d9165c75f24a84a7fb927736b39f1c98c2b04b669cd79082',
         'e5f1a9c97e2cfc17ec06c086d0676f94937c0e093d1f419f066a963cb90bc6d0'),
 'r240':('908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed',
         '73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f')
}
for name,source in (('r239',r239),('r240',r240)):
    assert tuple(sha256((source/x).read_bytes()).hexdigest() for x in ('index.html','sw.js'))==hashes[name],name+' artifacts mismatch'
witness=Path(__file__).with_name('native-health-rollback-r240.txt')
with TemporaryDirectory(prefix='coach-biset-r240-archive-') as name:
    base=Path(name)
    for item in a.kit.resolve(strict=True).iterdir():
        if item.is_file():shutil.copyfile(item,base/item.name)
    s=(base/'r239-replay.py').read_text()
    for before,after in [*zip(hashes['r239'],hashes['r240']),
          ('1.0.186-r239','1.0.187-r240'),('runtime-r239-local','runtime-r240-local'),
          ('Exact public r239 commit b7f557747a0a2cc1c41908baa35e4fb564b691e4','Exact public r240 commit 078c83c813df43d396d6bcfd073520912c6c78e9')]:
        assert before in s,before
        s=s.replace(before,after)
    compat=a.mode=='health-compat'
    legacy_marker=a.mode=='health-legacy-marker'
    if a.mode in ('health-rollback','health-compat','health-legacy-marker'):
        shutil.copyfile(witness,base/'native-pwa-cycle-r238.txt')
    rollback=r239
    if compat or legacy_marker:
        spec=importlib.util.spec_from_file_location('neutral_health_compat',Path(__file__).with_name('r240-classic-health-compat.py'))
        mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
        if compat:
            rollback=base/'classic-compat'
            mod.stage_classic(r239,rollback)
        mod.stage_writer(base/'r239-safety-transform.py')
    nested=base/'r240-replay.tmp.py';nested.write_text(s)
    brow=base/'local-browser/chrome-headless-shell-linux64/chrome-headless-shell'
    brow.parent.mkdir(parents=True)
    brow.symlink_to(chrome)
    mode={'health-rollback':'native-pwa-cycle','health-compat':'native-pwa-cycle','health-legacy-marker':'native-pwa-cycle','classic-pwa':'native-pwa-cycle','native-safety':'native-safety','overrun':'native-overrun','busy':'native-midpoint'}[a.mode]
    subprocess.run(['python3',str(nested),str(r240),str(chrome),'--calculated','--stock-projection','--safety','--'+mode],
                   cwd=base,check=True,env={**os.environ,'STRIDE_ROLLBACK_ROOT':str(rollback),'STRIDE_HEALTH_COMPAT':'1' if compat else '0','STRIDE_HEALTH_LEGACY_MARKER':'1' if legacy_marker else '0'})
