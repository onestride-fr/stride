import json,sys
for case in sys.argv[1:]:
 def read(arm): return [r for line in open('/tmp/'+case+'-'+arm+'.jsonl') if (r:=json.loads(line)).get('slot')]
 a,b=read('before'),read('after')
 assert len(a)==len(b) and len(a)>1
 if case!='gym-press-presumed':
  assert a==b,case
  continue
 assert len(a)==16
 kept=0
 for s,c in zip(a,b):
  assert (s['slot'],s['kind'])==(c['slot'],c['kind']) and c['estimate']['planned']<=c['estimate']['target']
  assert 'press' in s['plan'] and c['plan']==['trxpress' if k=='press' else k for k in s['plan']],(s,c)
  assert c['dose']['trxpress']['sets']>=2
  for k in s['plan']:
   if k=='press':continue
   kept+=1
   for f in ('reps','rest'):assert s['dose'][k][f]==c['dose'][k][f],(s,c,k,f)
 print(f'{case}: 16 confirmed TRX substitutions, {kept} retained exercise slots with identical repetitions/rest')
