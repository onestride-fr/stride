import json,sys
def read(file):return [r for l in open(file) if (r:=json.loads(l)).get('session')]
a,b=map(read,sys.argv[1:])
assert len(a)==len(b)==16
for left,right in zip(a,b):
 assert all(left[x]==right[x] for x in ('session','kind','plan','dose','sets')),(left,right)
print('16 matched native closures: identical plans, doses and series count')
