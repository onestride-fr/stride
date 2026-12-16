import json,sys
limit=int(sys.argv[1])
weeks=int(sys.argv[2])
def read(mode):
 out=[json.loads(line) for line in open(mode+'.log') if line.startswith('{')]
 rows=[x for x in out if 'n' in x]
 assert len(rows)==limit and out[-1]['naturalClosures']==limit and out[-1]['weeks']==weeks
 assert all(r['journal']=={'sessionNumber':r['n'],'sessionKind':r['kind'],'closureKind':'finished'} for r in rows)
 return rows
a,b,c,d=[read(x) for x in ('stock','variant','stock-missing','missing')]
changes=[]; effects=[]
for base,test in zip(a,b):
 assert base['n']==test['n'] and base['kind']==test['kind']
 p=test['phase'] or {}
 change=p.get('decision')
 if not change:
  if (base['plan'],base['details'])!=(test['plan'],test['details']):effects.append(test['n'])
  continue
 x,y=change['from'],change['to']
 assert x=='pec' and y=='cablefly' and test['kind']=='upperA' and p['week']>=3
 # Phase action was computed against that same trajectory's native allocation,
 # not historical stock. Check the real active prescription against that allocation.
 prior=p['old']; actual=test['details']
 assert y in actual and x not in actual
 for row in prior:
  k=y if row['k']==x else row['k']
  r=actual[k]
  assert (r['sets'],r['reps'],r['rest'])==(row['sets'],row['reps'],row['rest']),(test['n'],row,r)
 changes.append({'session':test['n'],'week':p['week'],'block':change['block'],'from':x,'to':y})
assert (a[7]['plan'],a[7]['details'])!=(b[7]['plan'],b[7]['details']) and any(x['session']==8 for x in changes),b[7]
assert all((x['plan'],x['details'])==(z['plan'],z['details']) for x,z in zip(c,d)),[(x['n'],x['plan'],z['plan']) for x,z in zip(c,d) if x['plan']!=z['plan']]
print(json.dumps({'configuredWeeks':weeks,'completedWeeks':limit/3,'closures':4*limit,'decisions':changes,'nonDecisionDivergenceSessions':effects},ensure_ascii=False))
