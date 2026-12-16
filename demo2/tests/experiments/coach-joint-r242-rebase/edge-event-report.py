import sys,json
for f in sys.argv[1:]:
 events=[];summary=[]
 for l in open(f):
  if not l.startswith('{"events"'):continue
  x=json.loads(l);facts=x['events'];events+=facts['sites']; n=x['n']
  if n%3!=2:continue
  over={}
  for m,limit in facts['caps'].items():
   sums=[sum(p['credits'].get(m,0) for p in events if z['at']-7*86400000<=p['at']<=z['at']) for z in facts['sites']]
   peak=max(sums,default=0)
   if peak>limit:over[m]=[peak,limit]
  summary.append(dict(session=n,peakAboveStock=over))
 print(json.dumps(dict(mode=f,upperSessions=summary,events=len(events))))
