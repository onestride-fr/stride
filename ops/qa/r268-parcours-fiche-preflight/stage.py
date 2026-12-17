from pathlib import Path
import hashlib,re,subprocess,sys,json
folder=Path(__file__).parent
p=Path(sys.argv[1])
original=p.read_bytes()
if '--built' in sys.argv:
 assert hashlib.sha256(original).hexdigest()==sys.argv[sys.argv.index('--built')+1]
else:
 assert hashlib.sha256(original).hexdigest()=='75f73510312d53977d95f8273a82a6d422a5b4ed3094d6ecfd1ce0175bd4add6'
s=original.decode()
def once(a,b):
 global s
 assert s.count(a)==1,(s.count(a),a[:180])
 s=s.replace(a,b,1)
anchor='function strideExerciseInfo(k,trigger=document.activeElement){'
once(anchor,(folder/'context.js').read_text()+'\n'+anchor)
anchor='/* Consultation only: real artwork between the two existing zone buttons. The player is not styled here. */'
once(anchor,(folder/'context.css').read_text()+'\n'+anchor)
# Put contextual data beside the gallery in landscape, above the unmodified guide content.
old="""+art(k)+'</div>'+(instructions?'<div class="stride-consult-guide" aria-label="Consignes de l’exercice"'+(steps.length>1?' data-step-picker':'')+'>'+instructions+'</div>':'')+'</div>';"""
new="""+art(k)+'</div><div class="stride-consult-details">'+strideConsultContextMarkup(trigger)+(instructions?'<div class="stride-consult-guide" aria-label="Consignes de l’exercice"'+(steps.length>1?' data-step-picker':'')+'>'+instructions+'</div>':'')+'</div></div>';"""
once(old,new)
old="stridePreviewExercise(k,strideRouteDose(k,spec))+"
new="stridePreviewExercise(k,strideRouteDose(k,spec),'',strideConsultPlannedAttrs(k,spec,strideRouteDose(k,spec)))+"
once(old,new)
old="""stridePreviewExercise(k,strideRouteDose(k,spec),'<small>'+esc(status)+'</small>')"""
new="""stridePreviewExercise(k,strideRouteDose(k,spec),'<small>'+esc(status)+'</small>',strideConsultPlannedAttrs(k,spec,strideRouteDose(k,spec)))"""
once(old,new)
old="function stridePreviewExercise(k,dose='',stateBadge=''){"
new="function stridePreviewExercise(k,dose='',stateBadge='',consultAttrs=''){"
once(old,new)
# Only the shared exercise-card renderer's own tag changes; the rest/player caller passes no new argument.
start=s.index(new)
end=s.index('\n',start)
line=s[start:end]
a="""class="journey-step stride-exercise-row" onclick="""
b="""class="journey-step stride-exercise-row"'+consultAttrs+' onclick="""
assert line.count(a)==1
once(line,line.replace(a,b))
a="""<button class="ux266-journal-exercise" type="button" onclick="""
b="""<button class="ux266-journal-exercise" type="button"'+strideConsultJournalAttrs(item,x,targetLabel,labels[status])+' onclick="""
once(a,b)
old=""" dlg.addEventListener('close',()=>{dlg.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true})},{once:true});
 document.body.appendChild(dlg);dlg.showModal();dlg.querySelector('h2').focus({preventScroll:true});
}
function strideMuscleBadge"""
new=""" const fitConsultation=()=>{
  if(!dlg.isConnected){window.removeEventListener('resize',fitConsultation);return}
  if(!dlg.querySelector('[data-stride-consult-context]'))return;
  dlg.removeAttribute('data-consult-compact');
  if(dlg.scrollHeight>dlg.clientHeight+1)dlg.setAttribute('data-consult-compact','');
 };
 dlg.addEventListener('close',()=>{window.removeEventListener('resize',fitConsultation);dlg.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true})},{once:true});
 document.body.appendChild(dlg);dlg.showModal();dlg.querySelector('h2').focus({preventScroll:true});
 fitConsultation();window.addEventListener('resize',fitConsultation);
}
function strideMuscleBadge"""
once(old,new)
for m in re.finditer(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S):
 body=m.group(1).strip()
 if not body or '<script type="application/json"' in m.group(0)[:50]:continue
 subprocess.run(['node','--check','--input-type=commonjs'],input=body,text=True,check=True)
print(json.dumps({'file':str(p),'before':hashlib.sha256(original).hexdigest(),'after':hashlib.sha256(s.encode()).hexdigest()}))
if '--dry' not in sys.argv:p.write_text(s)
