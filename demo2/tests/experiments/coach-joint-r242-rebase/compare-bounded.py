import json,sys,hashlib
a,b=(json.load(open(f)) for f in sys.argv[1:3])
limit=int(sys.argv[3]); assert len(a)==len(b)
same=cuts=priorWins=keptWins=lostWins=0
examined=pruned=peak=0; by={}
for left,right in zip(a,b):
 assert all(left[x]==right[x] for x in left if x!='scenarios')
 assert len(left['scenarios'])==len(right['scenarios'])
 for x,y in zip(left['scenarios'],right['scenarios']):
  assert x['slots']==y['slots'] and x['w']==y['w']
  base,proposed=x['plan'],y['plan']; meta=y['work']
  assert meta['forecasts']<=limit
  peak=max(peak,meta['forecasts']);examined+=meta['forecasts'];pruned+=meta['zeroScoreLeaves']
  priorWins+=bool(base.get('win'))
  if meta['cut']:
   assert proposed=={'reason':'work_limit'}
   cuts+=1;lostWins+=bool(base.get('win'))
   by.setdefault(left['focus'],[0,0]);by[left['focus']][0]+=1;by[left['focus']][1]+=bool(base.get('win'))
  else:
   # examined counts only completed candidate paths, no early cutoff or accepted-plan difference.
   assert base==proposed,(left['focus'],x['w'],base.get('win'),proposed.get('win'))
   same+=1;keptWins+=bool(proposed.get('win'))
print(json.dumps({'limit':limit,'profiles':len(a),'windows':cuts+same,'equalNonCut':same,'failedClosed':cuts,'priorWins':priorWins,'keptWins':keptWins,'lostWins':lostWins,'forecastPeak':peak,'forecasts':examined,'prunedZeroScoreLeaves':pruned,'cutByFocusWithLostWins':by}))
