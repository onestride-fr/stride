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
  assert (s['slot'],s['kind'],s['estimate'])==(c['slot'],c['kind'],c['estimate'])
  assert 'press' in s['plan'] and c['plan']==['trxpress' if k=='press' else k for k in s['plan']],(s,c)
  assert s['dose']['press']['sets']==c['dose']['trxpress']['sets']
  for k in s['plan']:
   if k=='press':continue
   kept+=1
   assert s['dose'][k]==c['dose'][k],(s,c,k)
 print(f'{case}: 16 confirmed TRX substitutions, {kept} unchanged retained prescriptions')
