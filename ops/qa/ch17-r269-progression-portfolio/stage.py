from pathlib import Path
import hashlib,subprocess,sys,re
f=Path(sys.argv[1]); b=f.read_bytes()
assert hashlib.sha256(b).hexdigest()=='80daa5757afbf17f65a255322e02e69119cc9010aad68ec170548343ef353fe0'
s=b.decode()
def r(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
old="const strideCycleAdditionalFixedStations=new Set(['incline','highrow','lowrow','pec','legext','lyingham','seatedcalf','abduct']);"
r(old,old+"""
// Limited to existing catalogue stations with venue-confirmed resistance.
const strideCycleR269Stations=new Set(['rear','calf','adduct']);
const strideCycleR269Goals=p=>p?.focus==='balanced'||p?.focus==='fat'&&
 Array.isArray(p.secondary)&&p.secondary.some(x=>['muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(x))&&
 !p.secondary.includes('strength');
const strideCycleR269Scope=(p,k)=>strideCycleR269Goals(p)||strideCycleR269Stations.has(k);
""")
r("expanded=strideCycleAdditionalFixedStations.has(k);","expanded=strideCycleAdditionalFixedStations.has(k)||strideCycleR269Stations.has(k),strict=strideCycleR269Scope(p,k);")
r("if(!p.id||p.onceKind||p.trial||!['strength','muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(p.focus)||",
  "if(!p.id||p.onceKind||p.trial||!strideCycleR269Goals(p)&&!['strength','muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(p.focus)||")
r(" if(expanded&&(!gyms[gym]?.present?.includes(k)", " if((expanded||strict)&&(!gyms[gym]?.present?.includes(k)")
r(" if(expanded&&(attempts.length!==2||attempts.some(({h})=>\n   h.programId!==p.id||!Array.isArray(h.originalPlan)||!h.originalPlan.includes(k))))return null;",
""" if((expanded||strict)&&(attempts.length!==2||attempts.some(({h,logs})=>
   h.programId!==p.id||!Array.isArray(h.originalPlan)||!h.originalPlan.includes(k)||
   strict&&logs.some(x=>x.loadKind!=null&&x.loadKind!=='load'))))return null;""")
r(" const gym=gymName(), order=strideCycleOfferOrder(anchors,k=>strideCycleRepeatedTargetUnmet(k,details[k],p,now,gym));",
""" const gym=gymName(), paused=new Set();
 for(const {k,action} of anchors){
  if(action==='reps'&&strideCycleR269Scope(p,k)&&strideCycleRepeatedTargetUnmet(k,details[k],p,now,gym)){
   paused.add(k);details[k].cycleTarget={action:'hold',reason:'cycle_repeated_unmet'};
  }
 }
 const order=strideCycleOfferOrder(anchors.filter(x=>!paused.has(x.k)),k=>strideCycleRepeatedTargetUnmet(k,details[k],p,now,gym));""")
r("  if(['load','reps'].includes(action)&&!strategy.selected.has(k))","  if(!paused.has(k)&&['load','reps'].includes(action)&&!strategy.selected.has(k))")
r(" if(step.reason==='cycle_recovery')return", " if(step.reason==='cycle_repeated_unmet')return 'Deux passages sans atteindre la cible proposée. Consolide tes répétitions et ta charge aujourd’hui, sans forcer une hausse.';\n if(step.reason==='cycle_recovery')return")
old="""   ['muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(program.focus)&&
   !program.secondary?.includes('strength')&&!strideAtHome()&&!strideJunior();"""
r(old,"""   (strideCycleR269Goals(program)||['muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(program.focus))&&
   !program.secondary?.includes('strength')&&!strideAtHome()&&!strideJunior();""")
# Existing CH17 forecast remains unchanged, except where a newly admitted
# station actually has a safe, modest and selected proposal on this session.
old=" const cue=lead&&strideProgressionCue(p,lead,spec.details[lead]);\n if(lead&&spec.details[lead]?.homeStrengthAnchor)"
r(old,""" const optional=spec.plan.find(k=>k!==lead&&strideCycleR269Scope(p,k)&&
  (['reps','load'].includes(spec.details[k]?.cycleTarget?.action)||spec.details[k]?.cycleTarget?.reason==='cycle_repeated_unmet'));
 const add=optional?'<aside><small>'+esc(strideExerciseTitle(optional))+'</small><p>'+esc(strideCycleTargetText(spec.details[optional].cycleTarget))+'</p></aside>':'';
 const cue=lead&&strideProgressionCue(p,lead,spec.details[lead]);
 if(lead&&spec.details[lead]?.homeStrengthAnchor)""")
old=""" return cue||extra?'<section data-stride-progression><small>TON REPÈRE · '+esc(strideExerciseTitle(lead))+'</small>'+(extra?'<p>'+esc(extra)+'</p>':'')+(cue?'<p>'+esc(cue)+'</p>':'')+'</section>':'';"""
r(old,old.replace("cue||extra?","cue||extra||add?").replace("+'</section>'","+add+'</section>'"))
for m in re.finditer(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S):
 code=m.group(1).strip()
 if code and '<script type="application/json"' not in m.group(0)[:50]:subprocess.run(['node','--check','--input-type=commonjs'],input=code,text=True,check=True)
f.write_text(s)
print('r269 candidate source',hashlib.sha256(s.encode()).hexdigest())
