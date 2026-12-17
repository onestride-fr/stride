from pathlib import Path
import sys
import subprocess
here=Path(__file__).parent
path=Path(sys.argv[1])
s=path.read_text()
assert subprocess.check_output(['git','hash-object',str(path)],text=True).strip()=='75d914d4ab12dc503aa6dae0ebdcd792a6e6aab8'
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:180],s.count(a))
 s=s.replace(a,b,1)
def block(a,b,f):
 global s
 i=s.index(a);j=s.index(b,i)
 s=s[:i]+f(s[i:j])+s[j:]
replace('</head>','<style id="os-session-sheet-css">'+(here/'sheet.css').read_text()+'</style></head>')
block('function strideJourneyCompactPreview(dlg){','if(typeof window!==',lambda _: (here/'sheet.js').read_text()+'\n')
replace('if(source)strideJourneyCompactPreview(dlg);',"""if(source)strideParcoursSessionSheet(dlg,{source,name:sessionName(current,i)||'Séance prévue',
  ordinal:i+1,state:future?'future':'next',status:(future?'À venir':'Prochaine séance')+(stridePlannedRecovery(current,i)?' · Récupération facultative':'')});""")
block('function strideParcoursItinerary(source){','function strideParcoursUpcoming(i,source){',lambda a:a.replace(
 """document.body.append(dlg);dlg.showModal();dlg.classList.add('ux266-preview');
 const list=dlg.querySelector('[data-stride-route-list]');list.insertAdjacentHTML('afterend',strideJourneyPager('workout'));strideJourneyPage(list);""",
 """document.body.append(dlg);dlg.showModal();
 strideParcoursSessionSheet(dlg,{source,name:a.sessionName||'Séance en cours',status:a.partial?'Séance interrompue':'Séance en cours',
  ordinal:a.once||a.supplemental?null:a.sessionNumber,state:a.partial?'part':'active',active:true});"""))
block('function strideParcoursUpcoming(i,source){','function strideParcoursExtras(source){',lambda _: '''function strideParcoursUpcoming(i,source){strideUpcomingSession(i,source);}\n''')
def routed(a):
 # Historic Y-only/default contract is preserved on every screen except this specific sheet.
 a=a.replace("let spec=initial,drag=null;","let spec=initial,drag=null;\n const isSheet=()=>dlg.classList.contains('os-session-sheet');")
 a=a.replace("function at(y){\n  let nearest=null,distance=Infinity;", """function at(y,x){
  let nearest=null,distance=Infinity;
  if(isSheet()){
   const bounds=list.getBoundingClientRect();
   if(x<bounds.left||x>bounds.right||y<bounds.top||y>bounds.bottom)return null;
  }""")
 a=a.replace("const center=(r.top+r.bottom)/2-(row===drag.row?drag.delta:0),diff=Math.abs(y-center);", """const center=(r.top+r.bottom)/2-(row===drag.row?drag.delta:0);
   const cx=(r.left+r.right)/2-(row===drag.row?(drag.deltaX||0):0);
   const diff=isSheet()?Math.hypot(y-center,x-cx):Math.abs(y-center);""")
 a=a.replace("if(speed)dlg.scrollTop+=speed;","if(speed&&!isSheet())dlg.scrollTop+=speed;")
 a=a.replace("""drag.row.style.transform='translateY('+drag.delta+'px)';
  const closest=at(drag.clientY);""","""drag.deltaX=isSheet()?drag.clientX-drag.startX:0;
  drag.row.style.transform=isSheet()?'translate('+drag.deltaX+'px,'+drag.delta+'px)':'translateY('+drag.delta+'px)';
  const closest=at(drag.clientY,drag.clientX);""")
 a=a.replace("startY:e.clientY,clientY:e.clientY,","startY:e.clientY,clientY:e.clientY,startX:e.clientX,clientX:e.clientX,deltaX:0,")
 a=a.replace("if(drag?.pointer===e.pointerId)drag.clientY=e.clientY","if(drag?.pointer===e.pointerId){drag.clientY=e.clientY;drag.clientX=e.clientX;}")
 a=a.replace("drag.clientY=e.clientY;drag.target=at(e.clientY);end(true)","drag.clientY=e.clientY;drag.clientX=e.clientX;drag.target=at(e.clientY,e.clientX);end(true)")
 assert 'Math.hypot(y-center,x-cx)' in a and "at(e.clientY,e.clientX)" in a and "const isSheet=" in a
 return a
block('function strideRouteBindEditor(dlg,initial,key,active=null){','function strideRouteList(entries,editable){',routed)
path.write_text(s)
