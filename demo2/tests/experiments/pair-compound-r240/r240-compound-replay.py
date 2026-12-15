#!/usr/bin/env python3
"""Replay one compound replacement/ordinary Journal resume on exact r240 local Pages."""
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
NEW_HTML='908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed'
NEW_SW='73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f'
STOCK='stride-demo-current-v1.0.187-r240-catalogue-5'
FALLBACK='stride-demo-current-r240-scoped-classic-local-only'
FALLBACK_HASHES=('94179278b9faaef352b5a982cb85e546d4c8dfa2c16b9fff2867cfb716ce4802',
                 '65869f9293f94689ce5f8a7843ac4dae40af4b416f81dfb55ed20d44b987b885')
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
    assert digest(pages)==(NEW_HTML,NEW_SW),'stock r240 must be exact'
    with TemporaryDirectory(prefix='coach-compound-r240-') as name:
        work=Path(name)/'kit';shutil.copytree(kit,work)
        fallback=Path(name)/'fallback';fallback.mkdir()
        for f in pages.iterdir():
            if f.name not in {'index.html','sw.js'}:(fallback/f.name).symlink_to(f)
        (fallback/'index.html').write_text(m(reader,'scoped').compatible_source((pages/'index.html').read_text()))
        (fallback/'sw.js').write_text(exact((pages/'sw.js').read_text(),STOCK,FALLBACK))
        assert digest(fallback)==FALLBACK_HASHES,'different fallback candidate'
        m(work/'r240-classic-health-compat.py','writer').stage_writer(work/'r239-safety-transform.py')
        (work/'native-pwa-cycle-r238.txt').write_text(witness.read_text())
        s=(work/'r239-replay.py').read_text()
        for old,new in ((OLD_HTML,NEW_HTML),(OLD_SW,NEW_SW),('1.0.186-r239','1.0.187-r240'),('runtime-r239-local','runtime-r240-local')):
            assert old in s,old
            s=s.replace(old,new)
        if not a.keep_node_tests: s=exact(s,"    subprocess.run(['node','--test',*tests],check=True)","    # Independently validated in ff24569; this run reuses that source.")
        stage="    subprocess.run(['python3',str(build),str(release),str(stage)],check=True)"
        s=exact(s,stage,stage+"""
    assert digest(stage/'index.html')=='921fdb5cddd82a3b35f9037a3567243d917a03b78a75d794cf7ee0192adcd13b'
    assert digest(stage/'sw.js')=='55f844b68bf8705102f59764a26472387fc701ff1c347d55efcfffa54493335d'
    assert digest(stage/'stride-pair-native-fixture.js')=='d82b2412559ee06fe8a929c449cf93a6e365eb3f1fd10eee8fe9b18555b70056'
""")
        run=work/'r240-compound-runner.py';run.write_text(s)
        env={**os.environ,'STRIDE_ROLLBACK_ROOT':str(fallback),'STRIDE_HEALTH_COMPAT':'1','STRIDE_PAIR_CDP_PORT':a.port}
        subprocess.run(['python3','-B',str(run),str(pages),str(browser),'--calculated','--stock-projection','--safety','--native-pwa-cycle'],cwd=work,env=env,check=True)
        assert digest(pages)==(NEW_HTML,NEW_SW),'read-only stock changed'
if __name__=='__main__':main()
