const fs=require('node:fs'), crypto=require('node:crypto'), assert=require('node:assert/strict');
const [base,target]=process.argv.slice(2);
let source=fs.readFileSync(base,'utf8');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'fc623cf4822bb3f1694052dc0f20758d6fb6dfde88674be1d20a83feeb2af91a');
const one=(before,after)=>{assert.equal(source.split(before).length,2,before);source=source.replace(before,after)};
one(' const main=rows.filter(x=>!x.optional);',` const main=rows.filter(x=>!x.optional);
 const priority=main.find(x=>x.k===opts.gluteAnchorReserve);
 // Preserve existing recovery and time tests, including assistance muscles.
 // This is a floor for a planned repère, not a higher desired count or a cap.
 const knee=main.find(x=>x.k===opts.gluteKneeReserve);
 if(priority&&maxExercises>0&&priority.desired>=2&&fits(priority,2)){
  assign(priority,2);
  if(knee&&maxExercises>=2&&knee.desired>=2&&fits(knee,2))assign(knee,2);
 }`);
one('const strideLowerReference=strideLowerComplementScope',`const reserveGlute=p.focus==='glutes'&&p.frequency===2&&['fullA','fullB'].includes(kind)&&
 ['regular','advanced'].includes(d.level)&&strideAge()>=18&&!strideJunior()&&!strideAtHome()&&
 !p.onceKind&&!p.trial&&!p.stridePendingLayout&&!strideProgramLayout(p)&&
 (p.secondary||[]).every(x=>['balanced','muscle','maintenance'].includes(x))&&
 d.strideGymConfirmed&&!d.active&&!opts.forceCheck&&!opts.chooseTraining&&
 !chooseTraining&&!tired&&factor===1&&!ext.hard&&!ext.muscles.size&&ready.factor===1&&event.stage==='none'&&
 !hardFatigue(now)&&!strideRecentHealthSignal(now)&&
 coachScreenAllows(d.coachScreen)&&!(d.painExcluded||[]).length&&!(d.coachRestrictions||[]).length&&!(d.movementRestrictions||[]).length;
 if(reserveGlute&&(!strideLowerRows.some(row=>muscleFor(row.k)==='glutes'&&row.sets>=2)||!strideLowerRows.some(row=>row.k==='leg'&&row.sets>=2))){
  const anchor=pool.find(k=>['hip','hipglute','glutebridge'].includes(k)&&exercisePresent(k)&&safeAvailable(k));
  const knee=pool.find(k=>k==='leg'&&exercisePresent(k)&&safeAvailable(k));
  const proposed=anchor?strideSeriesBudget(p,pool,now,{...strideLowerOptions,gluteAnchorReserve:anchor,gluteKneeReserve:knee}):null;
  const anchorFits=proposed?.some(r=>r.k===anchor&&r.sets>=2);
  const improves=anchorFits&&(!strideLowerRows.some(r=>r.k===anchor&&r.sets>=2)||
    knee&&proposed.some(r=>r.k===knee&&r.sets>=2)&&!strideLowerRows.some(r=>r.k===knee&&r.sets>=2));
  const stable=improves&&strideLowerRows.filter(r=>strideCompound(r.k)).every(old=>proposed.some(r=>r.k===old.k&&
    (r.k===anchor&&r.sets>=2&&r.sets<=old.sets&&r.rest===old.rest&&r.reps===old.reps||JSON.stringify(r)===JSON.stringify(old))));
  const sum=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
  if(stable&&sum(proposed,'sets')<=sum(strideLowerRows,'sets')&&sum(proposed,'minutes')<=sum(strideLowerRows,'minutes')){
   strideLowerRows=proposed;
   warnings.push("Je garde le mouvement repère des fessiers avant les accessoires, sans augmenter la durée ni le volume de cette séance.");
  } else if(!strideLowerRows.some(r=>muscleFor(r.k)==='glutes')){
   warnings.push(!anchor?"Pas de travail direct des fessiers dans cette séance : aucun mouvement repère compatible n’est confirmé dans cette salle.":"Pas de travail direct des fessiers dans cette séance : il ne rentre pas dans le volume récent, le temps ou les autres mouvements repères à préserver. La séance ne cible donc pas ta priorité cette fois.");
  }
 }
const strideLowerReference=strideLowerComplementScope`);
fs.writeFileSync(target,source,{flag:'wx'});
