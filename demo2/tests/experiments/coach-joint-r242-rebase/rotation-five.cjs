const fs=require("fs"),assert=require("assert/strict"),file=process.argv[2];let src=fs.readFileSync(file,"utf8");
const edit=(a,b)=>{assert.equal(src.split(a).length,2,a);src=src.replace(a,b)};
edit("||p.completed!==1)return;","||p.completed%p.frequency!==1)return;\n if(window.qaGluteRotationPolicy==='durable'&&!strideQaEnoughUpperHistory(p,mins)){window.qaGluteProtectedProof={offered:false,why:'insufficient_comparable_history'};return;}\n if(window.qaGluteRotationPolicy!=='durable'&&p.completed!==1)return;");
edit("function open(dlg,mins){",`function strideQaEnoughUpperHistory(p,mins){
 const recorded=d.history.filter(h=>String(h.programId)===String(p.id)&&h.closureKind==='finished'&&h.gym===gymName()&&h.originalPrescription);
 if(p.completed<7||!Array.isArray(p.strideWeekdays)||p.strideWeekdays.length!==p.frequency)return false;
 const sameSlot=[p.completed+1-p.frequency,p.completed+1-p.frequency*2];
 const examples=sameSlot.map(n=>recorded.find(h=>h.sessionNumber===n));
 if(examples.some(h=>!h||!Number.isFinite(h.start)||new Date(h.start).getDay()!==p.strideWeekdays[1]))return false;
 const comparable=examples.every(h=>['incline','press','row'].every(k=>{
   const detail=h.originalPrescription[k],logs=(h.logs||[]).filter(x=>x.k===k&&x.status==='complete'&&x.gym===gymName()&&Number.isFinite(x.kg)&&x.reps>0);
   return detail&&logs.length===detail.sets&&logs.every(x=>x.feel!=='pain');
 }));
 if(!comparable||['incline','press','row'].some(k=>!sameDose(examples[0].originalPrescription[k],examples[1].originalPrescription[k])))return false;
 const last=recorded.at(-1);if(last?.logs?.some(x=>x.feel==='pain'))return false;
 return true;
}
function open(dlg,mins){`);
fs.writeFileSync(file,src);
