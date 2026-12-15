import sys,json,collections
xs=json.load(open(sys.argv[1])); why=collections.Counter(); metric=collections.Counter(); examples=[]
for p in xs:
 for i,w in enumerate(p['windows']):
  why[w['why']]+=1; metric.update({k:v for k,v in w['metrics'].items() if isinstance(v,int)}); metric.update({'engineReason:'+k:v for k,v in w['metrics'].get('packetReasons',{}).items()})
  if w.get('result') and len(examples)<3:
   examples.append({'fixture':{k:v for k,v in p.items() if k!='windows'},'week':i,'exchange':w['result']['exchange'],'stock':[s['plan'] for s in w['plans'][:3]],'paired':[s['plan'] for s in w['result']['seq']]})
print(json.dumps({'profiles':len(xs),'windows':sum(why.values()),'why':why,'counts':metric,'examples':examples}))
