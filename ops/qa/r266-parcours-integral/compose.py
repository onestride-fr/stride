from pathlib import Path
import subprocess
r=Path('b.html').read_text()
week=Path('w.html').read_text()
fiche=Path('f.html').read_text()
def once(a,b):
 global r
 assert r.count(a)==1, a[:200]
 r=r.replace(a,b)
def cut(s,a,b):return s[s.index(a):s.index(b,s.index(a))]
assert subprocess.check_output(['git','hash-object','b.html'],text=True).strip()=='e0c4583133787f910861fc69f2d048bf52c5aa9f'
a='function strideExerciseInfo('
b='function strideRest'
# splice precisely the CSS and consultation functions from the proof
css=cut(fiche,'/* Consultation only: real artwork','</style>') if False else cut(fiche,'/* Consultation only: real artwork','#strideExerciseInfo .stride-video-thumb') if '#strideExerciseInfo .stride-video-thumb' in fiche else None
import difflib
for op,i,j,k,l in reversed(list(difflib.SequenceMatcher(None,r.splitlines(True),fiche.splitlines(True),autojunk=False).get_opcodes())):
 if op=='equal':continue
 rr=r.splitlines(True)
 original=Path('b.html').read_text().splitlines(True)
 assert rr[i:j]==original[i:j]
 rr[i:j]=fiche.splitlines(True)[k:l]
 r=''.join(rr)
# keep the original rendering and status decisions from the verified week selector
w=cut(week,'function strideJourneyCurrentWeek','function journeyMarkup')
w=w.replace("onclick=\"show(\\'train\\')\"", "onclick=\"strideJourneySetTab('today')\"") if False else w
w=w.replace('!a&&[\'next\',\'future\'].includes(state)',"['next','future'].includes(state)&&(!a||i>p.completed)")
w=w.replace("'strideUpcomingSession('+i+')'", "'strideUpcomingSession('+i+')'")
w=w.replace("i+')\\\">'+row","i+')\\\">'+row") if False else w
w=w.replace("strideUpcomingSession('+i+')", "strideUpcomingSession('+i+',this)")
w=w.replace("if(back)back.insertAdjacentHTML('beforebegin',btn('Retour au Parcours · semaine '+(w+1),'strideJourneyReturnToWeek('+w+')'));",
"""if(back){back.textContent='‹ Parcours · semaine '+(w+1);back.onclick=()=>strideJourneyReturnToWeek(w,i);}
 const top=app.querySelector('.routehead button');if(top){top.onclick=()=>strideJourneyReturnToWeek(w,i);top.setAttribute('aria-label','Retour au Parcours');}""")
w=w.replace('function strideJourneyReturnToWeek(w){','function strideJourneyReturnToWeek(w,record){')
w=w.replace("strideJourneyWeekSelect(control);control.focus()", """strideJourneySetTab('weeks');strideJourneyWeekSelect(control);
 const rows=control.closest('[data-stride-journey-weeks]').querySelector('[data-stride-journey-week-rows]');
 const target=Array.from(rows.children).findIndex(x=>x.getAttribute('onclick')==='strideJourneyOpenRecord('+record+','+w+')');
 if(target>=0){strideJourneyPage(rows,0,target);rows.children[target]?.focus({preventScroll:true})}else control.focus({preventScroll:true})""")
w=w.replace("section.querySelector('[data-stride-journey-week-rows]').innerHTML=strideJourneyWeekRows(p,d.active,d.history,w);",
"""const rows=section.querySelector('[data-stride-journey-week-rows]');rows.innerHTML=strideJourneyWeekRows(p,d.active,d.history,w);
 strideJourneyPage(rows,0);""")
