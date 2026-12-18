from pathlib import Path
import hashlib,sys
p=Path(sys.argv[1])
f=p/'index.html'; worker=p/'sw.js'
module='./coach-salle-exercise-variation.js?v=1'
tag=f'<script src="{module}"></script>'
source=(p/module.split('?')[0]).read_text()
s=f.read_text(); w=worker.read_text()
assert s.count(tag)==1 and '</script' not in source.lower()
assert w.count("'"+module+"',")==1
h=hashlib.sha256(s.encode()).hexdigest()[:16]
assert w.count(h)==1
built=s.replace(tag,'<script>\n'+source+'\n</script>')
f.write_text(built)
worker.write_text(w.replace("'"+module+"',",'').replace(h,hashlib.sha256(built.encode()).hexdigest()[:16]))
