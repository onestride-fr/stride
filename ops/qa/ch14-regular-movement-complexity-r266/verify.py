import sys,json
def out(f):return [json.loads(s) for s in open(f) if s.startswith('{')][-1]
a,b=map(out,sys.argv[2:]);case=sys.argv[1]; x,y=a['native'],b['native'];assert len(x)==len(y)
for i,(u,v) in enumerate(zip(x,y)):
 assert u['kind']==v['kind'] and u['budget']==v['budget']
 if case=='new-bench' and i%3==0:
  assert 'kbdead' in [d[0] for d in u['dose']] and 'backext' in [d[0] for d in v['dose']],(case,i,u,v)
  assert [d for d in u['dose'] if d[0]!='kbdead']==[d for d in v['dose'] if d[0]!='backext'],(case,i,u,v)
  assert next(d[1:] for d in u['dose'] if d[0]=='kbdead')==next(d[1:] for d in v['dose'] if d[0]=='backext'),(case,i,u,v)
  assert u['dose'][1][0]==v['dose'][1][0]=='hip'
 else:assert u==v,(case,i,u,v)
print(case,len(x),len(y),'repères, nombre de séries, plage, récupération et durée comparés')
