from pathlib import Path
import hashlib,json,sys
out=Path(sys.argv[1])
def change_once(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
p=out/'index.html';s=p.read_text()
assert hashlib.sha256(p.read_bytes()).hexdigest()=='60c1af81e16c6e20de07e046de7fddd947bab139b5e8bde6b94789290ee1d661'
helper="""function strideColdCalendarStamp(p,at){
 if(!Number.isFinite(at)||at<=0)return null;
 const days=strideCheckedWeekdays(p?.strideWeekdays,p?.frequency);
 if(days.length!==3||!days.includes(new Date(at).getDay()))return null;
 let zone;
 try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone;}catch{return null;}
 if(typeof zone!=='string'||!zone.trim())return null;
 return {zone,day:localDay(at),days:days.join(',')};
}
function strideColdCalendarStampMatches(a,b){
 return !!a&&!!b&&a.zone===b.zone&&a.day===b.day&&a.days===b.days;
}
"""
s=change_once(s,"function strideQaColdFullBodyGap(p,now){",helper+"function strideQaColdFullBodyGap(p,now){")
s=change_once(s," const station=gymName(),days=strideCheckedWeekdays(p.strideWeekdays,p.frequency);\n if(days.length!==3||!days.includes(new Date(now).getDay()))return false;"," const station=gymName(),days=strideCheckedWeekdays(p.strideWeekdays,p.frequency),todayStamp=strideColdCalendarStamp(p,now);\n if(!todayStamp)return false;")
s=change_once(s," const day=new Date(prior[0].end),today=localDay(now);"," const stored=prior[0].strideColdScheduleWitnessV1,priorStamp=strideColdCalendarStamp(p,prior[0].start);\n if(stored?.finished!==true||stored.zone!==todayStamp.zone||!strideColdCalendarStampMatches(stored,priorStamp))return false;\n const day=new Date(prior[0].end),today=todayStamp.day;")
s=change_once(s,"d.active={coachRevision:strideCoachRevision,plan,supplemental:","const coldCalendarWitness=prescription.qaColdVolume&&!advance&&!prescription.supplemental?strideColdCalendarStamp(base,Date.now()):null;\nd.active={...(coldCalendarWitness?{strideColdScheduleWitnessV1:coldCalendarWitness}:{}),coachRevision:strideCoachRevision,plan,supplemental:")
s=change_once(s,"d.history.push({...a,end:a.stoppedAt||Date.now()});d.active=null;if(a.once?.incomingId)", """const archived={...a,end:a.stoppedAt||Date.now()};const coldOpened=archived.strideColdScheduleWitnessV1;
if(coldOpened){
 const closed=archived.closureKind==='finished'&&!archived.partial&&!archived.supplemental&&p?.id===archived.programId?strideColdCalendarStamp(p,archived.end):null;
 if(strideColdCalendarStampMatches(coldOpened,closed))archived.strideColdScheduleWitnessV1={...coldOpened,finished:true};
 else delete archived.strideColdScheduleWitnessV1;
}
d.history.push(archived);d.active=null;if(a.once?.incomingId)""")
p.write_text(s)
before="Après une absence confirmée, le Coach garde les exercices de référence sans rajouter de séries de triceps pour rattraper. Les programmes déjà commencés ne sont pas recalculés."
after="Quand le calendrier et la dernière séance permettent de situer l’intervalle, le Coach garde les exercices de référence sans ajouter de séries de triceps pour le combler. Les programmes déjà commencés ne sont pas recalculés."
for f in ['CHANGELOG.md','release-history.json']:
 x=out/f;x.write_text(change_once(x.read_text(),before,after))
for f in ['index.html','CHANGELOG.md','release-history.json']:
 print(hashlib.sha256((out/f).read_bytes()).hexdigest(),f)
