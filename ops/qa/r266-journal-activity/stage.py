from pathlib import Path
import subprocess, sys
source=Path(sys.argv[1])
raw=source.read_text()
assert subprocess.check_output(['git','hash-object',str(source)],text=True).strip()=='e0c4583133787f910861fc69f2d048bf52c5aa9f'
def one(old,new):
 global raw
 assert raw.count(old)==1,old
 raw=raw.replace(old,new)
one('function strideJourneyExternalSummary(){', '''function strideJournalExternalMarkup(){
 const recent=externalSportEvents().sort((a,b)=>b.date-a.date);
 return '<section class="journey-summary" data-stride-journal-activity><small>HORS ONESTRIDE</small><h3>Activités extérieures</h3>'+
  (recent.length?recent.slice(0,3).map(x=>'<p><strong>'+esc(externalSportNames[x.type])+'</strong> · '+x.minutes+' min · '+esc(sessionDate(x.date))+'</p>').join(''):'<p>Aucune activité extérieure enregistrée.</p>')+
  '<p>Ces activités ne comptent pas dans les séances du programme.</p>'+
  btn('Ajouter une activité','strideJournalActivity(this)',true)+'</section>';
}
function strideJournalActivity(trigger){
 activityDialog();
 const dlg=document.getElementById('activitydialog'), profile=profiles.current;
 const add=dlg.querySelector('button[onclick="saveExternalSport()"]');
 const finish=()=>{
  dlg.remove();
  trigger.focus();
 };
 dlg.querySelector('button[onclick*="activitydialog"]').textContent='Annuler';
 dlg.querySelector('button[onclick*="activitydialog"]').onclick=finish;
 dlg.addEventListener('close',finish,{once:true});
 add.onclick=()=>{
  if(!dlg.isConnected||!dlg.open||page!=='history'||profiles.current!==profile)return;
  const before=externalSportEvents().length;
  saveExternalSport();
  if(externalSportEvents().length!==before+1)return;
  const refreshed=document.getElementById('activitydialog');
  refreshed?.close();
  refreshed?.remove();
  const section=document.querySelector('[data-stride-journal-activity]');
  section.outerHTML=strideJournalExternalMarkup();
  requestAnimationFrame(()=>document.querySelector('[data-stride-journal-activity] button')?.focus());
 };
}
function strideJourneyExternalSummary(){''')
one(""" return latest?'<section class="journey-summary" data-stride-external-activity><small>ACTIVITÉ EXTÉRIEURE · HORS ONESTRIDE</small><p><strong>'+esc(externalSportNames[latest.type])+'</strong> · '+latest.minutes+' min · '+esc(sessionDate(latest.date))+'</p><small>Ne compte pas comme séance du programme.</small></section>':'';""",""" return '<section class="journey-summary" data-stride-external-activity><small>ACTIVITÉ EXTÉRIEURE · HORS ONESTRIDE</small>'+
  (latest?'<p><strong>'+esc(externalSportNames[latest.type])+'</strong> · '+latest.minutes+' min · '+esc(sessionDate(latest.date))+'</p>':'')+
  btn('Activités dans le Journal',"show('history');document.querySelector('[data-stride-journal-activity] button').focus()")+'</section>';""")
one("""h.length+' entraînement'+(h.length===1?'':'s'))+'<div id="sessionpage" ""","""h.length+' entraînement'+(h.length===1?'':'s'))+strideJournalExternalMarkup()+'<div id="sessionpage" """)
source.write_text(raw)
