from pathlib import Path
import hashlib,re,subprocess,sys
p=Path(sys.argv[1]);b=p.read_bytes()
assert hashlib.sha256(b).hexdigest()=='80daa5757afbf17f65a255322e02e69119cc9010aad68ec170548343ef353fe0'
s=b.decode()
def patch(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
anchor="function strideSeriesBudget(p,pool,now,opts={}){"
patch(anchor,"""// Local tolerance changes the dose only after the stock workout has fit.
function strideR269SupportedDoseEvidence(p,row,now,opts){
 const k=row.k,gym=gymName(),day=86400000,phase=cyclePhase(p).phase;
 if(!['press','row','leg','hip','lat','ham'].includes(k)||row.optional||row.n!==2||
   row.techniqueIntro||row.techniqueGuidance||row.techniqueHandoff||!['8–10','8–12','10–15'].includes(row.reps)||
   !p?.id||p.id!==d.program?.id||p.completed<2||p.completed>=3*p.frequency||p.frequency<2||p.frequency>3||
   !['base','build'].includes(phase)||!['balanced','chest','back','upper','legs','glutes','muscle'].includes(p.focus)||
   p.secondary?.some(x=>['strength','sport','endurance','mobility'].includes(x))||
   p.onceKind||p.closed||p.trial||d.active||!['new','returning'].includes(d.strideResistanceExperience)||
   ['two','three'].includes(d.strideSeriesPreference)||!(strideAge()>=18)||strideJunior()||strideAtHome()||
   d.strideGymConfirmed!==true||!gyms[gym]?.present?.includes(k)||gyms[gym]?.absent?.includes(k)||
   !exercisePresent(k)||!safeAvailable(k)||opts.home||opts.strength||opts.futurePreview||
   opts.restManualComplement||opts.chooseTraining||opts.protectRecent||opts.forceCheck||opts.curlShadow||
   opts.qaColdCeil||((opts.factor??1)!==1)||!coachScreenAllows(d.coachScreen)||
   d.coachRestrictions?.length||d.movementRestrictions?.length||d.painExcluded?.length||
   strideRecentHealthSignal(now)||hardFatigue(now)||readinessState(now).factor!==1||
   eventContext(p,now).stage!=='none'||externalExposure(now).hard)return 0;
 const certainty=strideVolumeEvidence(k,now,gym,false,p);
 if(certainty!==2&&certainty!==3)return 0;
 const [a,b]=strideRecentAttemptDays(k,now);
 if(!a||!b||a.h.end>=b.h.start||now-b.h.end>14*day||b.h.end-a.h.end>14*day)return 0;
 const since=Math.max(Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0);
 return [a,b].every(({h,logs})=>{
  const prev=h.originalPrescription?.[k];
  return h.closureKind==='finished'&&Number.isFinite(h.start)&&h.start>=since&&Number.isFinite(h.end)&&h.end>h.start&&h.end<=now&&
   h.gym===gym&&(!h.originalGym||h.originalGym===gym)&&
   Array.isArray(h.originalPlan)&&h.originalPlan.filter(x=>x===k).length===1&&
   !h.strideBonusOutsideKeys?.includes(k)&&!h.strideRestInserted?.includes(k)&&
   !h.resumeEvents?.some(e=>e.fromGym!==gym||e.toGym!==gym)&&
   !h.isSharedWorkout&&!h.supplemental&&!h.once&&!h.partial&&!h.shortened&&!h.skipEvents?.length&&
   prev?.sets===certainty&&prev.reps===row.reps&&prev.rest===row.rest&&!prev.strideForceRole&&!prev.strengthPhase&&
   ['low',...(certainty===3?['medium','normal']:[])].includes(h.feedback?.fatigue)&&
   logs.every((z,i)=>z.gym===gym&&z.setNumber===i+1&&Number.isFinite(z.date)&&z.date>=h.start&&z.date<=h.end&&
    (!z.loadKind||z.loadKind==='load')&&z.reps>=Number(row.reps.split('–')[0])&&z.reps<=Number(row.reps.split('–')[1]));
 })?certainty:0;
}
"""+anchor)
anchor=" // A short strength range is a progression of one already-tolerated anchor,"
patch(anchor,""" // Never let the REC override of rolling volume fund a new automatic set.
 // Keep every allocated exercise, and preserve an attested three-set dose
 // before trying a third on a movement with only two easy local passages.
 const ordinaryAnchors=main.filter(row=>row.n===2&&fits(row,1)&&Object.entries(row.credits).every(([m,v])=>
  v<=(Math.max(0,goalCap(p,m)-(counts[m]||0)-(alloc[m]||0)))+1e-8));
 const candidates=ordinaryAnchors.map(row=>[row,strideR269SupportedDoseEvidence(p,row,now,opts)]).filter(([,n])=>n);
 const reserve=candidates.find(([,n])=>n===3)||candidates[0];
 if(reserve){assign(reserve[0],1);reserve[0].r269DoseBasis=reserve[1]===3?'preserved':'tolerance';}
"""+anchor)
needle="...(x.techniqueGuidance?{techniqueGuidance:true}:{}),...(x.techniqueIntro?"
patch(needle,"...(x.r269DoseBasis?{r269DoseBasis:x.r269DoseBasis}:{}),"+needle)
needle="  if(strideAutoLyingCurl&&row.k==='lyingham')"
patch(needle,"  if(row.r269DoseBasis)details[row.k].r269DoseBasis=row.r269DoseBasis;\n"+needle)
needle=" const shortSummary=strideProgramShortTrainingLabel(spec,target);"
patch(needle,needle+"""
 const doseChange=spec.plan?.find(k=>spec.details[k]?.r269DoseBasis);
 const doseNote=doseChange?'<p data-stride-supported-dose>'+esc(strideExerciseTitle(doseChange))+' : '+
  (spec.details[doseChange].r269DoseBasis==='preserved'?'je garde tes trois séries déjà bien tolérées.':'tes deux derniers passages ont été bien tolérés : une troisième série tient dans cette séance.')+
  ' La charge et le repos ne sont pas augmentés.</p>':'';
""")
# Keep the existing layout and note pager; add the note through its existing detail collection.
needle=" (optional?'<p>La récupération active est facultative. Tu peux passer au créneau suivant"
patch(needle," doseNote+\n"+needle)
for m in re.finditer(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S):
 code=m.group(1).strip()
 if code and '<script type="application/json"' not in m.group(0)[:50]:subprocess.run(['node','--check','--input-type=commonjs'],input=code,text=True,check=True)
p.write_text(s)
print('r269 candidate source',hashlib.sha256(s.encode()).hexdigest())
