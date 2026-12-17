import re,hashlib,sys
from pathlib import Path
p=Path(sys.argv[1]); f=p/'sw.js'; s=f.read_text()
g=re.search(r"const C='(coach-demo2-v1.0.212-r265)-catalogue-5-[a-f0-9]{16}';",s)
assert g
f.write_text(s.replace(g[0],"const C='"+g[1]+"-ch19-context-pwa-qa-"+hashlib.sha256((p/'index.html').read_bytes()).hexdigest()[:16]+"';",1))
