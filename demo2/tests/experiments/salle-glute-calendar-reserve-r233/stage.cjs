const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [base,target]=process.argv.slice(2);let source=fs.readFileSync(base,'utf8');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'fc623cf4822bb3f1694052dc0f20758d6fb6dfde88674be1d20a83feeb2af91a');
const one=(a,b)=>{assert.equal(source.split(a).length,2,a);source=source.replace(a,b);};
one('function coachPrescription(mins,p,',fs.readFileSync(path.join(__dirname,'projection.js'),'utf8')+'\nfunction coachPrescription(mins,p,');
one('if(opts.forceCheck?.projectedCounts)', 'if(opts.gluteShadow?.token===strideGluteDraftToken)counts={...opts.gluteShadow.counts};\nif(opts.forceCheck?.projectedCounts)');
one('const strideLowerReference=strideLowerComplementScope',`const pairedGlutes=p.focus==='glutes'&&p.frequency===2&&['fullA','fullB'].includes(kind)&&
 ['regular','advanced'].includes(d.level)&&strideAge()>=18&&!strideJunior()&&!strideAtHome()&&
 !p.onceKind&&!p.trial&&!p.stridePendingLayout&&!strideProgramLayout(p)&&
 (p.secondary||[]).every(x=>['balanced','muscle','maintenance'].includes(x))&&
 d.strideGymConfirmed&&!d.active&&!opts.forceCheck&&!opts.chooseTraining&&
 !chooseTraining&&!tired&&factor===1&&!ext.hard&&!ext.muscles.size&&ready.factor===1&&event.stage==='none'&&
 !hardFatigue(now)&&!strideRecentHealthSignal(now)&&
 coachScreenAllows(d.coachScreen)&&!(d.painExcluded||[]).length&&!(d.coachRestrictions||[]).length&&!(d.movementRestrictions||[]).length;
 if(pairedGlutes&&!opts.gluteShadow&&!opts.futurePreview){
  const alternate=kind==='fullB'&&p.completed===1&&['hip','leg'].every(k=>strideLowerRows.some(r=>r.k===k&&r.sets>=2))?
    strideGluteProtectedAccessory(p,strideLowerRows,pool,allocateStrideLower,now,mins):null;
  if(alternate){
   strideLowerRows=alternate;
   warnings.push("L’abduction complète tes fessiers. Le Coach préserve le hip thrust, la presse à cuisses et le tirage de cette séance, et vérifie aussi les deux prochains créneaux avec ton rythme actuel.");
  }
  if(!strideLowerRows.some(r=>muscleFor(r.k)==='glutes')){
   const direct=pool.find(k=>muscleFor(k)==='glutes'&&exercisePresent(k)&&safeAvailable(k));
   {
    const alternative=recoveryAlternative(mins,p,now,opts.eventNow??now);
    const explanation=!direct?"Aucun mouvement direct des fessiers n’est confirmé et compatible dans cette salle. La séance fessiers reste à réaliser ; aucun créneau n’est déplacé.":"Le travail direct des fessiers ne rentre pas dans la durée et le volume récents de ce créneau. La séance fessiers reste à réaliser ; aucun créneau n’est déplacé.";
    return {plan:[],details:{},kind,remaining:mins,warnings:[explanation,...warnings],valid:false,reason:'priority_unavailable',alternative};
   }
  }
 }
const strideLowerReference=strideLowerComplementScope`);
one('w.startsWith(\'Le travail des mollets est prévu si\')','w.startsWith(\'L’abduction complète tes fessiers.\')||w.startsWith(\'Le travail des mollets est prévu si\')');
fs.writeFileSync(target,source,{flag:'wx'});
