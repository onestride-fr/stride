#!/usr/bin/env python3
"""Read-only admission of the exact localhost QA build. Never a deploy tool."""
import argparse, importlib.util, json, os, re, shutil, subprocess
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

STOCK='stride-demo-current-v1.0.187-r240-catalogue-5'
PAIRED='stride-demo-current-pair-runtime-r240-local-only'
FALLBACK='stride-demo-current-classic-health-compat-r240-local-only'
SCHEMA='health_review_required_v1'
MODULE='stride-pair-native-fixture.js'
RESOURCE=MODULE+'?v=1'
PIN=('908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed',
     '73a31963e5fc43f2dd2352c3ca089c118aeacb030617f38d81fc4ba77c9cfe6f')

def need(ok,message):
    if not ok: raise ValueError(message)
def read(p): return p.read_text(encoding='utf-8')
def sha(p): return sha256(p.read_bytes()).hexdigest()
def cache(s):
    m=re.search(r"^const C='([^']+)';",s)
    need(m,'cache declaration missing')
    return m.group(1)
def has_module(p):
    return MODULE in read(p/'index.html') or MODULE in read(p/'sw.js') or (p/MODULE).exists()
def hashes(p): return {f:sha(p/f) for f in ('index.html','sw.js')}

def inspect(stock,paired,fallback,reader):
    need(tuple(hashes(stock).values())==PIN,'not exact stock r240')
    need(cache(read(stock/'sw.js'))==STOCK and not has_module(stock),'stock is not classic')
    paired_html,paired_sw=(read(paired/f) for f in ('index.html','sw.js'))
    need(cache(paired_sw)==PAIRED,'paired cache mismatch')
    need(paired_html.count('src="./'+RESOURCE+'"')==1 and paired_sw.count("'./"+RESOURCE+"'")==1,
         'paired HTML/SW helper URL mismatch')
    bundle=read(paired/MODULE)
    need("if(location.protocol!=='http:'||location.hostname!=='127.0.0.1')return;" in bundle,'missing localhost gate')
    need("profiles.current==='pair-fixture'" in bundle and SCHEMA in bundle,'missing fixture or stop marker')
    need(cache(read(fallback/'sw.js'))==FALLBACK and not has_module(fallback),'rollback outside supported compatible classic package')
    expected=reader.compatible_source(read(stock/'index.html'))
    need(read(fallback/'index.html')==expected,'rollback lacks exact verified classic reader')
    expected_sw=read(stock/'sw.js').replace(STOCK,FALLBACK,1)
    need(read(fallback/'sw.js')==expected_sw,'fallback SW differs beyond cache label')
    need(SCHEMA in expected and "function strideHasDurableReview(" in expected,'reader lacks marker contract')
    return {'stock':hashes(stock),'paired':{**hashes(paired),MODULE:sha(paired/MODULE)},
            'fallback':hashes(fallback),'schema':SCHEMA,'fallbackCache':FALLBACK,'localOnly':True}

def load_reader(path):
    spec=importlib.util.spec_from_file_location('verified_classic_reader',path)
    mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);return mod

def main():
    p=argparse.ArgumentParser(description=__doc__)
    for key in ('stock','paired','fallback','reader','old'):p.add_argument(key,type=Path)
    a=p.parse_args()
    reader=load_reader(a.reader)
    evidence=inspect(a.stock,a.paired,a.fallback,reader)
    subprocess.run(['node','--check',str(a.paired/MODULE)],check=True)
    subprocess.run(['node','--check',str(a.fallback/'sw.js')],check=True)
    # Strictly older r239 is a negative witness, never a fallback path.
    for bad in (a.old,a.stock):
        try: inspect(a.stock,a.paired,bad,reader)
        except ValueError as e: need('rollback outside supported' in str(e),str(e))
        else: raise AssertionError('unsupported classic fallback accepted')
    with TemporaryDirectory(prefix='stride-r240-gate-contra-') as name:
        # A ref alias/rename alone cannot authorize an old classic reader.
        bad=Path(name)
        (bad/'index.html').write_text(read(a.stock/'index.html'))
        (bad/'sw.js').write_text(read(a.fallback/'sw.js'))
        try: inspect(a.stock,a.paired,bad,reader)
        except ValueError as e: need('lacks exact verified' in str(e),str(e))
        else: raise AssertionError('cache alias authorized old reader')
        (bad/'index.html').write_text(read(a.paired/'index.html'))
        (bad/'sw.js').write_text(read(a.paired/'sw.js').replace(RESOURCE,MODULE+'?v=stale'))
        shutil.copyfile(a.paired/MODULE,bad/MODULE)
        try: inspect(a.stock,bad,a.fallback,reader)
        except ValueError as e: need('helper URL mismatch' in str(e),str(e))
        else: raise AssertionError('stale helper resource accepted')
    print('BUILD_PASS '+json.dumps({**evidence,'invalidFallbackRejected':3,'staleHelperRejected':True}),flush=True)
if __name__=='__main__':main()
