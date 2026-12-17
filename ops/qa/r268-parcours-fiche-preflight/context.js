function strideConsultContextAttrs(kind,primary,secondary=''){
 if(!['preview','history'].includes(kind)||!primary)return '';
 return ' data-consult-kind="'+kind+'" data-consult-primary="'+esc(primary)+'"'+(secondary?' data-consult-secondary="'+esc(secondary)+'"':'');
}
function strideConsultPlannedAttrs(k,spec,dose){
 const rest=spec.details?.[k]?.rest;
 const detail=Number.isFinite(rest)&&rest>=0&&!isTimed(k)?'Repos prévu : '+journalDuration(rest):'';
 return strideConsultContextAttrs('preview',dose,detail);
}
function strideConsultJournalAttrs(item,record,targetLabel,statusLabel){
 const k=item.k,hold=strideTimedSeries(k);
 const last=item.timed?null:item.rows.filter(z=>z?.status==='complete'&&z.feel!=='pain'&&z.reason!=='pain'&&
  (hold?Number.isFinite(z.durationSeconds)&&z.durationSeconds>0:Number.isInteger(z.reps)&&z.reps>0)).at(-1);
 let detail='';
 if(last){
  if(hold)detail=journalDuration(last.durationSeconds);
  else{
   const side=strideDosePerSide(record.originalPrescription?.[k]||record.prescription?.[k]);
   const reps=last.reps+' rép.'+(side?' par côté':'');
   const kg=Number.isFinite(last.kg)&&last.kg>=0?new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(last.kg):null;
   const load=kg===null?'charge non enregistrée':last.loadKind==='assistance'?kg+' kg d’assistance':
    ['assistpull','assistdip'].includes(k)?kg+' kg notés, type non précisé':kg+' kg notés';
   detail=reps+' · '+load;
  }
  detail='Dernière série validée : '+detail;
 }
 return strideConsultContextAttrs('history',statusLabel+' · '+targetLabel,detail);
}
function strideConsultContextMarkup(trigger){
 const {consultKind:kind,consultPrimary:primary,consultSecondary:secondary}=trigger?.dataset||{};
 if(!primary||!['preview','history'].includes(kind))return '';
 return '<section class="stride-consult-context" data-stride-consult-context="'+kind+'">'+
  '<span>'+ (kind==='preview'?'Prévu pour cette séance':'Historique · Journal')+'</span>'+
  '<strong>'+esc(primary)+'</strong>'+(secondary?'<small>'+esc(secondary)+'</small>':'')+'</section>';
}
