from pathlib import Path
import sys,re,subprocess
from collections import Counter
a,o,b,out=map(Path,sys.argv[1:])
p=subprocess.run(['git','merge-file','--diff3','-L','CH14-15','-L','r265','-L','CH17','-p',str(a),str(o),str(b)],capture_output=True)
assert p.returncode==3,p.stderr
pat=r'(?ms)^<<<<<<< CH14-15\n(.*?)^\|\|\|\|\|\|\| r265\n(.*?)^=======\n(.*?)^>>>>>>> CH17\n'
regions=re.findall(pat,p.stdout.decode())
assert len(regions)==3
l,base,r=regions[0]
assert "let rankedAccessory=null;" in base and l.replace('rankedAccessory=null,shoulderExtension=null','rankedAccessory=null')==r
l,base,r=regions[1]
candidate=(
 "  // A new press repère already has a longitudinal A/B agreement. A\n"
 "  // confirmed-fly fallback in A could erase the actual work B needs.\n"
 "  if(!referenceForecast&&!referenceChoice&&!rankedAccessory)rankedAccessory=strideRankVerifiedAccessory({\n"
 "   p,rows:afterReference,pool:workoutPool,allocate:varyAccessory,info:station,now\n"
 "  });\n"
)
note=("  else if(rankedAccessory?.confirmedInventory)warnings.push(strideExerciseTitle(rankedAccessory.key)+\n"
 "   ' est confirmé dans cette salle. Le Coach garde la même dose sans reprendre la charge d’un autre poste.');\n")
assert l.count(candidate)==l.count(note)==1 and l.replace(candidate,'').replace(note,'')==r
l,base,r=regions[2]
assert not base and r=="  rankedAccessory=rankedAccessory||referenceChoice;\n" and l.endswith(r)
assert l.count("strideBackShoulderExtension({rows:currentRows")==1 and 'strideCh15LocalVariantCeil:ceilings' in l
assert "if(!referenceForecast&&kind==='upperB')" in l
s=re.sub(pat,lambda m:m[1],p.stdout.decode())
assert s.count('function strideDosePlannedEvidence(')==1
stock=Counter(re.findall(r'(?m)^function (\w+)\(',o.read_text())); after=Counter(re.findall(r'(?m)^function (\w+)\(',s))
unexpected={k:n for k,n in after.items() if n>max(1,stock[k])}
assert not unexpected,unexpected
assert '...pathway,forceCheck:check' in s
assert "choice.decision.role==='technique'" in s
assert "strideExperienceReviewPreview(p,spec,future)" in s and 'strideCh15LocalVariantCeil:limits' in s
out.write_text(s)
print('THREE SELECTOR CONFLICTS resolve: exact CH17 statements shared; CH14/15 fallback, compatible cap and live complement retained')
