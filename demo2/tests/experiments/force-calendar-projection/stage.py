"""Stage the prototype only. Never write into a publishable source tree."""
from pathlib import Path
import sys
a,b=map(Path,sys.argv[1:]);s=a.read_text()
begin=s.index('    const baseCounts={...opts.counts},withA={...baseCounts};',s.index('function strideForceLabPick'))
end=s.index('    if(!canRepeat(baseCounts)||!canRepeat(withA))continue;',begin)+len('    if(!canRepeat(baseCounts)||!canRepeat(withA))continue;')
candidate='''    // Evaluate each intervening slot on its projected calendar day. Adding
    // A to today's rolling total double-counts the prior week's A when it
    // will already have aged out before B. Never increase the rolling cap.
    const dated=strideCheckedWeekdays(p.strideWeekdays,p.frequency);
    if(dated.length!==p.frequency||!dated.includes(new Date(now).getDay())){
     // Legacy or off-day workouts retain the conservative original estimate.
    const baseCounts={...opts.counts},withA={...baseCounts};

    for(const prescribed of rows)for(const [m,c] of Object.entries(prescribed.credits))
      if(prescribed.n>0)withA[m]=(withA[m]||0)+c*prescribed.n;
    const canRepeat=counts=>{
      const check={projectedCounts:counts};
      const second=coachPrescription(opts.forceDuration,{...p,completed:next},now,{forceCheck:check,eventNow:opts.eventNow});
      return second.valid&&second.kind==='upperB'&&check.ok&&
       check.rows?.some(x=>x.k===k&&x.n===3&&!x.optional&&x.reps==='6–8'&&
        check.budget>=strideForceLabExtra(x,'technique'));
    };
    if(!canRepeat(baseCounts)||!canRepeat(withA))continue candidate;
    }else{
    const planned=rows.filter(x=>x.n>0).flatMap(x=>
      Object.entries(x.credits).map(([m,c])=>({m,c:c*x.n,at:now})));
    const dates=[];
    for(let i=p.completed+1;i<=next;i++){
     const estimate=strideProjectedSessionDate(p,i,now);
     if(!Number.isFinite(estimate)||estimate<=now)return null;
     const date=new Date(estimate),source=new Date(now);
     date.setHours(source.getHours(),source.getMinutes(),source.getSeconds(),source.getMilliseconds());
     const at=+date;
     if(at<=now||at<=(dates.at(-1)||0))return null;
     dates.push(at);
     const projectedCounts=strideGymTargetWeeklyCounts(p,at);
     for(const z of planned)if(z.at>=at-7*86400000&&z.at<=at)projectedCounts[z.m]=(projectedCounts[z.m]||0)+z.c;
     const check={projectedCounts};
     const future=coachPrescription(opts.forceDuration,{...p,completed:i},at,{forceCheck:check,eventNow:at});
     if(!future.valid||future.supplemental||!check.ok)return null;
     if(i===next){
      if(future.kind!=='upperB'||!check.rows?.some(x=>x.k===k&&x.n===3&&!x.optional&&x.reps==='6–8'&&
        check.budget>=strideForceLabExtra(x,'technique')))continue candidate;
     }else{
      // Simulated volume is used for this decision only. Record nothing.
      for(const row of check.rows||[])for(const [m,c] of Object.entries(muscleCredits(row.k)))
       if(row.n>0)planned.push({m,c:c*row.n,at});
     }
    }
    }'''
assert b.name=='index.html' and b.parent.name=='candidate'
start=s.index(' for(const row of rows.filter(',s.index('function strideForceLabPick'))
b.write_text(s[:start]+' candidate:'+s[start:begin]+candidate+s[end:])

module_source=a.parent/'live'/'stride-coach-force.js'
module_target=b.parent/'stride-coach-force.js'
adapter=(a.parent/'history-adapter.cjs').read_text()
original=module_source.read_text()
before=original.index("function historyEvidence(")
after=original.index("'use strict';", before)
insert=adapter[adapter.index('const roleFor='):adapter.index('module.exports=')]
assert 'function forceRoleAdvice' in original[after:] and 'function decideFromHistory' in insert
if module_target.exists():module_target.unlink() # don't mutate a hardlinked public fixture
module_target.write_text(original[:before]+insert+'\n'+original[after:])
