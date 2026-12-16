import sys,json
def read(p):
 a=json.loads(next(l[14:] for l in open(p) if l.startswith('CH14_GUIDANCE ')))
 return [(r.pop('guided'),r) for r in a]
a,b=map(read,sys.argv[1:3])
for (x,j),(y,k) in zip(a,b):
 assert j==k,(j,k)
 assert not x and y==(j['story']=='new')
print('No change to plan, series, repetitions, rest or duration in five native matched scenarios')
