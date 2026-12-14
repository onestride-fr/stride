from pathlib import Path
w=Path('coach2/force-undulation-prototype')
base=w/'pwa-baseline'
target=w/'pwa-candidate'
p=target/'sw.js'
s=(base/'sw.js').read_text()
a="const core=['./','./index.html',"
assert s.count(a)==s.count("stride-demo-current-v1.0.163-r216")==1
if p.exists(): p.unlink()
p.write_text(s.replace("stride-demo-current-v1.0.163-r216","stride-demo-current-v1.0.163-force-test").replace(a,a+"'./stride-coach-force.js?v=1',"))
