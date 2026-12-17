import json,sys,collections
for path in sys.argv[1:]:
 arms=json.load(open(path));assert len(arms)==32
 print(path)
 for a in arms:
  assert len(a['plans'])==24
  p=[x for x in a['plans'] if x['valid']]
  rows=[r for x in p for r in x['rows']]
  if not p:continue
  counts=collections.Counter((sum(not r['timed'] for r in x['rows']),sum(r['timed'] for r in x['rows'])) for x in p)
  heat=collections.Counter(x['rows'][0]['k'] for x in p if x['rows'] and x['rows'][0]['timed'])
  families=collections.Counter(r['family'] for r in rows if not r['timed'])
  print(a['focus'],('mixed' if a['mixed'] else 'machines'),a['sets'],a['restricted'],a['recent'],'force/cardio',dict(counts),'échauffements',dict(heat),'familles',dict(families),'min',min(x['estimate']['planned'] for x in p),max(x['estimate']['planned'] for x in p))
  if a['mixed'] and not a['restricted'] and not a['recent']:
   print(' S1',[(x['kind'],[(r['k'],r['plannedMinutes']) for r in x['rows']]) for x in p[:3]])
