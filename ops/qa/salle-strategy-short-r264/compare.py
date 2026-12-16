import json,sys
case,a,b=sys.argv[1:]
def rows(filename):return [obj for l in open(filename) if l.startswith('{') for obj in [json.loads(l)] if 'coverage' in obj]
x,y=rows(a),rows(b)
def direct(row,gs):return sum(r['sets'] for k,r in row['dose'].items() if row['coverage'].get(k) in gs)
if case in ('glutes-short','chest-short'):
 main={'glutes'} if case=='glutes-short' else {'chest'}
 secondary={'chest'} if case=='glutes-short' else {'quads','hamstrings','glutes','calves'}
 assert len(x)==len(y)==4
 for i in [0,2]:
  assert x[i]['plan']==y[i]['plan'],(i,x[i],y[i])
  assert sum(direct(r,secondary) for r in x[i:i+2])==0
  assert direct(y[i+1],secondary)>=2
  assert direct(y[i+1],main)==direct(x[i+1],main)>0
  assert sum(v['sets'] for v in x[i+1]['dose'].values())>=sum(v['sets'] for v in y[i+1]['dose'].values())
  assert sum(v['minutes'] for v in y[i+1]['dose'].values())<=20
  print(json.dumps({'scenario':case,'week':1+i//2,'mainSets':[direct(x[i+1],main),direct(y[i+1],main)],'opposingSets':[direct(x[i+1],secondary),direct(y[i+1],secondary)],'before':x[i+1]['plan'],'after':y[i+1]['plan']}))
else:
 assert len(x)==len(y)>0
 assert [(r['plan'],r['dose']) for r in x]==[(r['plan'],r['dose']) for r in y],case
 print(json.dumps({'scenario':case,'samePrescriptions':len(x)}))
