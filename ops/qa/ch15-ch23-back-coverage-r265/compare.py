import sys,json
def read(arm):return [x for l in open('/tmp/'+arm+'.jsonl') if (x:=json.loads(l)).get('slot')]
a,b=read('stock'),read('candidate');case=sys.argv[1]
assert len(a)==len(b)=={'dos-restored':6,'dos-mixed2':4,'dos-mixed4':12}[case]
fields=('kind','plan','dose','coverage','estimate','guideTitle','equipmentCopy','previewPresumed','rowDefault')
for x,y in zip(a,b):
 if x.get('noJournalEntry') or y.get('noJournalEntry'):
  assert x==y
  continue
 assert all(x[k]==y[k] for k in fields),(x,y)
 print(y['slot'],y['kind'],y['viewBack'],y['previewPresumed'],y['equipmentCopy'],y['material'])
first,second=b[:len(b)//2],b[len(b)//2:]
if case=='dos-restored':
 assert any(x.get('material') for x in first) and not any(x.get('material') for x in second)
 assert any('row' in x.get('viewBack',[]) for x in second)
if case=='dos-mixed2':
 assert not any(x.get('material') for x in b)
 assert any(x.get('previewPresumed',[]) and x.get('equipmentCopy',[]) for x in first)
 assert any('row' in x.get('viewBack',[]) and 'row' not in x.get('previewPresumed',[]) for x in second)
if case=='dos-mixed4':
 first,middle,last=b[:4],b[4:8],b[8:]
 assert any(x.get('viewBack',[]) for x in first) and not any(x.get('material') for x in first)
 assert any(x.get('material') for x in middle) and not any(x.get('viewBack',[]) for x in middle)
 assert not any(x.get('material') for x in last) and any('row' in x.get('viewBack',[]) and float(x['rowDefault'] or 0)==20 for x in last)
