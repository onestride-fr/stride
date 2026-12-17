import sys,json
def get(path):return [json.loads(l) for l in open(path)]
def plans(x):return [{k:y[k] for k in ('kind','slot','plan','dose','coverage','estimate','previewPlan','venue')} for y in x if y.get('plan') and y.get('dose')]
if len(sys.argv)>1:
 a,b=[get('/tmp/coverage-'+name+'.jsonl') for name in ('before','after')]
 def notes(x):return [(y['slot'],y.get('targetNotice'),y['rows']) for y in x if 'equipment' in y]
 assert len(plans(a))==len(plans(b))==12 and plans(a)==plans(b)
 assert notes(a)==notes(b)
 print('CH23 notices, slots and doses strictly equal',flush=True)
else:
 a,b=[get('/tmp/joint-'+name) for name in ('before','after')]
 assert plans(a)==plans(b) and len(plans(a))==a[-1]['naturalClosures']==b[-1]['naturalClosures']==9
 ja,jb=[[y for y in z if 'JOINT_PREVIEW' in y] for z in (a,b)]
 assert len(ja)==len(jb)==2
 assert [j['now']['materials'] for j in ja]==[j['now']['materials'] for j in jb]
 for x in (a,b):assert [y['JOINT_MAINTAIN'] for y in x if y.get('rendered')]==[4,6]
 print('JOINT two previews and two Maintain flows; doses, nine closures, external and inventory contexts reconstructed',flush=True)
