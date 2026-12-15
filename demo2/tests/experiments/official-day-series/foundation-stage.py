"""Experimental, not a release. Apply only to an isolated copy of the exact r76 source."""
from pathlib import Path
import sys
a,b=map(Path,sys.argv[1:]);s=a.read_text()
assert b.parent.name=='candidate' and a.resolve()!=b.resolve()
def once(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
once('function strideFullPairedContext(p){',"""function stridePairedFoundationLevel(){return d.level==='beginner'||d.level==='regular'}
function strideHasPairedStrategy(p){
 const key=strideRuntimeGymStrategy(p);return stridePairedFoundationLevel()?key==='full-paired-foundation':key==='full-paired';
}
function strideFullPairedContext(p){""")
i=s.index('function strideFullPairedContext(p){');j=s.index('function stridePairedKneeFirst(',i);q=s[i:j]
old="&&d.level==='advanced'&&p.focus==='muscle'"
new="&&(d.level==='advanced'&&p.focus==='muscle'||stridePairedFoundationLevel()&&d.strideGymConfirmed===true&&!gyms[gymName()]?.archived&&(!p.gym||p.gym===gymName())&&['balanced','muscle'].includes(p.focus))"
assert q.count(old)==1;q=q.replace(old,new,1)
old="  ['regular','advanced'].includes(d.level)&&['balanced','muscle'].includes(p.focus)&&\n"
assert q.count(old)==1;q=q.replace(old,'',1);s=s[:i]+q+s[j:]
once("if(['balanced-five','full-paired'].includes(strategyAtLaunch))","if(['balanced-five','full-paired','full-paired-foundation'].includes(strategyAtLaunch))")
once("strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?'full-paired':''","strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?(stridePairedFoundationLevel()?'full-paired-foundation':'full-paired'):''")
once("strideRuntimeGymStrategy(p)!=='full-paired'||opts.futurePreview","!strideHasPairedStrategy(p)||opts.futurePreview")
once("strideRuntimeGymStrategy(p)!=='full-paired'||!strideFullPairedContext(p)","!strideHasPairedStrategy(p)||!strideFullPairedContext(p)")
once("if(strideRuntimeGymStrategy(p)==='full-paired'&&strideFullPairedContext(p))","if(strideHasPairedStrategy(p)&&strideFullPairedContext(p))")
once("const pairedTemplate=sportTemplate(p,p.completed,compatiblePaired||sessionTemplate(p,p.completed));","const pairedTemplate=sportTemplate(p,p.completed,compatiblePaired||sessionTemplate(p,p.completed,stridePairedFoundationLevel()));")
b.write_text(s)
