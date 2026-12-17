import sys,json
def trace(arm):
 return [x for line in open('/tmp/'+arm+'.log') if 'cue' in (x:=json.loads(line))]
a,b=trace('stock'),trace('candidate')
assert len(a)==len(b)==(5 if sys.argv[1]=='knee-change' else 9)
changed=[]
for x,y in zip(a,b):
 assert {k:v for k,v in x.items() if k!='cue'}=={k:v for k,v in y.items() if k!='cue'},(x,y)
 if x['cue']!=y['cue']: changed.append((y['slot'],x['cue'],y['cue']))
if sys.argv[1]=='upgrade': 
 assert len(changed)==1 and changed[0][0]==5 and 'deux derniers squats' in changed[0][2],changed
else: assert not changed,changed
print('Slot and exact progression card comparison:',changed)
