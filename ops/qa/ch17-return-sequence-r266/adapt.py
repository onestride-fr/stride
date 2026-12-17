from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def one(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
one("date_offset=0","date_offset=0\nmarks=[]\nrelease=[]\ngap_start=0")
one("  gap_slot=weeks*3-2","  gap_slot=9")
one("+(18 if pos>=gap_slot else 0)","+(18 if cycle_no==2 and pos>=gap_slot else 0)")
one("  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')","""  if cycle_no==2 and pos==gap_slot:gap_start=page.evaluate('Date.now()')
  before=page.evaluate('JSON.stringify([d.program,d.history,d.active])')""")
one("\n  dlg.evaluate('(x)=>x.close()')","""
  gap_proof=page.evaluate('''({k, gap})=>d.history.filter(h=>h.programId===d.program.id&&h.start>=gap&&h.closureKind==='finished'&&h.logs.some(z=>z.k===k&&z.status==='complete')).length''',{'k':key,'gap':gap_start}) if gap_start else 0
  actual_note=dlg.locator('[data-stride-cycle-return]').evaluate_all("(els)=>els.map(e=>[e.dataset.strideCycleReturn,e.dataset.strideCycleReturnKey,e.textContent])")
  direct=page.evaluate('''k=>{const p=d.program,n=strideRouteTarget(),s=strideRouteProgramAt(p,p.completed,n);
   return typeof strideCycleReturnWitness==='function'?strideCycleReturnWitness(p,k,s.details[k]):''}''',key)
  if actual_note:
   assert candidate and cycle_no==2 and gap_start and actual_note[0][0] in ('first','second')
   if actual_note[0][1]==key:
    state=actual_note[0][0]
    assert gap_proof==(0 if state=='first' else 1),(gap_proof,actual_note)
    marks.append(state)
    print(json.dumps({'return_note':actual_note[0],'session':i+1,'evidence_after_gap':gap_proof,'direct':direct}),flush=True)
    if state=='first':
     guards=page.evaluate('''k=>{
      const p=d.program,n=strideRouteTarget(),s=strideRouteProgramAt(p,p.completed,n),now=Date.now(),dose=s.details[k];
      const ref=strideRecentAttemptDays(k,now,2,{windowDays:56}).at(-1)?.h;
      const original=d.history;
      const change=(mutate,draft=dose,key=k)=>{d.history=structuredClone(original);const x=d.history.find(x=>x.start===ref.start);mutate(x);
        try{return strideCycleReturnWitness(p,key,draft,now)}finally{d.history=original}};
      return [change(x=>x.gym='Autre appareil'),change(()=>0,{...dose,rest:dose.rest+30}),
        change(x=>x.strideRestInserted=[k]),change(x=>x.partial=true),change(()=>0,dose,'dead')];
     }''',key)
     assert guards==['','','','',''],guards
  if gap_start and key in desired['plan'] and gap_proof>=2 and cycle_no==2:
   assert not direct and all(t[1]!=key for t in actual_note)
   release.append([i+1,desired['details'][key].get('cycleTarget'),desired['details'][key]['reps']])
  if not candidate:assert not actual_note
  dlg.evaluate('(x)=>x.close()')""")
a=s.index("  if positive and fatigue_at is None")
b=s.index("  complete()",a)
s=s[:a]+s[b:]
one(" if expect_advice: assert any(counts) and negatives_done and fatigue_at is not None,('no native gain',key,counts,trajectory)","")
one(" if candidate:assert native_rebound,('missing true rebound after two post-fatigue workouts',key,counts,trajectory)",""" print(json.dumps({'return_summary':marks,'released':release,'key':key}),flush=True)
 if candidate:assert 'first' in marks and 'second' in marks and release,(key,marks,release)
 else:assert not marks""")
p.write_text(s)
