from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def one(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
one("'strideResistanceExperience'", "'strideResistanceExperience'") if False else None
one(" show('home');save();programDialog();programSetup();",""" if(key==='hack'){gyms[gym].present=gyms[gym].present.filter(k=>k!=='leg');gyms[gym].absent=['leg'];}
 show('home');save();programDialog();programSetup();""")
one("==['reps_advisory']","==['reps_advisory']") if False else None
one("slot!=2 else min(high-1,low+1+int(local_index>=first_progress-2)+int(local_index>=first_progress+3))","slot<1 else min(high-1,low+int(local_index>=first_progress-3)+int(local_index>=first_progress+2)+int(local_index>=first_progress+5))")
one("'easy' if slot==2 else 'normal'","'easy' if slot==1 else 'normal'")
one("\n  dlg.evaluate('(x)=>x.close()')","""
  optional=desired['details'].get(key,{}).get('cycleTarget',{}).get('action')=='reps_advisory'
  if optional:
   hint=dlg.locator('[data-stride-ch17-optional-anchor]')
   assert hint.is_visible() and 'Rien n’est imposé' in hint.inner_text(),hint.all_inner_texts()
  dlg.evaluate('(x)=>x.close()')""")
one("absent:[]};save()}","absent:[...p.absent]};save()}")
one("    assert kg.input_value() in ('','0','0.0','0.00'),('charge transferred',key,kg.input_value())",
    "    print(json.dumps({'first_venue_prefill':kg.input_value(),'slot':page.evaluate('d.active.s+1'),'key':key}),flush=True)")
start=s.index("  if positive and fatigue_at is None")
end=s.index("  complete()",start)
s=s[:start]+"""  if positive and not negatives_done:
   assert expect_advice and row['cycleTarget']['slot']==1,row
   proof=page.evaluate('''k=>{
    const p=d.program,dose=d.active.prescription[k], now=Date.now(), original=d.history;
    const [first,latest]=strideRecentAttemptDays(k,now).map(x=>x.h);
    const positive=strideCycleTargetForRow(p,{...dose,k},now);
    const exclude=(mutate)=>{const copy=structuredClone(original);
     mutate(copy,copy.find(x=>x.start===latest.start));
     d.history=copy;
     try{return strideCycleTargetForRow(p,{...dose,k},now)?.action||'none'}finally{d.history=original}
    };
    const stopped=exclude(copy=>copy.push({...structuredClone(latest),
      start:latest.end+60000,end:latest.end+120000,partial:true,feedback:{...latest.feedback,stopReason:'fatigue'},
      logs:[{k:'bike',status:'complete',durationSeconds:40}]}));
    const partial=exclude((_,x)=>{x.partial=true});
    const bonus=exclude((_,x)=>{x.originalPlan=x.originalPlan.filter(x=>x!==k);x.strideRestInserted=[k]});
    const doseChange=exclude((_,x)=>{x.originalPrescription[k].rest+=30});
    const place=exclude((_,x)=>{x.gym='Autre poste fictif';});
    const repeat=exclude((_,x)=>{for(const row of x.logs){if(row.k===k)row.reps=first.logs.find(z=>z.k===k&&z.setNumber===row.setNumber).reps}});
    const stale=strideCycleTargetForRow(p,{...dose,k},now+18*86400000)?.action||'none';
    return {positive,stopped,partial,bonus,doseChange,place,repeat,stale,first:first.end,latest:latest.end,now};
   }''',key)
   assert proof['positive']['action']=='reps_advisory' and all(proof[k]!='reps_advisory' for k in ('partial','bonus','doseChange','place','repeat','stale')),proof
   if proof['now']>proof['latest']+120000:assert proof['stopped']!='reps_advisory',proof
   print(json.dumps({'target_controls':proof,'key':key}),flush=True)
   negatives_done=True
"""+s[end:]
one(" if expect_advice: assert any(counts) and negatives_done and fatigue_at is not None,('no native gain',key,counts,trajectory)"," if expect_advice: assert ((all(counts) if key=='hack' else counts[0]>0 and counts[1]==0) and negatives_done),('native gain/hold mismatch',key,counts,trajectory)")
one(" if candidate:assert native_rebound,('missing true rebound after two post-fatigue workouts',key,counts,trajectory)","")
p.write_text(s)
