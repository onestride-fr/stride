import json,sys
def read(path):
 x=next(x for x in open(path) if x.startswith('EVIDENCE '))
 r=json.loads(x[len('EVIDENCE '):]); del r['variant'];return r
a,b=map(read,sys.argv[1:3]);assert a==b,(a,b); print('MATCH '+a['orientation']+' : mêmes lignes aperçu, plan, prescription complète et séries du Journal')
