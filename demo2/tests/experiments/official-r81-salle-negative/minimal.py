import hashlib,sys,pathlib
a,b=map(pathlib.Path,sys.argv[1:])
assert a.resolve()!=b.resolve()
assert hashlib.sha256(a.read_bytes()).hexdigest()=='458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9'
s=a.read_text()
needle='let pool=resolveGymTemplate(sportTemplate(p,p.completed,sessionTemplate(p,p.completed))),strength='
assert s.count(needle)==1
# Experiment only: explicit resistance experience not present in the stock profile UI.
helper=r"""
function strideR81RehearsalFoundation(p,now,mins,opts){
 const ref=d.program;
 if(!p?.id||ref?.id!==p.id||ref.completed!==0||ref.closed||ref.trial||ref.onceKind||
    ref.sessions?.length||ref.partialSessions?.length||d.active||d.pendingGoalReview||
    p.strideWeekStrategy||p.stridePendingLayout||p.strideLayout||
    !Number.isInteger(p.completed)||p.completed<0||p.completed>=p.frequency||
    ![2,3].includes(p.frequency)||!['balanced','muscle'].includes(p.focus)||
    !(p.secondary||[]).every(k=>['balanced','muscle','maintenance'].includes(k))||
    d.level!=='regular'||d.strideResistanceExperience!=='beginner'||strideAge()<18||
    strideAtHome()||d.strideGymConfirmed!==true||gyms[gymName()]?.archived||
    p.gym!==gymName()||!String(p.sports||'').trim()||![1,2].includes(Number(p.sportFrequency))||
    p.eventName||p.eventDate||d.eventName||d.eventDate||
    [p.sportPriority,d.sportPriority].some(v=>v&&v!=='auto')||
    mins<45||mins>65||opts.chooseTraining||!coachScreenAllows(d.coachScreen)||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
    readinessState(now).factor!==1||hardFatigue(now)||externalExposure(now).muscles.size||
    (d.history||[]).some(h=>h?.programId===p.id&&!h.once&&!h.supplemental&&!h.isSharedWorkout))
    return null;
 const template=sessionKind(p,p.completed)==='fullB'
   ?['lat','press','hip','leg','tri','pal']:['press','row','leg','ham','curl','pal'];
 if(!template.slice(0,4).every(k=>exercisePresent(k)&&safeAvailable(k)))return null;
 return template.filter(k=>exercisePresent(k)&&safeAvailable(k));
}
"""
s=s.replace('function coachPrescription(mins,p,now=Date.now(),opts={}){',helper+'\nfunction coachPrescription(mins,p,now=Date.now(),opts={}){',1)
s=s.replace(needle,'const paired=strideR81RehearsalFoundation(p,now,mins,opts);\nlet pool=resolveGymTemplate(paired||sportTemplate(p,p.completed,sessionTemplate(p,p.completed))),strength=',1)
b.write_text(s)