w=w.replace("let html='<h3 class=\"journey-week\">Semaine '+(w+1)+'</h3>';", "let html='';")
w=w.replace("(a?'<p><small>Les séances à venir sont consultables ici par leur intitulé. Les exercices prévus restent accessibles dans le calendrier du programme.</small></p>':'')+", "")
w=w.replace("'<section class=\"journey-summary\" data-stride-journey-weeks><h2>Séances par semaine</h2>'+","'<section class=\"journey-summary ux266-week\" data-stride-journey-weeks>'+")
w=w.replace("""'<label for="strideJourneyWeek">Semaine consultée</label> <select id="strideJourneyWeek" onchange="strideJourneyWeekSelect(this)">'+""", """'<div class="ux266-week-control"><label for="strideJourneyWeek">Semaine consultée</label><select id="strideJourneyWeek" onchange="strideJourneyWeekSelect(this)">'+""")
w=w.replace("'</select><p><small>Semaine courante : '+(current+1)+' / '+p.weeks+(activeWeek!==null?' · Séance en cours : semaine '+(activeWeek+1):'')+'</small></p>'+","'</select></div>'+")
w=w.replace("""'<div data-stride-journey-week-rows aria-live="polite">'+strideJourneyWeekRows(p,a,h,current)+'</div></section>';""","""'<div data-stride-journey-week-rows>'+strideJourneyWeekRows(p,a,h,current)+'</div>'+strideJourneyPager('weeks')+'</section>';""")
w=w.replace("html+=btn('Reprendre cette séance →','reopenSession('+record.i+')',true)", "html+=btn('Reprendre cette séance','reopenSession('+record.i+')')")
w=w.replace("Semaine '+(w+1)+(w===current?' · courante':'')", "Semaine '+(w+1)+'/'+p.weeks+(w===current?' · actuelle':'')")
fn=cut(r,'function journeyMarkup','function render()')
once(fn,w+Path('journey.js').read_text()+'\n')
once("if(page==='journey'){app.innerHTML=journeyMarkup(p,a,h);return}", "if(page==='journey'){app.innerHTML=journeyMarkup(p,a,h);strideJourneySetTab('today');return}")
once("function strideUpcomingSession(i=d.program?.completed){\n const current=d.program;if(!current||d.active||!Number.isInteger(i)||i<current.completed||i>=current.total)return;", """function strideUpcomingSession(i=d.program?.completed,source=null){
 const current=d.program;if(!current||!Number.isInteger(i)||i<current.completed||i>=current.total||d.active&&(!source||i===current.completed))return;""")
once("const editable=spec.plan?.filter(k=>!strideRouteFixed(k)).length>1;\n const est=", "const editable=!d.active&&spec.plan?.filter(k=>!strideRouteFixed(k)).length>1;\n const est=")
once("""dlg.addEventListener('close',()=>dlg.remove(),{once:true});document.body.appendChild(dlg);if(editable)strideRouteBindEditor(dlg,spec,key);dlg.showModal();
}
function stridePreviewPreparedOnce""","""dlg.addEventListener('close',()=>{dlg.remove();source?.focus({preventScroll:true})},{once:true});document.body.appendChild(dlg);if(editable)strideRouteBindEditor(dlg,spec,key);dlg.showModal();
 if(source)strideJourneyCompactPreview(dlg);
}
function stridePreviewPreparedOnce""")

once("function sessionPage(){let el=document.getElementById('sessionpage'),groups=new Map();", "function sessionPage(){const top=app.querySelector('.routehead button');if(top){top.onclick=()=>show('home');top.setAttribute('aria-label','Retour')}let el=document.getElementById('sessionpage'),groups=new Map();")
once("function sessionDetail(i){let x=d.history[i],el=document.getElementById('sessionpage'),items=journalExercises(x)", "function sessionDetail(i){let x=d.history[i],el=document.getElementById('sessionpage');const offset=el.scrollTop,top=app.querySelector('.routehead button');const backToList=()=>{sessionPage();const row=el.querySelector('[onclick=\"sessionDetail('+i+')\"]');row?.focus({preventScroll:true});el.scrollTop=offset;};queueMicrotask(()=>{const back=el.querySelector('.sessionback');if(el.querySelector('.sessiondetail')&&back?.textContent.includes('Toutes les séances'))back.onclick=backToList;});if(top){top.onclick=backToList;top.setAttribute('aria-label','Retour à la liste du Journal')}el.scrollTop=0;let items=journalExercises(x)")
once("""+'<div id="sessionpage" class="routejournal"></div>'""","""+strideJourneyReadJournalActivities()+'<div id="sessionpage" class="routejournal"></div>'""")

# Add the same consultation entry from the recorded Journal exercise, preserving all history/actions.
old="""'<section class="exercisehistory journal-'+status+'"><h3>'+esc(strideRouteExerciseName(k))+'</h3>'+strideMuscleBadge(k)"""
new="""'<section class="exercisehistory journal-'+status+'"><h3>'+((Object.hasOwn(E,k)||k.startsWith('strideVid_'))?'<button class="ux266-journal-exercise" type="button" onclick="strideExerciseInfo(\\''+esc(k)+'\\',this)">'+esc(strideRouteExerciseName(k))+'</button>':esc(strideRouteExerciseName(k)))+'</h3>'+strideMuscleBadge(k)"""
once(old,new)
# Read existing activities in the Journal without exposing the known unsafe candidate activity writer.
once("""h.length+' entraînement'+(h.length===1?'':'s'))+'<div id="sessionpage" class="routejournal"></div>'""","""h.length+' entraînement'+(h.length===1?'':'s'))+'<div id="sessionpage" class="routejournal"></div>'""") if False else None
i=r.index('</style>')
r=r[:i]+Path('journey.css').read_text()+'\n'+r[i:]
if Path('programme.py').exists():
 ns={'html':r}
 exec(Path('programme.py').read_text(),ns)
 r=ns['html']
Path('index.html').write_text(r)
