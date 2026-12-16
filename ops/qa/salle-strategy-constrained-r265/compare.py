import json,sys
from pathlib import Path
cases=sys.argv[1:]
for case in cases:
 def read(v):
  rows=[json.loads(s) for s in Path('/tmp/'+case+'-'+v+'.jsonl').read_text().splitlines()]
  return rows[0], [x for x in rows if x.get('slot')], rows[-1]
 ma,a,sa=read('stock')
 mb,b,sb=read('candidate')
 assert ma==mb,(case,ma,mb)
 assert sa['programWeeks']==sb['programWeeks'] and len(a)==len(b)>0
 freq=len(ma['draft']['roles'])
 opt=0;changed=[]
 def direct(row,*zones):
  return sum(row['dose'][k]['sets'] for k,m in row.get('coverage',{}).items() if m in zones)
 def week(rows):
  return [[sum(direct(r,'chest') for r in rows[i:i+freq]),sum(direct(r,'glutes','quads','hamstrings','calves') for r in rows[i:i+freq])] for i in range(0,len(rows),freq)]
 for x,y in zip(a,b):
  assert x['slot']==y['slot'] and x['kind']==y['kind']
  assert x.get('noJournalEntry')==y.get('noJournalEntry')
  if x.get('noJournalEntry'): opt+=1;continue
  assert y['estimate']['planned']<=y['minuteBudget']
  if x['plan']!=y['plan']:
   changed.append((y['slot'],x['plan'],y['plan']))
   if 'Une place est réservée à' in y['notice']:assert y['kind']=='fullB',(case,y['slot'])
 if case in ('dual3','dual5','dual2-balanced'):
  assert sa['wholeCycle'] and sb['wholeCycle']
  assert changed and week(a)[0][1]==0 and week(b)[0][1]>=2,(case,week(a),week(b))
  assert all(upper>=2 and lower>=2 for upper,lower in week(b)),(case,week(b))
  assert [x[0] for x in week(a)]==[x[0] for x in week(b)],(case,week(a),week(b))
  assert any('Une place est réservée à' in y.get('notice','') for y in b),case
 else:
  assert not changed and all(x.get('dose')==y.get('dose') for x,y in zip(a,b)),(case,changed)
  if case=='dual3-no-leg':assert any('Aucun poste confirmé' in y.get('notice','') for y in b),case
 print(json.dumps({'case':case,'weeks':sb['programWeeks'],'wholeCycle':sb['wholeCycle'],'closedPerArm':sb['naturalClosures'],'optionalPerArm':opt,'stockWeekCoverage':week(a),'candidateWeekCoverage':week(b),'changes':changed},ensure_ascii=False))
