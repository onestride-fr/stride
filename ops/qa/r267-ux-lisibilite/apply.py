from pathlib import Path
import hashlib,json,sys
p=Path(sys.argv[1]);s=p.read_text()
expected=Path(__file__).with_name('baseline.sha').read_text().strip()
assert hashlib.sha256(s.encode()).hexdigest()==expected
for a,b in json.loads(Path(__file__).with_name('delta.json').read_text()):
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b)
p.write_text(s)
