const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [base,target]=process.argv.slice(2);let source=fs.readFileSync(base,'utf8');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'4585864acae564680296dd2150dd565d80469035f0d1aba4eecc64aa72a582db');
const one=(a,b)=>{assert.equal(source.split(a).length,2,a);source=source.replace(a,b);};
one('function coachPrescription(mins,p,',fs.readFileSync(path.join(__dirname,'curl.js'),'utf8')+'\nfunction coachPrescription(mins,p,');
one('if(opts.forceCheck?.projectedCounts)','if(opts.curlShadow?.token===strideCurlShadowToken)counts={...opts.curlShadow.counts};\nif(opts.forceCheck?.projectedCounts)');
one('const strideLowerReference=strideLowerComplementScope',`if(kind==='lowerB'&&p.frequency===4&&['muscle','balanced'].includes(p.focus)&&p.completed===3&&d.level==='regular'&&
    (p.secondary||[]).every(k=>['balanced','muscle','maintenance'].includes(k))&&
    strideAge()>=18&&!strideJunior()&&!strideAtHome()&&d.strideGymConfirmed&&!d.active&&
    !p.onceKind&&!p.trial&&!p.stridePendingLayout&&!strideProgramLayout(p)&&
    !opts.futurePreview&&!opts.curlShadow&&!opts.forceCheck&&!opts.chooseTraining&&!chooseTraining&&!tired&&
    factor===1&&ready.factor===1&&event.stage==='none'&&!ext.hard&&!ext.muscles.size&&
    !hardFatigue(now)&&!strideRecentHealthSignal(now)&&coachScreenAllows(d.coachScreen)&&
    !(d.painExcluded||[]).length&&!(d.coachRestrictions||[]).length&&!(d.movementRestrictions||[]).length){
 const variation=strideLyingCurlComplement(p,strideLowerRows,pool,allocateStrideLower,now,mins);
 if(variation){strideLowerRows=variation;warnings.push("Après le leg curl assis de la première séance jambes, le leg curl allongé travaille les ischio-jambiers dans une autre position. Le hip thrust et la presse à cuisses restent tes repères ; ne reprends pas la charge d’une autre machine.");}
 }
const strideLowerReference=strideLowerComplementScope`);
one('w.startsWith(\'Le travail des mollets est prévu si\')','w.startsWith(\'Après le leg curl assis\')||w.startsWith(\'Le travail des mollets est prévu si\')');
fs.writeFileSync(target,source,{flag:'wx'});

