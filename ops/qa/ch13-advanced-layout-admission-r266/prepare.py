from pathlib import Path
import hashlib, json
root = Path(__file__).parent
def prove(path, digest):
 assert hashlib.sha256(Path(path).read_bytes()).hexdigest()==digest,path
prove('stock/index.html','9b88ca04cf7690087b44608cac244f7beef9d7808d743fbb253469a1ccb9ea73')
prove('stock/sw.js','e08f32c1ae8332f40be9b0d4d34ce430f1669633bf57f2b1dc779f65aaa7893e')
s=Path('stock/index.html').read_text()
for i,(a,b) in enumerate(json.loads((root/'delta.json').read_text())):
 assert s.count(a)==1,(i,s.count(a));s=s.replace(a,b)
assert s.count('stride-coach-weekdays.js?v=3')==1
Path('producer/index.html').write_text(s.replace('stride-coach-weekdays.js?v=3','stride-coach-weekdays.js?v=4'))
s=Path('stock/sw.js').read_text()
assert s.count('stride-coach-weekdays.js?v=1')==1 and s.count('-r266-catalogue-')==1
Path('producer/sw.js').write_text(s.replace('stride-coach-weekdays.js?v=1','stride-coach-weekdays.js?v=4').replace('-r266-catalogue-', '-r266-qa-advanced-plan-'))
Path('producer/stride-coach-weekdays.js').write_bytes((root/'weekday-composed.cjs').read_bytes())
for arm in ('stock','producer'):
 print('Artifact',arm,*[hashlib.sha256((Path(arm)/name).read_bytes()).hexdigest() for name in ('index.html','sw.js','stride-coach-weekdays.js')])
