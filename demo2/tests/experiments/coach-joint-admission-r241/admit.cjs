const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const file=path.join(process.argv[2],'index.html');let html=fs.readFileSync(file,'utf8');
const edit=(a,b)=>{assert.equal(html.split(a).length,2,a);html=html.replace(a,b)};
let core=fs.readFileSync(path.join(__dirname,'../coach-joint-week-r241/oracle.js'),'utf8').split('const diag=')[0];
core=core.replace("const targets={chest:", "const targets={upper:['chest','back','shoulders','biceps','triceps'],arms:['biceps','triceps'],shoulders:['shoulders'],core:['core'],chest:");
core=core.replace('const ms=[...new Set([...target,...explicit])];','const ms=[...new Set([...target,...explicit])]; const floor=(a,b)=>explicit.every(m=>direct(b,m)>=direct(a,m));');
core=core.replace('invariant(base.results[j],s,ms,mins)))','invariant(base.results[j],s,ms,mins)&&floor(base.results[j],s)))');
core=core.replace('const rr=roles(ss.slice(0,F));','const region=(s)=>new Set(keyList(s).map(muscleFor).map(m=>({chest:"push",shoulders:"push",triceps:"push",back:"pull",biceps:"pull",glutes:"lower",quads:"lower",hamstrings:"lower",calves:"lower",core:"core"}[m])).filter(Boolean));if(p.focus==="balanced"&&base.results.some((s,i)=>[...region(s)].some(x=>!region(ss[i]).has(x))))return 0;const rr=roles(ss.slice(0,F));');
edit(' let prescription=coachPrescription(mins,planning);',' let prescription=strideJointAdmission("launch",mins,planning,Date.now(),{});');
edit('function strideRouteProgramAt(program,i,target){','function strideRouteProgramAt(program,i,target,jointExplicit=false){');
edit('strideHomePreview(program,i,target):coachPrescription(target,p,now,opts);','strideHomePreview(program,i,target):strideJointAdmission(jointExplicit&&i===program.completed?"preview":"ordinary",target,p,now,opts);');
edit('const spec=strideRouteProgramAt(current,i,target);','const spec=strideRouteProgramAt(current,i,target,true);if(location.hostname==="127.0.0.1"&&window.strideWeekQaOptIn===true)window.strideWeekQaPreview=structuredClone(spec);');
const hook = 'const strideJointAdmission=(()=>{'+core+
function make(){
 let ticket=null;
 const diag={formats:0,attempts:0,reservations:0,directGain:0,rejectSlot:0,rejectTail:0,validWeekly:0},misses=[];
 return function(kind,mins,p,at,opts){
  const ordinary=()=>coachPrescription(mins,p,at,opts);
  if(location.hostname!=="127.0.0.1"||window.strideWeekQaOptIn!==true||kind==="ordinary")return ordinary();
  const base=d.program,F=base?.frequency,station=gymName(),days=strideCheckedWeekdays(base?.strideWeekdays,F);
  const unsupported=(base?.secondary||[]).some(k=>!targets[k]&&!["fat","balanced","muscle","maintenance"].includes(k));
  if(!base||d.active||d.strideOnce&&!d.strideOnce.done||base.id!==p.id||p.completed!==base.completed||p.trial||p.onceKind||p.closed||
   ![2,3].includes(F)||p.completed%F!==0||!["balanced","back","chest"].includes(p.focus)||unsupported||
   strideAtHome()||strideIntroWeek(p)||!(strideAge()>=18)||d.level!=="regular"||
   d.strideGymConfirmed!==true||gyms[station]?.archived||(p.gym&&p.gym!==station)||
   !Number.isInteger(mins)||mins<30||mins>60||Number(d.lastDuration)!==mins||!days.length||new Set(days).size!==F||
   new Date(at).getDay()!==days[0]||!coachScreenAllows(d.coachScreen)||
   (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
   hardFatigue(at)||strideRecentHealthSignal(at)||readinessState(at).factor!==1||externalExposure(at).muscles.size||
   eventContext(p,at).stage!=="none"||strideGymJournalIssue(base)||strideLastPartial(base)){
    ticket=null;return ordinary();
  }
  const start=new Date(at);start.setSeconds(0,0);
  const offsets=days.map(day=>(day-days[0]+7)%7);
  if(offsets.some((x,i)=>i&&x<=offsets[i-1])){ticket=null;return ordinary();}
  const slots=[0,7].flatMap(delta=>offsets.map(x=>shift(+start,delta+x)));
  const stamp=JSON.stringify([profiles.current,station,mins,+start,gyms[station],p,d.history,d.readiness,d.sports,d.sportFrequency,d.settings]);
  if(kind==="launch"){
   const saved=ticket;ticket=null;
   if(saved?.stamp!==stamp)return ordinary();
   const fresh=ordinary();
   if(JSON.stringify(fresh)!==saved.control)return fresh;
   return saved.spec;
  }
  if(ticket?.stamp===stamp)return ticket.spec;
  const control=ordinary();
  const results=solve({...d,program:p},mins,slots,["row","lowrow","lat","press","incline","hip","leg","ham"]);
  const changed=results.win?.chosen[0];
  if(!changed||!control.valid||JSON.stringify([control.plan,control.details])!==JSON.stringify([results.base?.[0]?.plan,results.base?.[0]?.details])){
   ticket=null;return control;
  }
  const proposal=results.win.all[0];
  ticket={stamp,control:JSON.stringify(control),spec:proposal};
  window.strideWeekQaEvidence={chosen:results.win.chosen,slots,prep:proposal.plan.slice(),baseline:control.plan.slice(),protectedSecondary:(p.secondary||[]).flatMap(k=>targets[k]||[])};
  return proposal;
 };
}.toString().replace(/^function make\(\)\{|\}$/g,(t,i,whole)=>i===0||i===whole.length-1?'':t)+'})();\n';
edit('bootProfile();syncGyms();',hook+'bootProfile();syncGyms();');
fs.writeFileSync(file,html);