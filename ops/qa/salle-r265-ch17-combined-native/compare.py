import json,sys
kind,key,expected,variant,left,right=sys.argv[1:]
expected=bool(int(expected))
def read(path):
 return [json.loads(x) for x in open(path) if x.startswith('{')]
a,b=map(read,(left,right))
s,t=([r for r in z if r.get('session')] for z in (a,b))
count=24 if kind=='accessory' else 16
assert len(s)==len(t)==count,(len(s),len(t),count)
delta={}
for old,new in zip(s,t):
 props=('session','kind','plan','dose','sets')+(('ledger',) if kind=='accessory' else ())
 for prop in props:
  assert old[prop]==new[prop],(key,old['session'],prop,old[prop],new[prop])
 for k in set(old['targets'])|set(new['targets']):
  if old['targets'].get(k)==new['targets'].get(k):continue
  delta[k]=delta.get(k,0)+1
act=lambda row,k:row.get('targets',{}).get(k,{}).get('action')
for k in set().union(*(set(r['targets']) for r in s+t)):
 # Adding a new legitimate cue may change which movement consumes the existing
 # prompt budget. Prove no new independent positive action on other movements.
 if k==key:continue
 for old,new in zip(s,t):
  if act(new,k) in ('load','reps') and act(old,k) not in ('load','reps'):
   raise AssertionError(('unexpected positive step',new['session'],k,act(old,k),act(new,k)))
counts=lambda rows:[sum(act(r,key)=='reps' for r in rows[j*count//2:(j+1)*count//2]) for j in range(2)]
assert counts(s)==[0,0],(key,counts(s))
assert all(counts(t)) if expected else counts(t)==[0,0],(key,counts(t))
assert not any(act(r,key)=='load' for r in t) if kind=='kb' else True
if not expected:assert s==t,(key,delta)
if kind=='kb' and variant=='venue':
 assert {x.get('nativeIneligible') for x in b if 'nativeIneligible' in x}=={'exact-variant-only','another-room','same-day-conflict','missing-gear'}
print(json.dumps({'key':key,'closures_per_arm':count,'matched_plan_dose_count':count,'target_reps_control':counts(s),'target_reps_combo':counts(t),'changed_cues_by_key':delta},ensure_ascii=False))
