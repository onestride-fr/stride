import json, sys
from pathlib import Path
a,b=(json.loads(Path(p).read_text().strip().splitlines()[-1]) for p in sys.argv[1:])
assert a==b,(a,b)
old={k:(n,r,s) for k,n,r,s in b['native'][0]['dose']}
assert all(old[k]==(2,'8–10',120) for k in ['press','row','leg']) and old['ham']==(2,'10–15',90),old
print('COLD: same actual 2x35 doses and the Leg Curl never removed')
