"""Experimental ordinary-sport eligibility. Separate candidate, never mutate an existing HTML."""
from pathlib import Path
import sys
a,b=map(Path,sys.argv[1:]);s=a.read_text()
assert b.parent.name=='candidate' and a.resolve()!=b.resolve()
def once(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
once('function strideFullPairedContext(p){',"""function strideFoundationSportContext(p){
 const declared=String(p.sports||'').trim();
 const f=Number(p.sportFrequency??0), live=Number(d.sportFrequency??0);
 return Boolean(declared)&&[1,2].includes(f)&&[0,1,2].includes(live)&&
  !p.eventName&&!p.eventDate&&!d.eventName&&!d.eventDate&&
  (!p.sportPriority||p.sportPriority==='auto')&&(!d.sportPriority||d.sportPriority==='auto');
}
function strideFoundationSportReady(p,now=Date.now()){
 return strideFoundationSportContext(p)&&readinessState(now).factor===1&&!hardFatigue(now)&&!externalExposure(now).muscles.size&&
  !((d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length)&&coachScreenAllows(d.coachScreen)&&
  d.strideGymConfirmed===true&&!gyms[gymName()]?.archived&&(!p.gym||p.gym===gymName());
}
function strideFullPairedContext(p){""")
once("stridePairedFoundationLevel()?key==='full-paired-foundation':key==='full-paired'","stridePairedFoundationLevel()?key==='full-paired-foundation'||key==='full-paired-foundation-outside'&&strideFoundationSportReady(p):key==='full-paired'")
i=s.index('function strideFullPairedContext(p){');j=s.index('function stridePairedKneeFirst(',i);q=s[i:j]
old="  !String(p.sports||'').trim()&&!(p.sportFrequency>0)&&!p.eventName&&!p.eventDate&&(!p.sportPriority||p.sportPriority==='auto')&&"
assert q.count(old)==1
q=q.replace(old,"  ((!String(p.sports||'').trim()&&!(p.sportFrequency>0)&&!p.eventName&&!p.eventDate&&(!p.sportPriority||p.sportPriority==='auto'))||\n   (stridePairedFoundationLevel()&&(!p.strideWeekStrategy||p.strideWeekStrategy==='full-paired-foundation-outside')&&strideFoundationSportContext(p)))&&",1)
s=s[:i]+q+s[j:]
once("return strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?(stridePairedFoundationLevel()?'full-paired-foundation':'full-paired'):'';",
 """if(strideRecommendBalancedFive(p))return 'balanced-five';
 if(!strideRecommendFullPaired(p))return '';
 if(!stridePairedFoundationLevel())return 'full-paired';
 const declared=String(p.sports||'').trim()||p.sportFrequency>0;
 if(!declared)return 'full-paired-foundation';
 return strideFoundationSportReady(p)?'full-paired-foundation-outside':'';""")
once("['balanced-five','full-paired','full-paired-foundation'].includes(strategyAtLaunch)","['balanced-five','full-paired','full-paired-foundation','full-paired-foundation-outside'].includes(strategyAtLaunch)")
once("const compatiblePaired=!tired&&ready.factor===1&&mins<=65?","const compatiblePaired=!tired&&ready.factor===1&&mins<=65&&!(p.strideWeekStrategy==='full-paired-foundation-outside'&&!strideFoundationSportReady(p,now))?")
b.write_text(s)
