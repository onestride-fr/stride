from pathlib import Path
w=Path('coach2/force-undulation-prototype')
s=(w/'base-r216/index.html').read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b)
repl('function strideSeriesBudget(p,pool,now,opts={}){',(w/'integration.txt').read_text()+'\nfunction strideSeriesBudget(p,pool,now,opts={}){')
repl("const stage=anchor?strideStrengthPhaseCandidate(p,anchor.k,now,opts):'',selected=stage?anchor.k:null;", """if(opts.forceCheck){
  const check=opts.forceCheck;
  check.ok=opts.factor===1&&!opts.protectRecent&&!opts.chooseTraining;
  check.rows=rows.map(({k,n,optional,reps,rest})=>({k,n,optional,reps,rest}));
  check.budget=budget;
 }
 const stage=anchor?strideStrengthPhaseCandidate(p,anchor.k,now,opts):'',selected=stage?anchor.k:null;
 const choice=strideForceLabPick(p,rows,now,opts,budget);
 // Never displace the existing progression of a different movement.
 const pilot=choice&&(!selected||choice.k===selected)?choice:null;""")
repl("...(x.k===selected?{strengthPhase:stage}:{})}));", "...(x.k===selected&&x.k!==pilot?.k?{strengthPhase:stage}:{}),...(x.k===pilot?.k?{reps:pilot.decision.reps,minutes:cost(x,x.n)+pilot.extra,strideForceRole:pilot.decision.role}:{} )}));")
repl("const intensity=row.strengthPhase?", "const intensity=row.strideForceRole==='technique'?'Consolidation : un peu plus de répétitions, une charge maîtrisée et une marge de 2–3 répétitions.':row.strideForceRole==='force'?'Force : séries courtes, charge maîtrisée et une marge de 2–3 répétitions.':row.strengthPhase?")
repl("if(add(row.k,row.sets,row.rest,row.reps,row.minutes,intensity)&&row.strengthPhase)details[row.k].strengthPhase=row.strengthPhase;", """if(add(row.k,row.sets,row.rest,row.reps,row.minutes,intensity)){
  if(row.strengthPhase)details[row.k].strengthPhase=row.strengthPhase;
  if(row.strideForceRole)details[row.k].strideForceRole=row.strideForceRole;
 }""")
a="strength,chooseTraining,hikingSpecific,budget:remaining-reserve"
repl(a,"strength,chooseTraining,hikingSpecific,futurePreview:!!opts.futurePreview,eventNow:opts.eventNow,forceCheck:opts.forceCheck,forceDuration:mins,budget:remaining-reserve")
repl("function stridePrefillWorkSet(a,k){", '''function stridePrefillWorkSet(a,k){
 const role=a?.prescription?.[k]?.strideForceRole;
 if(role||a?.prescription?.[k]?.strideForceReset){
  const n=Math.max(0,Number(a.s)||0)+1;
  const current=(a.logs||[]).filter(z=>strideIsMemorySet(z,k)&&z.gym===a.gym).at(-1);
  if(current)return current;
  if(!role)return null;
  // Do not carry the previous heavy load into the first technique exposure.
  // Show a blank/default input unless a recent exact-role exposure exists.
  const relevant=d.history.filter(h=>h.programId===a.programId&&h.gym===a.gym&&
    h.originalPrescription?.[k]?.strideForceRole===role).sort((a,b)=>b.end-a.end);
  const h=relevant[0],at=Date.now();
  if(!h||!(h.end<=at&&h.end>=at-14*86400000)||!strideComparableProgramSample(h)||
     h.resumeEvents?.some(z=>z.fromGym!==z.toGym)||h.feedback.fatigue!=='normal'||!['normal','easy'].includes(h.feedback.difficulty))return null;
  const z=(h.logs||[]).find(z=>strideIsMemorySet(z,k)&&z.setNumber===n&&z.gym===a.gym&&
   ['normal','easy'].includes(z.feel)&&Number.isFinite(z.kg)&&z.kg>0);
  return z||null;
 }''')
# Disable cross-role load increases even when the previous rule had accepted
# numbers; role-specific prescription is currently a conservative pilot.
repl("if(hardFatigue(now)||readinessState(now).factor<1)return {state:'recover'};\n // Keep the existing dosage", "if(hardFatigue(now)||readinessState(now).factor<1)return {state:'recover'};\n if(dose?.strideForceRole||dose?.strideForceReset)return {state:'reference',doseChanged:true};\n // Keep the existing dosage")
repl("let protectRecent=event.stage==='post'||ext.hard&&!separate;tired=protectRecent;", "if(opts.forceCheck?.projectedCounts)counts={...opts.forceCheck.projectedCounts};\nlet protectRecent=event.stage==='post'||ext.hard&&!separate;tired=protectRecent;")
# An equivalent exercise is not the measured station. It keeps only the
# remaining series, restores a normal reference range, and gets no role load.
repl("if(['start','continue'].includes(dose.strengthPhase)){",
     "if(['start','continue'].includes(dose.strengthPhase)||dose.strideForceRole){")
repl(" delete copy.strengthPhase;", " delete copy.strengthPhase;\n delete copy.strideForceRole;")
# Keep the original plan for the journal, but recalculate only the remaining
# dose on an explicitly resumed visit at a different venue, even for the same key.
repl("   if(!x.timed)a.pendingSets[key]=x.actual;", '''   if(!x.timed&&dose.strideForceRole&&a.resumeEvents.some(z=>z.fromGym!==z.toGym)){
    const old=a.prescription[key];
    delete old.strideForceRole;
    old.reps='6–8';
    old.minutes=Math.min(Number(old.minutes)||Infinity,strideSeriesMinutes(Math.max(1,x.target-x.actual),old.rest,old.reps));
    old.strideForceReset=true;
    old.intensity='Autre appareil : retrouve tes repères avec une charge maîtrisée. Les séries déjà faites sont conservées.';
   }
   if(!x.timed)a.pendingSets[key]=x.actual;''')
lines=s.splitlines(keepends=True)
prefix='</style><link rel="stylesheet" href="./stride-session-ui.css'
includes=[i for i,line in enumerate(lines) if line.startswith(prefix)]
assert len(includes)==1
lines[includes[0]]=(w/'public-assets-line.txt').read_text()
(w/'integration-live/index.html').write_text(''.join(lines))
