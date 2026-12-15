const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [base,target]=process.argv.slice(2);let source=fs.readFileSync(base,'utf8');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d');
const one=(a,b)=>{assert.equal(source.split(a).length,2,a);source=source.replace(a,b);};
one('function coachPrescription(mins,p,',fs.readFileSync(path.join(__dirname,'chest-pair.js'),'utf8')+'\nfunction coachPrescription(mins,p,');
one('if(opts.forceCheck?.projectedCounts)','if(opts.pecProbe?.token===stridePecPairProbe)counts={...opts.pecProbe.counts};\nif(opts.forceCheck?.projectedCounts)');
one('for(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideLowerRows){',`const initialRows=strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideLowerRows;
const pecPair=kind==='fullB'&&p.completed===1&&p.frequency===2&&p.focus==='chest'&&p.id&&mins>=40&&mins<=80&&
 !p.onceKind&&!p.trial&&!strideProgramLayout(p)&&!p.stridePendingLayout&&d.strideGymConfirmed&&!d.active&&!strideAtHome()&&!strideJunior()&&
 strideAge()>=18&&d.level==='regular'&&!(p.secondary||[]).some(x=>!['balanced','muscle','maintenance'].includes(x))&&
 !opts.futurePreview&&!opts.forceCheck&&!opts.chooseTraining&&!opts.pecProbe&&!chooseTraining&&!tired&&factor===1&&ready.factor===1&&
 event.stage==='none'&&!ext.hard&&!ext.muscles.size&&!hardFatigue(now)&&!strideRecentHealthSignal(now)&&coachScreenAllows(d.coachScreen)&&
 !(d.coachRestrictions||[]).length&&!(d.movementRestrictions||[]).length&&!(d.painExcluded||[]).length?
 stridePecPairComplement(p,initialRows,pool,allocateStrideLower,now,mins):null;
const selectedRows=pecPair||initialRows;
if(pecPair)warnings.push("Après la presse pectorale du premier jour, les écartés à la machine complètent le travail des pectoraux. Ta presse et tes autres mouvements repères restent ; démarre sans reprendre la charge d’un autre poste.");
for(const row of selectedRows){`);
one("w.startsWith('Le travail des mollets est prévu si')","w.startsWith('Après la presse pectorale')||w.startsWith('Le travail des mollets est prévu si')");
fs.writeFileSync(target,source,{flag:'wx'});
