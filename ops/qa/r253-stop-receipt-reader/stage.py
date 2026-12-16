"""Reader-only, exact r253 experiment. No producer and no writes to training state."""
from pathlib import Path
import sys
file=Path(sys.argv[1])/'index.html';s=file.read_text()
def one(f,t):
 global s
 if s.count(f)!=1:raise ValueError('Mismatch: '+f)
 s=s.replace(f,t)
anchor='function strideHasDurableReview(a){'
helper="""// A receipt is compatibility metadata, never proof of a completed
// workout, diagnosis, or a profile-wide exclusion. No write occurs here.
function strideClassicStopReceiptKey(a,owner=profiles.current){
 if(typeof owner!=='string'||!owner||owner.length>160||!a||
    !Number.isSafeInteger(a.start)||a.start<=0||typeof a.programId!=='string'||!a.programId||a.programId.length>160||
    !Number.isSafeInteger(a.sessionNumber)||a.sessionNumber<1)return null;
 const id=a.coachPair?.state?.workoutId||
  (typeof a.coachPairReview?.id==='string'&&/:[0-9]+:review$/.test(a.coachPairReview.id)?a.coachPairReview.id.replace(/:[0-9]+:review$/,''):'');
 if(typeof id!=='string'||!id||id.length>240)return null;
 return ':biset-stop-receipt:v1:'+owner+':'+JSON.stringify([a.start,a.programId,a.sessionNumber,id]);
}
function strideClassicHasPendingStop(a){
 const key=strideClassicStopReceiptKey(a);
 if(!key)return false;
 try{
  const row=JSON.parse(localStorage.getItem(key)||'null');
  return !!(row&&!Array.isArray(row)&&typeof row==='object'&&Object.keys(row).length===1&&
    Object.hasOwn(row,'type')&&['pain','unusual_symptom'].includes(row.type));
 }catch{return false;}
}
function strideClassicPendingStopNotice(){
 return 'Un arrêt de sécurité reste à enregistrer. Ne reprends pas cet exercice.';
}
"""
one(anchor,helper+anchor)
one("let a=d.active,h=d.history,p=d.program;if(page==='home')","""let a=d.active,h=d.history,p=d.program;
 if(page==='train'&&strideClassicHasPendingStop(a)){
  app.innerHTML='<section role="status" data-classic-pending-stop><h2>Séance à ne pas reprendre</h2><p>'+strideClassicPendingStopNotice()+'</p><p>Les séries enregistrées sont conservées. Pour finaliser l’arrêt sans reprendre l’exercice, utilise la version qui l’a signalé.</p>'+
   btn('Retour à l’accueil',"show('home')",true)+btn('Ouvrir le Journal',"show('history')")+'</section>';return;
 }
 if(page==='home')""")
one("a.partial||a.i>=a.plan.length?'Accéder au bilan':'Reprendre l’exercice →'", "strideClassicHasPendingStop(a)?'Voir l’arrêt de sécurité':a.partial||a.i>=a.plan.length?'Accéder au bilan':'Reprendre l’exercice →'")
one("""a?btn('Reprendre →',"show('train')",true)+(strideUnstartedProgramSession(a)?btn('Annuler le démarrage de la séance','strideCancelUnstartedSession()'):btn('Terminer','stopSession()'))""",
"""a?(strideClassicHasPendingStop(a)?btn('Voir l’arrêt de sécurité',"show('train')",true):btn('Reprendre →',"show('train')",true)+(strideUnstartedProgramSession(a)?btn('Annuler le démarrage de la séance','strideCancelUnstartedSession()'):btn('Terminer','stopSession()')))""")
one("function resumeStopped(){let a=d.active;if(!a?.partial)return;","function resumeStopped(){let a=d.active;if(strideClassicHasPendingStop(a))return alert(strideClassicPendingStopNotice());if(!a?.partial)return;")
one("function strideCanResume(h){return !!h&&!d.active&&!strideHasDurableReview(h)","function strideCanResume(h){return !!h&&!d.active&&!strideClassicHasPendingStop(h)&&!strideHasDurableReview(h)")
one(" const h=d.history[i];if(strideHasDurableReview(h))"," const h=d.history[i];if(strideClassicHasPendingStop(h))return alert(strideClassicPendingStopNotice());if(strideHasDurableReview(h))")
one("if(action&&(!action.isConnected||action!==document.getElementById('strideWorkSetAction')))return;let a=d.active;if(!a||a.partial)return;",
    "if(action&&(!action.isConnected||action!==document.getElementById('strideWorkSetAction')))return;let a=d.active;if(strideClassicHasPendingStop(a))return alert(strideClassicPendingStopNotice());if(!a||a.partial)return;")
one("function stopSession(){let a=d.active;if(!a)return;","function stopSession(){let a=d.active;if(strideClassicHasPendingStop(a))return alert(strideClassicPendingStopNotice());if(!a)return;")
one("function strideFinishExerciseRest(a,repaint=true){\n if(!a||d.active!==a||a.partial||!a.rest)return;","function strideFinishExerciseRest(a,repaint=true){\n if(strideClassicHasPendingStop(a)){if(repaint)render();return;}\n if(!a||d.active!==a||a.partial||!a.rest)return;")
one("function strideCommitRecoveryEdit(a,mutate){\n const owner", "function strideCommitRecoveryEdit(a,mutate){\n if(strideClassicHasPendingStop(a))return false;\n const owner")
one("function strideRestartableSession(a,p=d.program){\n const has","function strideRestartableSession(a,p=d.program){\n if(strideClassicHasPendingStop(a))return false;\n const has")
one("function strideUnstartedProgramSession(a,p=d.program){\n const occupied","function strideUnstartedProgramSession(a,p=d.program){\n if(strideClassicHasPendingStop(a))return false;\n const occupied")
file.write_text(s)
sw=file.with_name('sw.js');k=sw.read_text()
old='stride-demo-current-v1.0.200-r253-catalogue-5'
assert k.count(old)==1
sw.write_text(k.replace(old,'stride-demo-current-r253-stop-receipt-reader-local-only'))
