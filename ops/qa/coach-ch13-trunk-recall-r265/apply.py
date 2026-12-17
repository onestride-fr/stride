from pathlib import Path
import json,sys,hashlib
f=Path(sys.argv[1]);s=f.read_text()
for a,b in json.loads(Path(__file__).with_name('delta.json').read_text()):
 assert s.count(a)==1,(a[:100],s.count(a));s=s.replace(a,b,1)
f.write_text(s);print('trunk-html',hashlib.sha256(f.read_bytes()).hexdigest())
