import json,sys
def rows(p):
 out=[]
 for x in open(p):
  if not x.startswith('{'):continue
  row=json.loads(x)
  if 'scenario' in row and 'n' in row:out.append(row)
 assert len(out)==9
 return out
stock,candidate=map(rows,sys.argv[1:3]);s=stock[0]['scenario']
warning="Pas de tirage compatible avec ton inventaire et tes réglages dans ce créneau : pas de travail direct du dos dans cette séance."
for a,b in zip(stock,candidate):
 assert set(a)==set(b)
 for key in a:
  if key not in ('gap','warnings'):assert a[key]==b[key],(s,a['n'],key,a[key],b[key])
 if s=='global-body-short':
  assert not a['gap'] and b['gap']==[warning],(s,a['n'],a['gap'],b['gap'])
  assert b['warnings'].count(warning)==1
 else:assert a['gap']==b['gap']==[] and a['warnings']==b['warnings'],(s,a,b)
print('MATCH',s,'9 parcours; contenu, estimation, nombre de séries, charge, Journal et reprise identiques; avertissement conforme')
