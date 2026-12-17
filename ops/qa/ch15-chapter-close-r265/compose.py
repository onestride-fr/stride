import sys
from pathlib import Path
base, lower, rank, trunk=map(lambda p:Path(p).read_text(),sys.argv[1:5])
result=lower
def before(origin,start,end): 
 assert origin.count(start)==1 and origin.count(end)==1,(start,end)
 return origin.split(start,1)[1].split(end,1)[0]
def replace_once(s,old,new):
 assert s.count(old)==1,(s.count(old),old)
 return s.replace(old,new,1)
b=base.index("const strideConfirmedStationChoices")
h=rank.index("// A confirmed accessory may establish")
i=rank.index("const strideConfirmedStationChoices")
assert rank[h-(100):h]==base[b-(100):b]
s=" .sort((a,b)=>Number(exercisePresent(b))-Number(exercisePresent(a)));\n}\n"
result=replace_once(result,s,s+rank[h:i])
rank_old="  if(rankedAccessory)warnings.push((E[rankedAccessory.key][0]||'Cet exercice')+"
new=before(rank,"health:strideHistoryHealthSignal});\n  if(!rankedAccessory)rankedAccessory=strideRankVerifiedAccessory", "  else if(rankedAccessory)warnings.push((E[rankedAccessory.key][0]||'Cet exercice')+")
result=replace_once(result,rank_old,"  if(!rankedAccessory)rankedAccessory=strideRankVerifiedAccessory"+new+rank_old.replace("  if","  else if",1))
for start,end in [
 ("// A new trunk role is supplemental", "function strideSportCoreSlot"),
 ("remaining+=strideGymCoreFamily(", "strideApplyCycleStrategy(plan,details,p,phase.phase,now);"),
 (" // Tapis seul : un repère ventral mesurable", " homeStrengthLimited=!!eligibleAnchor")
]:
 block=before(trunk,start,end)
 result=replace_once(result,end,start+block+end)
assert result.count("strideBackShoulderExtension({")==2
assert result.count("function strideGymCoreFamily(")==1
Path(sys.argv[2]).write_text(result)
