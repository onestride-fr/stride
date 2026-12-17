from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
def add(anchor,code):
 global s
 assert s.count(anchor)==1,anchor
 s=s.replace(anchor,code+anchor,1)
add("function strideOfferWeekdays(dlg,raw,current){", """// Planning aid only. A missed civil day is not a completed workout.
function strideNextWeekResumeDraft(tip,dlg,program,days,isCurrent,now=Date.now()){
 const old=program&&strideCheckedWeekdays(program.strideWeekdays,program.frequency);
 if(!program||program!==d.program||d.active||strideAtHome()||strideJunior()||program.trial||
    !old?.length||days.length!==old.length||!old.some(day=>!days.includes(day))||
    !Number.isSafeInteger(program.completed)||program.completed<1||program.completed>=program.total||
    program.completed%program.frequency===0||!Number.isFinite(now))return;
 const i=program.completed;
 if(sessionKind(program,i)==='recovery')return;
 const section=document.createElement('section'); section.dataset.strideResumeWeek='';
 const head=document.createElement('b');head.textContent='Reprendre la semaine prochaine, sans rattrapage';
 const line=document.createElement('p');
 line.textContent='Ta séance '+(i+1)+' reste la prochaine. Tu n’as pas besoin de doubler tes séances ni de recréer ton programme.';
 const label=document.createElement('label');label.textContent='Jour envisagé la semaine prochaine';
 const select=document.createElement('select');select.setAttribute('aria-label',label.textContent);
 const blank=document.createElement('option');blank.value='';blank.textContent='Choisir un jour';select.append(blank);
 const monday=new Date(now);monday.setHours(12,0,0,0);monday.setDate(monday.getDate()+7-((monday.getDay()+6)%7));
 const fmt=new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long'});
 days.map(d=>(d+6)%7).sort((a,b)=>a-b).forEach(offset=>{
  const date=new Date(monday);date.setDate(date.getDate()+offset);
  const option=document.createElement('option');option.value=String(offset);option.textContent=fmt.format(date);select.append(option);
 });
 label.append(select);
 const view=document.createElement('button');view.type='button';view.disabled=true;view.textContent='Voir ma prochaine séance sans modifier le programme';
 select.addEventListener('change',()=>{view.disabled=!select.value;});
 view.onclick=()=>{
  if(view.disabled||!isCurrent()||!dlg.open||d.active||d.program!==program||program.completed!==i||
     strideWeekdaysFromDraft(dlg,program.frequency).join()!==days.join())return;
  dlg.close();show('journey');strideUpcomingSession(i);
 };
 const note=document.createElement('small');note.textContent='C’est un repère pour toi, pas un rendez-vous enregistré. Le lancement reste possible un autre jour.';
 section.append(head,line,label,view,note);tip.append(section);
}
""")
anchor="  tip.textContent='Jours souhaités : '+strideWeekdayNames(days)+'. Rien n’est enregistré tant que tu ne valides pas.';"
assert s.count(anchor)==1
s=s.replace(anchor,anchor+"\n  strideNextWeekResumeDraft(tip,dlg,programme,days,current);")
p.write_text(s)
