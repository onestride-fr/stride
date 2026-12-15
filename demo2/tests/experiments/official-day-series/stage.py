"""Stage independently copyable series preference code; never write to r76."""
import sys
from pathlib import Path
src,dst=map(Path,sys.argv[1:]);s=src.read_text()
assert src.resolve()!=dst.resolve() and dst.parent.name=='candidate'
def once(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
code=r"""
const strideOfficialSeriesModes=Object.freeze({two:'Privilégier deux séries',three:'Essayer une troisième série quand c’est adapté',auto:'Laisser le Coach décider'});
function strideOfficialSeriesValue(x){return ['two','three'].includes(x)?x:'auto'}
function strideOfficialSeriesField(){
 return '<label>Préférence de séries en salle<select id="strideSeriesPreference">'+
  ['auto','two','three'].map(k=>'<option value="'+k+'" '+(strideOfficialSeriesValue(d.strideSeriesPreference)===k?'selected':'')+'>'+strideOfficialSeriesModes[k]+'</option>').join('')+
  '</select><small>Ce choix ne change pas ton niveau. Le Coach garde les limites de sécurité, de temps et de récupération.</small></label>';
}
function strideOfficialSeriesMode(p,now,opts){
 const value=strideOfficialSeriesValue(d.strideSeriesPreference);
 if(value==='auto'||!p?.id||p.onceKind||p.trial||d.active||opts.home||opts.strength||opts.chooseTraining||
    opts.protectRecent||(opts.factor??1)!==1||!(strideAge()>=18)||strideAtHome()||d.strideGymConfirmed!==true||
    !coachScreenAllows(d.coachScreen)||(d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||
    (d.painExcluded||[]).length||hardFatigue(now)||readinessState(now).factor!==1||
    eventContext(p,now).stage!=='none'||externalExposure(now).hard)return 'auto';
 const recentConcern=(Array.isArray(d.history)?d.history:[]).some(h=>{
  const at=h?.end??h?.start;
  return Number.isFinite(at)&&at<=now&&at>=now-48*3600000&&(
    h.feedback?.stopReason==='pain'||h.feedback?.interpretation?.pain||
    (Array.isArray(h.logs)&&h.logs.some(z=>z?.feel==='pain')));
 });
 return recentConcern?'auto':value;
}
function strideOfficialQualifiedThird(p,k,now){
 if(!['press','row','leg','hip','lat','ham'].includes(k)||!exercisePresent(k)||!safeAvailable(k)||
    !['balanced','muscle','glutes','legs','upper','chest','back'].includes(p.focus)||
    (p.secondary||[]).some(x=>['sport','endurance','mobility','strength'].includes(x)))return false;
 // Begin with one compatible station only. A recorded recent failed or
 // unrelated exposure never serves as evidence of capacity at this venue.
 const gym=gymName(),history=Array.isArray(d.history)?d.history:[];
 const recent=history.map(h=>({h,at:h?.end??h?.start,logs:Array.isArray(h?.logs)?h.logs.filter(x=>x?.k===k):[]}))
  .filter(x=>Number.isFinite(x.at)&&x.at<=now&&x.at>=now-28*86400000&&(x.logs.length||
     (Array.isArray(x.h?.skipEvents)&&x.h.skipEvents.some(z=>z?.k===k))))
  .sort((a,b)=>b.at-a.at).slice(0,2);
 if(recent.length===0)return strideUntouchedProgram(p);
 if(recent.length!==2||localDay(recent[0].at)===localDay(recent[1].at))return false;
 return recent.every(({h,logs})=>h.programId===p.id&&h.gym===gym&&!h.partial&&!h.shortened&&!h.once&&!h.supplemental&&!h.isSharedWorkout&&
  !h.feedback?.stopReason&&!h.feedback?.interpretation?.pain&&h.feedback?.fatigue==='normal'&&['normal','easy'].includes(h.feedback?.difficulty)&&
  (!h.resumeEvents||Array.isArray(h.resumeEvents)&&!h.resumeEvents.some(z=>z?.fromGym!==gym||z?.toGym!==gym))&&(!h.skipEvents||Array.isArray(h.skipEvents)&&!h.skipEvents.some(z=>z?.k===k))&&logs.length>=2&&
  logs.every(z=>z.status==='complete'&&z.gym===gym&&['normal','easy'].includes(z.feel)&&Number.isInteger(z.reps)&&z.reps>0));
}
"""
once('function strideSeriesBudget(p,pool,now,opts={}){',code+'\nfunction strideSeriesBudget(p,pool,now,opts={}){')
i=s.index('function strideSeriesBudget');j=s.index('function performanceHistory',i)
t=s[i:j]
a=" const main=rows.filter(x=>!x.optional);";assert t.count(a)==1
t=t.replace(a,a+"\n const preference=opts.seriesPreference===true?strideOfficialSeriesMode(p,now,opts):'auto';",1)
a=" return rows.filter(x=>x.n).map(x=>({k:x.k,sets:x.n,rest:x.rest,reps:x.reps,minutes:cost(x.n,x.rest),optional:x.optional}));"
b=""" if(preference==='two')for(const row of main)if(row.n>2)row.preferenceN=2;
 if(preference==='three'){
  const anchor=main.find(row=>row.n===2&&fits(row,1)&&strideOfficialQualifiedThird(p,row.k,now));
  if(anchor)anchor.preferenceN=3;
 }
 return rows.filter(x=>x.n).map(x=>({k:x.k,sets:x.n,rest:x.rest,reps:x.reps,minutes:cost(x.n,x.rest),optional:x.optional,
  ...(x.preferenceN?{preferenceN:x.preferenceN,preferenceMinutes:cost(x.preferenceN,x.rest)}:{})}));
 """
assert t.count(a)==1;t=t.replace(a,b,1);s=s[:i]+t+s[j:]
i=s.index('function coachPrescription(');j=s.index('function recoveryAlternative',i)
t=s[i:j]
g="for(const row of strideSeriesBudget(p,pool,now,{counts,recent,factor,protectRecent,strength,chooseTraining,budget:"
assert t.count(g)==1
t=t.replace(g,"const seriesPreferences=[];\n"+g.replace('budget:','seriesPreference:true,budget:'),1)
a=":'Garde 2–3 répétitions en réserve, sans dégrader la technique.')}"
b=":'Garde 2–3 répétitions en réserve, sans dégrader la technique.');if(row.preferenceN)seriesPreferences.push(row)}"
assert t.count(a)==1;t=t.replace(a,b,1)
a="if(remaining>=8)warnings.push"
b="""// Apply the optional dose after the original plan, cardio and time are known.
for(const row of seriesPreferences){
 const dose=details[row.k],change=row.preferenceMinutes-row.minutes;
 if(!dose||dose.sets!==row.sets||change>remaining)continue;
 dose.sets=row.preferenceN;dose.minutes=row.preferenceMinutes;remaining-=change;
}
"""+a
assert t.count(a)==1;t=t.replace(a,b,1);s=s[:i]+t+s[j:]
once("+themeField('profiletheme',d.theme)+'<label>Photo de profil", "+themeField('profiletheme',d.theme)+strideOfficialSeriesField()+'<label>Photo de profil")
a="let name=field.value.trim();if(name)profiles.items[profiles.current].name=name;"
once(a,"const seriesField=form.querySelector('#strideSeriesPreference');if(seriesField)d.strideSeriesPreference=strideOfficialSeriesValue(seriesField.value);\n"+a)
dst.write_text(s)
