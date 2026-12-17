from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
patch(""" const monday=new Date(now);monday.setHours(12,0,0,0);monday.setDate(monday.getDate()+7-((monday.getDay()+6)%7));""",""" const nextMonday=at=>{
  const date=new Date(at);date.setHours(12,0,0,0);date.setDate(date.getDate()+7-((date.getDay()+6)%7));
  return date;
 };
 let monday=nextMonday(now);""")
patch(""" days.map(d=>(d+6)%7).sort((a,b)=>a-b).forEach(offset=>{
  const date=new Date(monday);date.setDate(date.getDate()+offset);
  const option=document.createElement('option');option.value=String(offset);option.textContent=fmt.format(date);select.append(option);
 });""",""" const refill=()=>{
  select.replaceChildren(blank);
  days.map(d=>(d+6)%7).sort((a,b)=>a-b).forEach(offset=>{
   const date=new Date(monday);date.setDate(date.getDate()+offset);
   const option=document.createElement('option');option.value=String(offset);option.textContent=fmt.format(date);select.append(option);
  });
  select.value='';
 };
 refill();""")
patch(""" select.addEventListener('change',()=>{view.disabled=!select.value;});""",""" const updateNotice=document.createElement('small');updateNotice.setAttribute('role','status');
 const nextWeekChanged=()=>{
  const fresh=nextMonday(Date.now());
  if(localDay(+fresh)===localDay(+monday))return false;
  monday=fresh;refill();view.disabled=true;
  updateNotice.textContent='La semaine a changé. Choisis à nouveau un jour.';
  return true;
 };
 select.addEventListener('change',()=>{
  if(nextWeekChanged())return;
  view.disabled=!select.value;
 });""")
patch("""  dlg.close();show('journey');strideUpcomingSession(i);""","""  if(nextWeekChanged())return;
  dlg.close();show('journey');strideUpcomingSession(i);""")
patch(""" section.append(head,line,label,view,note);tip.append(section);""",""" section.append(head,line,label,view,updateNotice,note);tip.append(section);""")
p.write_text(s)
