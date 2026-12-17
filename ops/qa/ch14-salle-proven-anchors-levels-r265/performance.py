import sys,json
from pathlib import Path
a,b=(json.loads(Path(f).read_text().splitlines()[-1]) for f in sys.argv[1:])
assert a['focus']==b['focus']=='glutes'
press=lambda x,i:next(d for d in x['native'][i]['dose'] if d[0]=='press')
assert press(a,5)==press(b,5)==['press',2,'8–10',90]
assert press(a,9)==['press',3,'8–12',90] and press(b,9)==['press',2,'8–12',90]
assert 'press' not in a['native'][9]['technique'] and 'press' in b['native'][9]['technique']
assert all([u for u in x['dose'] if u[0]!='press']==[v for v in y['dose'] if v[0]!='press'] for x,y in zip(a['native'],b['native']))
print('Progression ciblée après deux preuves, refus après six répétitions et aucun effet voisin')
