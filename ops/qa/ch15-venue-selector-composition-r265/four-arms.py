import json,sys
case=sys.argv[1]
def m(p):
 return [x for l in open('/tmp/'+p+'.jsonl') if (x:=json.loads(l)).get('plan')]
local,final=m('isolated'),m('after')
assert len(local)==len(final)>0
for l,f in zip(local,final):
 assert [l[k] for k in ('slot','venue','kind')]==[f[k] for k in ('slot','venue','kind')]
 # The independent selector may legitimately affect upper accessories;
 # the place-dependent lower station must be the same in both arms.
 if l['kind'] in ('lowerA','lowerB'):
  keys=['leg','hack','belt','stepup']
  actual=lambda x:[(k,x['dose'][k]['sets'],x['dose'][k]['reps'],x['dose'][k]['rest']) for k in x['plan'] if k in keys]
  assert actual(l)==actual(f),(case,l['slot'],actual(l),actual(f))
print('CH15 FOUR ARMS',case,len(local))
