from collections import Counter
import json,sys
case=sys.argv[1]
def rows(key):
 return [x for line in open('/tmp/'+key+'.jsonl') if 'slot' in (x:=json.loads(line))]
ss,cc=rows('before'),rows('after')
assert len(ss)==len(cc)
adds=notes=0
for a,b in zip(ss,cc):
 assert a['slot']==b['slot'] and a['kind']==b['kind']
 if 'plan' not in a:
  assert a==b
  continue
 before,after=a['plan'],b['plan']
 extra=set(after)-set(before)
 assert before==[k for k in after if k not in extra],(a,b)
 assert all(a['dose'][k]==b['dose'][k] for k in before),(a['slot'],a['dose'],b['dose'])
 if extra:
  assert extra=={'kbdead'} and case in {'gap-known2','gap-known3','gap-known4','gap-restore'},(case,extra)
  assert b['dose']['kbdead']['sets']==2
  assert b['estimate']['planned']<=b['estimate']['target']
  assert b['hamNote'] and 'pas flexion du genou' in b['hamNote'][0]
 adds+=bool(extra)
 notes+=len(b['hamNote'])
 assert not a['hamNote']
 if case=='gap-presumed':
  assert not b['hamNote'] or 'n’est confirmé' in b['hamNote'][0]
 if case=='gap-restore' and b['slot']>3:
  assert not extra and not b['hamNote']
 print(b['slot'],b['kind'],a['estimate']['planned'],b['estimate']['planned'],sorted(extra),b['hamNote'])
expect={'gap-known2':1,'gap-known3':1,'gap-known4':1,'gap-restore':1}.get(case,0)
assert adds>=expect,(case,adds)
if not expect: assert adds==0
if case!='gap-restricted':assert notes>0,(case,notes)
else:assert notes==0,notes
print('case',case,'closures',sum('plan' in x for x in cc),'hinges',adds,'notes',notes)
