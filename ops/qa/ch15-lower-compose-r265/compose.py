import re,sys
from pathlib import Path
path,source=map(Path,sys.argv[1:])
html=path.read_text()
donor=source.read_text()
def replace_one(before,after):
 global html
 assert html.count(before)==1,before
 html=html.replace(before,after)
def extract(a,b):
 assert donor.count(a)==donor.count(b)==1,(a,b)
 return a+donor.split(a,1)[1].split(b,1)[0]
def before(seam,block):
 assert block.strip() not in html
 replace_one(seam,block+seam)
before("function strideDurationComplements(kind){",extract("// One stable press reference plus one different confirmed bilateral squat station.","function strideDurationComplements(kind){"))
# Preserve the existing box/hinge calculations. Transfer this exact product block after them.
before("strideApplyCycleStrategy(plan,details,p,phase.phase,now);",extract("const secondSquat=strideConfirmedSecondLowerSquat","strideApplyCycleStrategy(plan,details,p,phase.phase,now);"))
old="w.startsWith('La presse horizontale est déclarée absente ici.')).map"
new="w.startsWith('La presse horizontale est déclarée absente ici.')||w.startsWith('La presse reste ton repère sur la première séance jambes.')).map"
assert donor.count(new)==1
replace_one(old,new)
assert all(k in html for k in ['strideSalleHingeComplement','strideStepUpForPresumedLeg','strideConfirmedTrxChestFallback','strideBackShoulderExtension','strideHomeKeepWallPush','strideConfirmedHighRowAlternative'])
path.write_text(html)
