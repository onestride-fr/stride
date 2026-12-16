import json
def read(mode):
 out=[json.loads(line) for line in open(mode+'.log') if line.startswith('{')]
 rows=[x for x in out if 'n' in x]
 assert len(rows)==8 and out[-1]['naturalClosures']==8
 return rows
a,b=read('stock'),read('variant')
affected=[]
for base,test in zip(a,b):
 assert base['n']==test['n'] and base['kind']==test['kind']
 d=(test['phase'] or {}).get('decision')
 if not d:
  assert (base['plan'],base['details'])==(test['plan'],test['details']),(base['n'],test['phase'])
  continue
 x,y=d['from'],d['to']
 assert x=='pec' and y=='cablefly'
 assert [y if k==x else k for k in base['plan']]==test['plan']
 assert {(y if k==x else k):v for k,v in base['details'].items()}==test['details']
 affected.append(test['n'])
c=read('missing')
assert all((x['plan'],x['details'])==(z['plan'],z['details']) for x,z in zip(a,c))
assert affected==[8],(affected,b[7])
assert b[7]['phase'] and b[7]['phase']['week']==3 and b[7]['phase']['kind']=='upperA', b[7]
print(json.dumps({'closures':len(a)+len(b)+len(c),'affected':affected,'week3':b[7]['phase']}))
