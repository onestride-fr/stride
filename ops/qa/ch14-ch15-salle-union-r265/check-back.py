import sys,json
case=sys.argv[1]
def data(path):
 return [json.loads(l) for l in open(path) if l.startswith('{') and '"previewPlan":' in l]
a,b=map(data,sys.argv[2:])
assert len(a)==len(b)==(15 if case=='back3' else 3)
if case!='back3':
 assert a==b and all('pullover' not in x['plan'] for x in b)
else:
 ua=lambda v:[x for x in v if x['kind']=='upperB']
 before,after=map(ua,(a,b))
 assert len(before)==len(after)==5 and all('pullover' not in x['plan'] for x in before)
 assert all('pullover' in x['plan'] and 'lat' in x['plan'] and 'row' not in x['plan'] for x in after),[(x['slot'],x['plan']) for x in after]
 assert all('row' in x['plan'] for x in b if x['kind']=='upperA')
 print('5/5 DOS: haut A conserve rowing, haut B garde Lat Pulldown et Pullover, semaine 5 comprise')
