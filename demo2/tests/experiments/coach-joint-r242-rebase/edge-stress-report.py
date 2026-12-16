import sys, json, collections
for f in sys.argv[1:]:
 rows={};e={}
 for l in open(f):
  if not l.startswith("{"):continue
  x=json.loads(l)
  if 'n' in x:rows[x['n']]=x
  if 'edgeCase' in x:e[x['session']]=x['countEvidence']
 def direct(row):
  k=collections.Counter()
  for id,(sets,_,_) in row['setRepsRest'].items():
   m=row['muscles'].get(id)
   if m:k[m]+=sets
  return k
 trends=[]
 for n,v in sorted(e.items()):
  q=rows[n];new=direct(q);raw=(v or {}).get('raw') or {}; cap=(v or {}).get('cap') or {}
  exceed={m:raw.get(m,0)+new.get(m,0)-limit for m,limit in cap.items() if new.get(m,0)>0 and raw.get(m,0)+new.get(m,0)>limit}
  trends.append(dict(session=n,edge=(v or {}).get('candidate'),raw={m:raw.get(m,0) for m in ('chest','back')},current={m:new.get(m,0) for m in ('chest','back')},overRawCap=exceed,minutes=q['minutes'],plan=q['plan']))
 print(json.dumps(dict(case=f,closed=len(rows),allActualSameProfilePrescription=all(x['samePrescription'] for x in rows.values()),trends=trends)))
