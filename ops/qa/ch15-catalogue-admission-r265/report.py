from collections import Counter
import json,sys
rows=[json.loads(s) for s in open(sys.argv[1])]
m=rows[0]['matrix']
steps=[s for s in rows if 'session' in s]
assert len(steps)==2*rows[0]['frequency'],len(steps)
seen=Counter(k for s in steps for k in s['plan'])
print({k:v for k,v in rows[0].items() if k!='matrix'})
print('Active labelled variants:',m['potential'])
print('Movement | eligibility | equipment confirmation | mannequin frames | picked | native plans')
for k,v in m['ids'].items():
    print(k,v['title'],v['eligible'],v['confirmed'],v['media'],seen[k], [s['session'] for s in steps if k in s['plan']],v['gear'], bool(v['reference']))
for s in steps:
    assert len(s['plan'])==len(set(s['plan'])),s
    print('Native plan and work counts:',s['session'],s['kind'],s['estimate'],s['work'])
for k in ('pushup','pushupknee','pushupincline','rdl','lunge','reverselunge','bulgariansquat','donkeykick'):
    assert not m['ids'][k]['active'] and not seen[k],k
