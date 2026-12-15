"""Compare complete prescriptions, not just the presence of a feature flag."""
import copy,json,sys
def read(p):
    with open(p) as f:return json.load(f)
a,b=map(read,sys.argv[1:3])
assert len(a)==len(b) and a
pairs=guards=reductions=0
for old,new in zip(a,b):
    assert [old[k] for k in ('f','weeks','duration','slot','k')]==[new[k] for k in ('f','weeks','duration','slot','k')]
    assert len(old['captured'])==len(new['captured'])
    for u,v in zip(old['captured'],new['captured']):
        pairs+=1
        assert u['immutable'] and v['immutable'] and u['mode']==v['mode']
        if u['mode']!='comparable':
            assert u==v
            guards+=1
            continue
        x,y=u['x'],copy.deepcopy(v['x'])
        assert x['valid'] and y['valid']
        assert len(y['plan'])==len(set(y['plan']))
        keys=[k for k,z in y['details'].items() if z.get('strideLocalConsolidation')]
        assert keys==[old['k']]
        k=keys[0]
        prev,current=x['details'][k],y['details'][k]
        assert prev['sets']==3 and current['sets']==2
        diff=prev['minutes']-current['minutes']
        assert diff>0 and y['remaining']==x['remaining']+diff
        assert sum(d['minutes'] for d in y['details'].values())<=old['duration']
        assert current['reps']==prev['reps'] and current['rest']==prev['rest']
        y['details'][k]=prev
        y['remaining']=x['remaining']
        assert x==y
        reductions+=1
print(json.dumps({'fixtures':len(a),'prescription_pairs':pairs,'reduced_single_set':reductions,'unchanged_controls':guards}))
