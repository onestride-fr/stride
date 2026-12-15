import collections,json,sys
def read(p):
 with open(p) as f:return json.load(f)
a,b=map(read,sys.argv[1:3])
assert len(a)==len(b)==1080
totals=collections.Counter()
byroute=collections.defaultdict(collections.Counter)
for old,new in zip(a,b):
 keys=('level','frequency','weeks','duration','route','declaration')
 assert all(old[k]==new[k] for k in keys)
 assert len(old['steps'])==len(new['steps'])==old['weeks']*old['frequency']
 totals['cycles']+=1
 totals['slots_per_build']+=len(old['steps'])
 assert new['issues']==old['issues']==[], (old['issues'][:10],new['issues'][:10],*[old[k] for k in keys])
 if old['declaration']!='new':
  assert old==new
  totals['identical_control_cycles']+=1
  continue
 category=byroute[old['route']]
 category['profiles']+=1
 for x,y in zip(old['steps'],new['steps']):
  assert x['i']==y['i'] and x['station']==y['station']
  category['intro_movement_slots']+=len(y['intro'])
  category['transition_movement_slots']+=len(y['handoff'])
  category['station_or_day_changed']+=int(x['kind']!=y['kind'])
  category['different_exercise_sequence']+=int(x['slots']!=y['slots'])
  category['different_set_sequence']+=int(x['sets']!=y['sets'])
  category['validity_diff']+=int(x['valid']!=y['valid'])
  if x['i']==0: assert x['sets']==y['sets']
assert byroute['steady']['transition_movement_slots']>0
print(json.dumps({'counts':dict(totals),'routes':{k:dict(v) for k,v in byroute.items()}},indent=2))
