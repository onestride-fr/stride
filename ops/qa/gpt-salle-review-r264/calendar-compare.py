"""Same context, real prescription composition, not only session labels."""
import json,sys
from collections import Counter
def read(f):return [json.loads(l) for l in open(f) if l.startswith('{"n"')]
for focus, region in [(sys.argv[1], 'lower' if sys.argv[1]=='glutes' else 'upper')]:
    a,b=(read(f'{focus}-{case}.jsonl') for case in ('stock','candidate'))
    assert len(a)==len(b)==6
    for i in [0,3]:
        def day_spacing(rows):
            ds=[x['day'] for x in rows if x['kind'].startswith(region)]
            assert len(ds)==2
            return min(ds[1]-ds[0],7-ds[1]+ds[0])
        bef,aft=a[i:i+3],b[i:i+3]
        assert day_spacing(bef)==2 and day_spacing(aft)==3,(focus,bef,aft)
        assert Counter(x['kind'] for x in bef)==Counter(x['kind'] for x in aft)
        assert bef[0]['plan']!=aft[0]['plan'],(focus,bef[0]['plan'])
        def direct(rows):
            g={'glutes':{'glutes'},'chest':{'chest'}}[focus]
            return sum(sum(x['details'][k]['sets'] for k,m in x['proof']['coverage'].items() if m in g) for x in rows)
        assert direct(aft)>=direct(bef)>0,(focus,direct(bef),direct(aft))
        assert all(0<x['minutes']<=45 for x in aft)
        print(json.dumps({'focus':focus,'week':1+i//3,'gapDaysBefore':day_spacing(bef),'gapDaysAfter':day_spacing(aft),'directSetsBefore':direct(bef),'directSetsAfter':direct(aft),'plansBefore':[x['plan'] for x in bef],'plansAfter':[x['plan'] for x in aft]},ensure_ascii=False))
