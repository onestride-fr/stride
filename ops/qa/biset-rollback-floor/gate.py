"""This is deliberately a rehearsal gate. It does not authorize any writer."""
from pathlib import Path
import hashlib, re, sys
root=Path(sys.argv[1])
def load(d):return {name:(d/name).read_bytes() for name in ('index.html','sw.js','VERSION','BUILD_REVISION')}
def digest(x):return hashlib.sha256(x).hexdigest()
def assert_pair(files,version,rev,html_hash,sw_hash):
    assert files['VERSION'].decode().strip()==version
    assert files['BUILD_REVISION'].decode().strip()==rev
    assert f'name="application-version" content="{version}"'.encode() in files['index.html']
    assert f"const C='stride-demo-current-v{version}-{rev}-catalogue-5'".encode() in files['sw.js']
    assert digest(files['index.html'])==html_hash and digest(files['sw.js'])==sw_hash
def convert(stock,old,new,prevrev,nextrev):
    d=stock.copy()
    tag=lambda x:f'name="application-version" content="{x}"'.encode()
    cache=lambda v,r:f"stride-demo-current-v{v}-{r}-catalogue-5".encode()
    for file,a,b in [('index.html',tag(old),tag(new)),('sw.js',cache(old,prevrev),cache(new,nextrev))]:
        assert d[file].count(a)==1
        d[file]=d[file].replace(a,b)
    d['VERSION']=(new+'\n').encode()
    d['BUILD_REVISION']=(nextrev+'\n').encode()
    return d
stock,floor=load(root/'stock/demo2'),load(root/'floor/demo2')
assert_pair(stock,'1.0.199','r252','cb7e22f0d018bc199a5ed17cac2728f8711460f34b121210f4a26e86a76ce5d7','6c77e5527215650725570474e84c010f86891a35c473c64248138dfa87715b0f')
floor_h='414072d30de5204e9b7571dc1ff07e06b3f7a8c44ed8c46f202aa4edb7afa519'
floor_sw='d6e5eeee91242ea9d986694ab5bad3fd411855ebe1f3c65b41a8399bec9a31ae'
assert_pair(floor,'1.0.200','r253',floor_h,floor_sw)
forward=convert(floor,'1.0.200','1.0.201','r253','r254')
fingerprint={ 'fallback':('1.0.200','r253',floor_h,floor_sw),
 'forward-rehearsal':('1.0.201','r254',digest(forward['index.html']),digest(forward['sw.js']))}
def admissible(role,files):
    if role not in fingerprint: return False
    try:assert_pair(files,*fingerprint[role]);return True
    except AssertionError:return False
assert admissible('fallback',floor) and admissible('forward-rehearsal',forward)
assert not admissible('fallback',stock)
assert not admissible('fallback',convert(stock,'1.0.199','1.0.200','r252','r253'))
assert not admissible('forward-rehearsal',convert(stock,'1.0.199','1.0.201','r252','r254'))
assert not admissible('fallback',{**floor,'sw.js':stock['sw.js']})
assert not admissible('writer',forward), 'Rehearsal must not authorize a writer'
for field,value in forward.items():(root/'forward/demo2'/field).write_bytes(value)
print(fingerprint)
