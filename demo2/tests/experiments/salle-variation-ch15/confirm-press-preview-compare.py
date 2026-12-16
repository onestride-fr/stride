from pathlib import Path
import json,sys
def read(p):
 rows=[json.loads(l) for l in Path(p).read_text().splitlines() if l.startswith('{"')]
 return ([r for r in rows if 'session' in r],[r for r in rows if 'milestone' in r])
(a,pa),(b,pb)=map(read,sys.argv[1:3])
assert len(a)==len(b)==6 and a==b
mode=sys.argv[3]
if mode=='confirmed':
 assert [r['milestone'] for r in pa]==[r['milestone'] for r in pb]==['initial','after-reference','new-venue','venue-launch']
 assert [j['session'] for j in b if 'dbpress' in j['plan']]==[1,3,4,6]
 for name in ['initial','after-reference']:
  before=next(r for r in pa if r['milestone']==name)
  after=next(r for r in pb if r['milestone']==name)
  assert before['weeks'][-1][-1]==0 and all(r[-1]>0 for r in after['weeks'])
 assert pa[-2:]==pb[-2:]
 assert pb[-1]['load'] not in ('9','9.0','20','20.0') and pb[-1]['venue']=='Salle neuve'
else:
 assert len(pa)==len(pb)==(4 if mode=='legacy-anchor' else 2) and pa==pb
 if mode=='legacy-anchor': assert pb[-1]['load'] not in ('20','20.0') and pb[-1]['venue']=='Salle neuve'
print(json.dumps({'mode':mode,'nativeClosures':12,'previewReads':sum(len(r.get('weeks',[])) for r in pa+pb),
 'unchangedLaunchedPrescriptions':True,'newVenueFirstSetUnwritten':mode in ('confirmed','legacy-anchor')}))
