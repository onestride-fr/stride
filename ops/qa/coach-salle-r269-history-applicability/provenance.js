// CH18: show why a history is not a transferable comparable reference.
// Pure projection: neither dates, the ledger, doses, nor the reader’s prefill are edited.
function strideHistoryProvenance(p,k,dose,now=Date.now()){
 if(!p?.id||p.onceKind||p.trial||!dose||strideAtHome()||strideJunior()||
    isTimed(k)||strideTimedSeries(k)||!strideResistanceGuidanceSafe(k,now)||
    !exercisePresent(k)||d.strideGymConfirmed!==true)return null;
 const a=d.active,gym=gymName(),assisted=['assistpull','assistdip'].includes(k);
 const rows=value=>Array.isArray(value)?value:[];
 const moved=h=>rows(h.resumeEvents).some(z=>z&&z.fromGym!==z.toGym)||
   rows(h.skipEvents).some(z=>z&&(z.k===k||z.replacement===k)&&(
    z.replacement&&z.replacement!==z.k||
    ['replacement','venue_adaptation','not_found','absent','still_occupied'].includes(z.reason)
   ));
 if(a&&(a.programId!==p.id||a.gym!==gym||a.once||a.supplemental||a.isSharedWorkout||
       !Array.isArray(a.originalPlan)||!a.originalPlan.includes(k)||moved(a)))return null;
 const topics=new Set(), sourceDays=new Set();
 const positive=z=>z&&z.status==='complete'&&Number.isInteger(z.reps)&&z.reps>0&&z.reps<=50&&
   Number.isFinite(z.kg)&&z.kg>=0&&!z.durationSeconds&&['easy','normal'].includes(z.feel);
 const doseRange=s=>String(s||'').trim().replace(/\s*[-–]\s*/g,'–').toLowerCase();
 for(const h of rows(d.history)){
   if(!h||!Array.isArray(h.logs))continue;
   const when=h.end||h.start;
   if(!Number.isFinite(when)||when>now||when<now-120*86400000)continue;
   const logs=h.logs.filter(z=>z?.k===k);
   if(!logs.length){
     if(when>=now-28*86400000&&!h.once&&!h.supplemental&&!h.isSharedWorkout&&h.gym===gym&&
       h.logs.some(z=>E[z?.k]&&strideEquivalentFormat(k,z.k)&&positive(z)))
       topics.add('similar');
     continue;
   }
   if(when<now-28*86400000){topics.add('outdated');continue;}
   if(h.once||h.isSharedWorkout||h.supplemental){topics.add('outside');continue;}
   if(!h.gym||logs.some(z=>!z.gym)){topics.add('unknown');continue;}
   if(h.gym!==gym||logs.some(z=>z.gym!==gym)){topics.add('other');continue;}
   if(moved(h)){topics.add('substituted');continue;}
   if(rows(h.strideBonusOutsideKeys).includes(k)||!Array.isArray(h.originalPlan)||!h.originalPlan.includes(k)){
     topics.add(Array.isArray(h.originalPlan)?'added':'unknown');continue;
   }
   if(h.partial||h.shortened||h.feedback?.stopReason||strideHistoryHealthSignal(h)||
      rows(h.skipEvents).some(z=>z?.k===k)||rows(h.skips).includes(k)||
      logs.some(z=>z.status==='partial'||z.feel==='pain')){topics.add('partial');continue;}
   if(assisted&&logs.some(z=>z.loadKind!=='assistance')||
      !assisted&&logs.some(z=>z.loadKind&&z.loadKind!=='load')){
     topics.add('different-load');continue;
   }
   const prior=h.originalPrescription?.[k];
   if(!prior||!Number.isInteger(prior.sets)||!doseRange(prior.reps)||
      !Number.isInteger(prior.rest)||h.programId==null){
     topics.add('unknown');continue;
   }
   if(h.programId!==p.id||when<(Math.max(Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0))){
     topics.add('older-program');continue;
   }
   if(prior.sets!==dose.sets||doseRange(prior.reps)!==doseRange(dose.reps)||prior.rest!==dose.rest){
     topics.add('changed');continue;
   }
   if(logs.length>prior.sets){topics.add('added');continue;}
   if(logs.length!==prior.sets||new Set(logs.map(z=>z.setNumber)).size!==prior.sets||
      logs.some(z=>!Number.isInteger(z.setNumber)||z.setNumber<1||z.setNumber>prior.sets)){
     topics.add('partial');continue;
   }
   if(!['easy','normal'].includes(h.feedback?.difficulty)||!['medium','low'].includes(h.feedback?.fatigue)||!logs.every(positive)||!logs.every(z=>z.kg===logs[0].kg)){
     topics.add('uncertain');continue;
   }
   sourceDays.add(localDay(when));
 }
 const labels={
  other:'Une autre salle figure dans le Journal pour ce mouvement. Les kilos ne prouvent pas un repère équivalent ici.',
  substituted:'Ce mouvement apparaît dans une séance avec remplacement ou changement de lieu. Le poste identique n’est pas confirmé.',
  partial:'Les séries notées ici sont incomplètes ; elles ne suffisent pas à confirmer un repère comparable.',
  'different-load':assisted?'L’ancien relevé ne confirme pas une assistance. Plus d’assistance rend le mouvement plus facile.':
    'Le type de charge du relevé ne confirme pas une charge soulevée comparable.',
  'older-program':'Le relevé vient d’un autre programme ou d’avant le dernier changement d’objectif.',
  changed:'Le nombre de séries, les répétitions ou le repos de l’ancien relevé diffèrent.',
  added:'Le Journal contient un exercice ajouté ou des séries en plus, pas un passage complet à la dose actuelle.',
  outside:'Ce mouvement est noté hors de ce programme (ponctuelle, partagée ou supplémentaire).',
  unknown:'Le lieu, la dose ou le type de relevé manque dans l’historique ; aucun poste identique ne peut être confirmé.',
  uncertain:'Le ressenti ou les séries du relevé ne confirment pas un passage bien toléré à même charge.',
  outdated:'Le relevé est ancien. Il ne confirme pas un passage récent à la cible actuelle.',
  similar:'Un mouvement similaire est noté, mais il ne confirme ni cet exercice ni cet appareil.'
 };
 const code=Object.keys(labels).find(x=>topics.has(x));
 if(sourceDays.size){
  const count=sourceDays.size===1?'Un passage documenté':'Au moins deux passages documentés';
  return {code:'noted',message:count+' sur des jours distincts pour ce mouvement, dans cette salle. Le poste physique n’est pas confirmé.',other:code?labels[code]:''};
 }
 return code?{code,message:labels[code]}:null;
}
function strideHistoryProvenanceMarkup(p,k,dose){
 const note=strideHistoryProvenance(p,k,dose);
 if(!note)return '';
 const assistance=['assistpull','assistdip'].includes(k);
 const target=Number.isInteger(dose?.sets)&&dose.sets>0&&dose.reps
   ?dose.sets+' × '+dose.reps+(Number.isInteger(dose.rest)?' · repos '+dose.rest+' s':''):'Voir la dose de la séance';
 return '<div data-stride-history-source="'+note.code+'" style="display:grid;gap:.15rem;margin:.35rem 0">'+
  '<small><b>Cible Coach :</b> '+esc(target)+'</small>'+
  '<small><b>Journal :</b> '+esc(note.message)+(note.other?' '+esc(note.other):'')+
  (assistance?' L’assistance est un contrepoids, pas une charge soulevée.':'')+'</small>'+
  '<small><b>En séance :</b> valide '+(assistance?'l’assistance':'la charge')+' et les répétitions réellement effectuées.</small></div>';
}
