from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
a=" const fits=(row,extra)=>Object.entries(row.credits).every(([m,v])=>v*extra<=cap(m)+1e-8)&&(opts.restManualComplement||cost(row,row.n+extra)-cost(row,row.n)<=budget+1e-8);"
b=""" const fits=(row,extra)=>{
  const byMuscle=Object.entries(row.credits).map(([m,v])=>({m,needed:v*extra,
   count:counts[m]||0,current:alloc[m]||0,available:cap(m),goal:targetFor(m),ceiling:limitFor(m),exposures:exposures[m]||1}));
  const groupOk=byMuscle.every(x=>x.needed<=x.available+1e-8);
  const extraMinutes=cost(row,row.n+extra)-cost(row,row.n),timeOk=opts.restManualComplement||extraMinutes<=budget+1e-8;
  if(window.__qaForceCeiling&&row.forceThreeProven&&row.k==='shoulder'&&extra===3)window.__qaForceCeiling.push(
    {moment:p.completed,phase:cyclePhase(p).phase,groupOk,timeOk,budget,extraMinutes,byMuscle,ordinary:opts.strideOrdinaryVolume===strideQaOrdinaryVolumeToken});
  return groupOk&&timeOk;
 };"""
assert s.count(a)==1
p.write_text(s.replace(a,b,1))
