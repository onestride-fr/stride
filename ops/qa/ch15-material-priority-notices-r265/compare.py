import json,sys
case=sys.argv[1]
def read(arm):
 return [x for l in open('/tmp/m-'+arm+'.jsonl') if (x:=json.loads(l)).get('slot')]
s,c=read('stock'),read('cand')
assert s and len(s)==len(c)
messages=[]
for a,b in zip(s,c):
 assert (a['slot'],a['kind'])==(b['slot'],b['kind'])
 assert a.get('plan')==b.get('plan') and a.get('dose')==b.get('dose') and a.get('estimate')==b.get('estimate'),(a,b)
 if a.get('guideTitle') or b.get('guideTitle'):assert a.get('guideTitle')==b.get('guideTitle')
 assert not a.get('material')
 m=b.get('material',[])
 assert len(m)<=1
 if m:
  assert b.get('material')==b.get('activeMaterial')
  if 'le dos' in m[0]:assert not 'back' in b['coverage'].values()
  if 'les pectoraux' in m[0]:assert not 'chest' in b['coverage'].values()
  messages.append([b['slot'],*m])
if case in ('dos-unknown','dos-restricted','home-unset'):
 assert not messages,messages
else:
 assert messages,(case,c)
 if case.endswith('restored'):
  assert all(i<4 for i,*_ in messages),messages
  assert any('back' in x.get('coverage',{}).values() for x in c if x['slot']>=4),c
 if case=='dual-none':
  assert any('le dos' in m and 'les pectoraux' in m for _,m in messages),messages
print(json.dumps({'case':case,'closurePairs':len(c),'messages':messages,'dosesAndCalendarExact':True},ensure_ascii=False))
