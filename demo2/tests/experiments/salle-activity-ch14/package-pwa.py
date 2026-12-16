"""Build the QA-only candidate; never use the QA cache name in a release."""
import hashlib,re,sys,subprocess
from pathlib import Path
p=Path(sys.argv[1]);q=Path(__file__).parent
sw=p/'sw.js';index=p/'index.html'
assert (p/'VERSION').read_text().strip()=='1.0.212'
assert (p/'BUILD_REVISION').read_text().strip()=='r265'
prefix='coach-demo2-v1.0.212-r265'
asset='stride-salle-daily-context.js';token=asset+'?v=ch14-pwa-1'
def one(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b,1)
original=sw.read_text()
name=re.search(r"const C='([^']+)'",original)[1]
assert re.fullmatch(re.escape(prefix)+r'-catalogue-5-[a-f0-9]{16}',name),name
subprocess.run([sys.executable,str(q/'instrument.py'),str(index)],check=True)
index.write_text(one(index.read_text(),'src="./'+asset+'"','src="./'+token+'"'))
mark=prefix+'-ch14-pwa-qa-'+hashlib.sha256(index.read_bytes()).hexdigest()[:16]
sw.write_text(one(one(original,"const C='"+name+"';","const C='"+mark+"';"),"const core=['./','./index.html',","const core=['./','./index.html','./"+token+"',"))
