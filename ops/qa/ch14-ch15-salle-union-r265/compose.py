from pathlib import Path
from collections import Counter
import sys,subprocess,re
a,o,b=map(Path,sys.argv[1:4])
merged=subprocess.run(['git','merge-file','--diff3','-L','CH15','-L','r265','-L','CH14','-p',str(a),str(o),str(b)],capture_output=True)
assert merged.returncode==1,merged.stderr
s=merged.stdout.decode('utf-8')
pattern=r'(?m)^<<<<<<< CH15\n(.*?)^\|\|\|\|\|\|\| r265\n(.*?)^=======\n(.*?)^>>>>>>> CH14\n'
region=re.findall(pattern,s,re.S|re.M)
assert len(region)==1
left,old,right=region[0]
anchor='+strideEquipmentPreviewNote(spec)+'
new=anchor+'strideUnilateralEntryPreview(spec,future)+strideExperienceReviewPreview(p,spec,future)+'
assert old.count(anchor)==1 and old.replace(anchor,new)==right
assert left.count(anchor)==1 and 'strideUnilateralEntryPreview' not in left and 'strideExperienceReviewPreview' not in left
assert 'data-stride-external-region' in left and 'data-stride-home-role-gap' in left
fixed=re.sub(pattern,lambda _: left.replace(anchor,new),s,count=1,flags=re.S|re.M)
assert '<<<<<<< CH15' not in fixed and '>>>>>>> CH14' not in fixed
duplicate=re.findall(r'(?ms)^function strideDosePlannedEvidence\(.*?^\}\n',fixed)
if len(duplicate)==2:
 assert duplicate[0]==duplicate[1],('non-identical dose helper',duplicate)
 first=fixed.index(duplicate[0]); second=fixed.index(duplicate[1],first+len(duplicate[0]))
 fixed=fixed[:second]+fixed[second+len(duplicate[1]):]
 print('DEDUPLICATED exact strideDosePlannedEvidence',flush=True)
before=Counter(re.findall(r'(?m)^function (\w+)\(',o.read_text()))
after=Counter(re.findall(r'(?m)^function (\w+)\(',fixed))
unexpected={k:n for k,n in after.items() if n>max(1,before[k])}
assert not unexpected,unexpected
assert after['strideDosePlannedEvidence']==1
Path(sys.argv[4]).write_text(fixed)
print('SINGLE_CONFLICT_RESOLVED',"preserving CH15 warning filters and exact CH14 view calls",flush=True)
