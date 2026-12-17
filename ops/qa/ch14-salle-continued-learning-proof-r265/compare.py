from pathlib import Path
import json,sys
def parse(f):return [json.loads(x) for x in Path(f).read_text().splitlines() if x.startswith('{')][-1]
a,b=map(parse,sys.argv[1:])
episode=b['episode']; assert episode==a['episode']
x,y=a['native'],b['native']; assert len(x)==len(y)>=16
assert x[:8]==y[:8],episode
dose=lambda rows,i,k:next((d for d in rows[i]['dose'] if d[0]==k),None)
for i,(aa,bb) in enumerate(zip(x,y)):
 assert aa['kind']==bb['kind'] and aa['budget']==bb['budget'] and aa['gym']==bb['gym'] and aa['preference']==bb['preference'],(episode,i,aa,bb)
 if episode=='familiar':assert aa==bb,(episode,i,aa,bb)
 if i==9 and episode not in ('standard','familiar'):
  po,pn=dose(x,i,'press'),dose(y,i,'press')
  assert po and pn and po[2]=='8–12' and pn[2]=='8–10',(episode,po,pn)
  assert po[1]==pn[1] and po[3]==pn[3] and 'press' in aa['technique'] and 'press' in bb['technique']
  assert [v[0] for v in aa['dose']]==[v[0] for v in bb['dose']]
 if episode=='standard' and i==9:
  assert dose(x,i,'press')==dose(y,i,'press') and 'press' not in bb['technique'],(aa,bb)
if episode=='late':
 assert not any(d[0]=='press' for r in y[:8] for d in r['dose'])
 assert dose(y,13,'press')[2]=='8–10'
if episode=='venue':
 assert y[9]['gym']=='Salle fictive B' and y[13]['gym']=='Salle fictive' and 'press' not in y[13]['technique']
if episode in ('difficulty','pause','bonus','partial','late'):
 assert len(y)>17 and dose(y,17,'press') and dose(y,17,'press')[2]=='8–12' and 'press' not in y[17]['technique'],(episode,y[17:] if len(y)>17 else len(y))
print(episode,'native trajectories',len(x),len(y),'prescription landmarks',[(j,dose(x,j,'press'),dose(y,j,'press')) for j in (5,9,13,17) if j<len(y)])
