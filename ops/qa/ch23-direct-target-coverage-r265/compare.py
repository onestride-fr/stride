import json,sys
def load(n):return [json.loads(l) for l in open('/tmp/coverage-'+n+'.jsonl')]
a,b=map(load,['before','after'])
def plans(seq):return [x for x in seq if x.get('plan') and x.get('dose')]
def marks(seq):return {x['slot']:x for x in seq if 'equipment' in x}
assert plans(a)==plans(b)
assert [x for x in a if 'workStation' in x]==[x for x in b if 'workStation' in x]
assert len(plans(b))==a[-1]['naturalClosures']==b[-1]['naturalClosures']==12
x,y=map(marks,(a,b)); case=sys.argv[1]
assert all(not r['targetNotice'] for r in x.values())
assert all(not r['targetNotice'] for r in y.values() if r['venue']!='Salle provisoire')
if case=='push-venue-empty':
 assert y[4]['targetNotice'][0][0]=='covered' and 'Pec Deck' in y[4]['targetNotice'][0][1],y[4]
 assert y[6]['targetNotice'][0][0]=='not-covered' and 'ne travaille pas directement' in y[6]['targetNotice'][0][1],y[6]
elif case=='push-venue-empty-short':
 assert any(y[n]['targetNotice'] and y[n]['targetNotice'][0][0]=='not-covered' for n in (4,6)),y
elif case=='push-venue-presumed-alt':
 assert y[6]['targetNotice'][0][0]=='presumed',y[6]
 assert ('presumed','dbpress') in set((t,k) for t,k,_ in y[6]['rows'])
 assert not any(r[0]=='confirmed' and r[1]=='dbpress' for r in y[6]['rows'])
else:
 assert all(not r['targetNotice'] for r in y.values()),(case,y)
 if case in ('push-venue-db','push-venue-short'):
  for n in (4,6):assert any(t=='absent' and k=='press' and 'Dans cet aperçu : Développé haltères' in v for t,k,v in y[n]['rows'])
 if case in ('push-venue-presumed-post','push-occupied'):
  assert all(not any(t=='absent' and k=='press' for t,k,_ in r['rows']) for r in y.values())
print('DIRECT COVERAGE',case,len(plans(b)),[(i,r['targetNotice']) for i,r in y.items() if r['targetNotice']])
