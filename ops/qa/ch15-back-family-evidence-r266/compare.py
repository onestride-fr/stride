import sys,json
case=sys.argv[1]
def read(arm):
 items=[x for l in open('/tmp/'+arm+'.jsonl') if (x:=json.loads(l)).get('slot')]
 return items
a,b=read('stock'),read('candidate')
assert len(a)==len(b)=={'evidence-2-presumed':4,'evidence-2-tight':2,'evidence-3-vertical':6,'evidence-3-restricted':3,'evidence-4-vested':12}[case]
fields=('kind','plan','dose','coverage','estimate','guideTitle','equipmentCopy','previewPresumed','rowDefault','surface','warnings')
for x,y in zip(a,b):
 if x.get('noJournalEntry') or y.get('noJournalEntry'):
  assert x==y; continue
 assert not x['evidence'] and all(x[k]==y[k] for k in fields),(x,y)
 if y['evidence']=='presumed':
  assert y['previewPresumed'] and all(k in y['plan'] for k in y['previewPresumed']),y
 if y['evidence'] in ('absent','not-confirmed','not-planned'):
  assert not y['viewBack'] and 'Les exercices proposés restent accessibles.' in y['evidenceCopy'],y
 print(json.dumps({k:y[k] for k in ('slot','kind','viewBack','previewPresumed','evidence','evidenceCopy','estimate','surface','rowDefault')},ensure_ascii=False),flush=True)
if case=='evidence-2-presumed':
 assert any(x.get('evidence')=='presumed' and x['previewPresumed']==['row'] for x in b[:2])
 assert any('row' in x.get('viewBack',[]) for x in b[2:]) and not any(x.get('evidence')=='presumed' for x in b[2:])
 assert any(x.get('evidence')=='not-planned' and not x.get('viewBack') for x in b[2:])
if case=='evidence-2-tight':
 assert all(x.get('estimate',{}).get('planned',0)<=25 for x in b)
if case=='evidence-3-vertical':
 assert any(x.get('evidence')=='absent' for x in b[:3])
 assert any('cablelatbar' in x.get('viewBack',[]) for x in b[3:]) and not any(x.get('evidence') for x in b[3:])
if case=='evidence-3-restricted':
 assert not any(x.get('viewBack') for x in b)
 assert not any(x.get('evidence') in ('absent','presumed') for x in b)
if case=='evidence-4-vested':
 assert any('row' in x.get('viewBack',[]) for x in b[:4])
 assert any('highrow' in x.get('viewBack',[]) for x in b[4:8]) and not any('row' in x.get('viewBack',[]) for x in b[4:8])
 assert any('row' in x.get('viewBack',[]) and float(x['rowDefault'] or 0)==20 for x in b[8:])
