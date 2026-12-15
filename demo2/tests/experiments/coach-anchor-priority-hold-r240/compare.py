import json
from collections import Counter
import sys
a=json.load(open(sys.argv[1]));b=json.load(open(sys.argv[2]))
assert a['trajectories']==b['trajectories'] and a['positions']==b['positions']
target={'chest':{'chest'},'back':{'back'},'glutes':{'glutes'},'upper':{'chest','back','shoulders','biceps','triceps'},'legs':{'glutes','quads','hamstrings','calves'}}
loss=Counter();gain=Counter();changed=Counter();anchors=Counter();newPriorCases=[];weeklyRegionLoss=0;singleRegionLoss=0;durationOvershoot=0;invalid=0;witness=None
for x,y in zip(a['out'],b['out']):
 labels={k:v for k,v in x.items() if k!='slots'}
 assert labels=={k:v for k,v in y.items() if k!='slots'}
 k=' / '.join((x['focus'],x['gear']))
 ma=target.get(x['focus'],{'quads','glutes','hamstrings','chest','back','shoulders'})
 for l,r in zip(x['slots'],y['slots']):
  if l['valid']!=r['valid']:invalid+=1
  if r['duration']>x['mins']:durationOvershoot+=1
  if r['anchor']:anchors[k]+=1
  if (l['plan'],l['sets'],l['duration'])==(r['plan'],r['sets'],r['duration']):continue
  changed[k]+=1
  if set(s[2] for s in l['sets'])-set(s[2] for s in r['sets']):singleRegionLoss+=1
 for w in range(x['weeks']):
  def c(z):
   counter=Counter()
   for s in z['slots'][w*x['freq']:(w+1)*x['freq']]:
    for k,n,m,*_ in s['sets']:counter[m]+=n
   return counter
  l,r=c(x),c(y)
  ll,rr=sum(l[m] for m in ma),sum(r[m] for m in ma)
  if rr>ll:gain[k]+=1
  if rr<ll:loss[k]+=1
  if any(k not in r for k in l):weeklyRegionLoss+=1
  if (x['level'],x['focus'],x['gear'],x['experience'],x['freq'],x['mins'],w)==('regular','glutes','sparse','returning',3,30,0):
   witness={'labels':labels,'directGlutes':[ll,rr],'stock':x['slots'][:3],'candidate':y['slots'][:3]}
assert witness and witness['directGlutes']==[12,9]
print(json.dumps({'trajectoriesPerBuild':a['trajectories'],'positionsPerBuild':a['positions'],'changed':changed,'anchorAcceptances':anchors,'singleRegionLossPositions':singleRegionLoss,'weeklyRegionLossCount':weeklyRegionLoss,'priorityDirectWeeksUp':gain,'priorityDirectWeeksDown':loss,'durationOvershoot':durationOvershoot,'validityDifferences':invalid,'witness':witness},ensure_ascii=False,indent=2))
