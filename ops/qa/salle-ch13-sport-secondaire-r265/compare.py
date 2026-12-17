import json,sys
def load(path):
 rows=[]
 for line in open(path):
  if not line.startswith('{'):continue
  rows.append(json.loads(line))
 return rows
before,after=map(load,sys.argv[1:3])
name=sys.argv[3]
active={'hike4':'stepup','hike5-legs':'stepup','racket3':'pal','racket4':'pal','racket5':'pal'}
desired=active.get(name) if not name.endswith('-transition') else None
if name.endswith('-transition'):assert any(r.get('previousVersionKept') for r in after)
matrix=[]
def pick(rows,pred):return [r for r in rows if pred(r)]
start=pick(before,lambda r:'draft' in r)
end=pick(after,lambda r:'draft' in r)
assert start==end,(name,start,end)
summaries=[pick(rows,lambda r:'naturalClosures'in r)[0] for rows in [before,after]]
for k in ('naturalClosures','optionalSkipped','reloadedActive'):
 assert summaries[0][k]==summaries[1][k],(name,k,summaries)
assert summaries[0]['naturalClosures']>0
bs=pick(before,lambda r:'plan' in r or r.get('noJournalEntry'))
cs=pick(after,lambda r:'plan' in r or r.get('noJournalEntry'))
assert len(bs)==len(cs)
weeks=set()
for a,b in zip(bs,cs):
 assert (a['slot'],a['kind'])==(b['slot'],b['kind'])
 if 'plan' not in a:
  assert b.get('noJournalEntry')==True
  continue
 assert b['estimate']<=b['minuteBudget']
 removed=set(a['plan'])-set(b['plan'])
 added=set(b['plan'])-set(a['plan'])
 diffs={k:[a['dose'][k],b['dose'][k]] for k in set(a['plan'])&set(b['plan']) if a['dose'][k]!=b['dose'][k]}
 if removed or added or diffs:
  matrix.append(dict(slot=a['slot'],week=a['week'],kind=a['kind'],removed=sorted(removed),added=sorted(added),unchanged=set(diffs)==set(),oldTime=a['estimate'],newTime=b['estimate']))
  if desired in added and a['kind']=='lowerB':weeks.add(a['week'])
  if desired=='stepup':
   assert added=={'stepup'} and removed=={'legext'} and not diffs,(name,matrix[-1],diffs)
   assert a['dose']['legext']['sets']==b['dose']['stepup']['sets'] and b['dose']['stepup']['reps'].endswith('par côté'),(name,matrix[-1],b['dose']['stepup'])
  elif desired=='pal':
   assert added=={'pal'} and not removed and not diffs,(name,matrix[-1],diffs)
   assert b['dose']['pal']['sets']==2,(name,matrix[-1],b['dose']['pal'])
  else:
   raise AssertionError((name,matrix[-1],diffs))
 if desired and a['kind']=='lowerB':
  assert desired in b['plan'] and desired not in a['plan'],(name,b)
 if a['kind']!='lowerB':assert a['plan']==b['plan'] and not diffs,(name,a,b)
 if desired=='stepup':
  assert b['dose'].get('leg')==a['dose'].get('leg') and b['dose'].get('hip')==a['dose'].get('hip'),(a,b)
 if desired=='pal':
  assert b['dose'].get('hip')==a['dose'].get('hip'),(a,b)
 assert a['plan'][0]==b['plan'][0]
print(json.dumps(dict(profile=name,changed=matrix,weeklySportSlots=len(weeks),summaries=summaries)),flush=True)
if desired:assert len(weeks)==int(sys.argv[4]),(name,weeks,matrix)
