from pathlib import Path
import sys, json

def read(path):
    return [x for line in Path(path).read_text().splitlines() if (x:=json.loads(line)).get('slot')]

for case in sys.argv[1:]:
    s,c=(read('/tmp/'+case+'-'+arm+'.jsonl') for arm in ('before','after'))
    assert s and len(s)==len(c)
    if case!='back3':
        assert s==c,case
        continue
    assert len(s)==24
    adopted=0
    for a,b in zip(s,c):
        assert (a['slot'],a['kind'])==(b['slot'],b['kind'])
        if a['kind']=='upperB':
            assert 'row' in a['plan'] and 'pullover' not in a['plan']
            assert b['plan']==['pullover' if k=='row' else k for k in a['plan']]
            assert a['dose']['row']['sets']==b['dose']['pullover']['sets']
            assert b['estimate']['planned']<=a['estimate']['planned']
            adopted+=1
        else:
            assert a['plan']==b['plan']
        for k in set(a['plan']) & set(b['plan']):
            x=lambda d:{f:d[f] for f in ('sets','reps','rest','minutes','intensity')}
            assert x(a['dose'][k])==x(b['dose'][k]),(case,a['slot'],k)
    assert adopted==8
    print(f'{case}: {adopted}/8 extension exposures with invariant direct work, roles, anchors and dose')
