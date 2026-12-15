/* Zones travaillées · STRIDE Démo. Ne pas substituer un autre avatar ni deviner une phase. */
const strideZoneThemeSlug=Object.freeze({green:'emerald',purple:'amethyst',blue:'sapphire',pink:'rose',yellow:'gold',orange:'amber',red:'ruby',obsidienne:'obsidian',opale:'opal',spectrolite:'spectrolite'});
const strideZoneLabels=Object.freeze({chest:'Pectoraux',shoulders:'Épaules',frontArm:'Avant du bras',forearms:'Avant-bras',trunk:'Abdominaux',sideTrunk:'Obliques',frontThigh:'Quadriceps',innerThigh:'Intérieur de cuisse',frontShin:'Avant du tibia',rearShoulders:'Arrière des épaules',backArm:'Triceps',upperBack:'Haut du dos',lats:'Dorsaux',lowBack:'Lombaires',glutes:'Grand fessier',outerHip:'Côté de la hanche',backThigh:'Ischio-jambiers',calves:'Mollets'});
let strideZoneMaskCount=0;
/* Each listed mode is an explicit canonical option in the current exercise recipe, not a carousel index. */
const strideZoneModes=Object.freeze({
 cardio:[['bike','Vélo assis'],['ergellip','Elliptique']],
 strideWarm:[['strideWarm-1','Marche sur place'],['strideWarm-2','Cercles de bras'],['strideWarm-3','Mobilité des chevilles']],
 strideCool:[['strideCool-1','Marche lente'],['strideCool-2','Mobilité des épaules'],['strideCool-3','Mobilité des chevilles']],
 strideCoord:[['strideCoord-1','Marche sur place'],['strideCoord-2','Pas latéraux, bras levés']],
 strideCircuit:[['strideCircuit-1','Squats sans charge'],['strideCircuit-2','Pompes au mur'],['strideCircuit-3','Pas de patineur']],
 strideCorePlay:[['strideCorePlay-1','Pont fessier'],['strideCorePlay-2','Bird dog'],['strideCorePlay-3','Appui mains et genoux']]
});
const strideZoneEmpty=Object.freeze({principales:[],secondaires:[]});
const strideZoneNeutralReason=Object.freeze({mobilityHip:'Mobilité de hanche · flexion et extension',strideDance:'Danse libre · les zones varient avec les pas',strideBalance:'Équilibre · zones variables selon l’appui','strideCorePlay-3':'Appui mains et genoux · pas de zone isolée'});
function strideZoneScheduledPhase(key,a,now=Date.now()){
 const t=a?.cardioTimer;
 // Exactly the authored interval recipe: 3 x (30 s drill + 30 s recovery), at most 2 rounds.
 // A shortened/custom duration does not have a known prescription for individual phases.
 if(key!=='strideCircuit'||!a||a.partial||a.rest>now||a.plan?.[a.i]!==key||!t||t.k!==key||t.index!==a.i||!Number.isFinite(t.start)||t.end-t.start!==360000||now<t.start||now>=t.end)return null;
 const n=Math.floor((now-t.start)/30000);
 return n%2 ? {key:'',label:'Récupération prévue'} : {key:strideZoneModes[key][Math.floor(n/2)%3][0],label:strideZoneModes[key][Math.floor(n/2)%3][1]};
}
function strideZoneSelection(key,{preview,now=Date.now()}={}){
 const cfg=window.STRIDE_DEMO_MUSCLE_ZONES;
 if(!cfg||typeof d==='undefined')return null;
 const modes=Object.hasOwn(strideZoneModes,key)?strideZoneModes[key]:null;
 const exercise=Object.hasOwn(cfg.exercises,key)?cfg.exercises[key]:null;
 const isVideo=String(key).startsWith('strideVid_')&&Boolean(d.active?.videoMeta?.[key]);
 if(!exercise&&!isVideo)return null;
 const theme=strideTheme(d?.theme),slug=strideZoneThemeSlug[theme],sex=stridePowerCharacter(theme,d?.powerCharacter);
 const id=slug+'-'+(sex==='female'?'f':'h'),avatar=cfg.avatars[id];
 if(!avatar)return null;
 const validPreview=modes?.find(([k])=>k===preview);
 const timed=validPreview?null:strideZoneScheduledPhase(key,d.active,now);
 const phase=validPreview?.[0]??timed?.key??null;
 const entry=modes?(phase?cfg.exercises[phase]:strideZoneEmpty):exercise||strideZoneEmpty;
 if(!entry||![...entry.principales,...entry.secondaires].every(z=>Object.hasOwn(avatar.masks[0],z)||Object.hasOwn(avatar.masks[1],z)))return null;
 const label=validPreview?'Aperçu · '+validPreview[1]:timed?'Phase prévue · '+timed.label:isVideo?'Vidéo : zones non vérifiées':modes?'Choisir le mouvement dans l’aperçu':!entry.principales.length?(strideZoneNeutralReason[key]||'Pas de zone principale indiquée'):'';
 return {id,avatar,key,entry,phase,modes,label,isVideo};
}
function strideZonePanel(data){
 return data?'<div class="stride-bike-pilot-fixed" data-stride-zone-inline="'+esc(data.key)+'" data-stride-zone-state="'+esc(data.label)+'">'+strideBikePilotSide(data,false)+strideBikePilotSide(data,true)+'</div>':'';
}
function strideSyncTimedZonePhase(now){
 const panel=document.querySelector('.routevisual [data-stride-zone-inline="strideCircuit"]');
 if(!panel)return;
 const data=strideZoneSelection('strideCircuit',{now});
 if(!data||panel.dataset.strideZoneState===data.label)return;
 // Keep the side buttons themselves and the gallery independent: no scroll, no focus loss.
 const sides=[...panel.querySelectorAll('button')];
 for(let i=0;i<sides.length;i++){
  const side=sides[i],back=Boolean(i);
  if(!side.isConnected)continue;
  side.querySelector('svg')?.remove();
  side.insertAdjacentHTML('afterbegin',strideZoneMarkup(data,back));
  side.setAttribute('aria-label',(back?'Dos':'Face')+' : '+strideZoneCaption(data,back)+' ; agrandir les zones');
 }
 panel.dataset.strideZoneState=data.label;
 const indicator=panel.closest('.stride-character-exercise')?.querySelector('[data-stride-zone-indicator]');
 if(indicator)indicator.textContent=data.label;
}
function strideVideoNeutralZones(key){
 const data=strideZoneSelection(key);
 return data?'<div class="stride-video-zone-neutral"><button type="button" class="stride-video-zone-open" data-zone-key="'+esc(key)+'" onclick="strideOpenBikePilotZones(this)"><span>'+strideZoneMarkup(data,false)+strideZoneMarkup(data,true)+'</span><small>Silhouette · zones non vérifiées</small></button></div>':'';
}
function strideZoneCaption(data,back){
 const v=data.avatar.masks[+back],keys=[...data.entry.principales,...data.entry.secondaires].filter(x=>Object.hasOwn(v,x));
 return keys.map(k=>strideZoneLabels[k]).join(', ')||'Aucune zone mise en évidence';
}
function strideZoneMarkup(data,back){
 const side=+back,{avatar,id,entry}=data,paths=avatar.masks[side],mask='stride-demo-zone-'+(++strideZoneMaskCount);
 const brightness=avatar.brightness?' style="filter:brightness('+avatar.brightness+')'+(avatar.contrast?' contrast('+avatar.contrast+')':'')+'"':'';
 const image='<image href="./stride-zone-art-v1/'+id+'.webp" x="-'+avatar.crop[side]+'" width="1000" height="500"';
 const color=avatar.gradient?'url(#'+mask+'-prism)':avatar.color;
 const grad=avatar.gradient?'<linearGradient id="'+mask+'-prism" x2="65%" y2="100%"><stop stop-color="#70d7f0"/><stop offset=".25" stop-color="#8cacf9"/><stop offset=".5" stop-color="#c19af5"/><stop offset=".75" stop-color="#e58cc4"/><stop offset="1" stop-color="#efb66d"/></linearGradient>':'';
 const make=(key,kind)=>{
  if(!Object.hasOwn(paths,key))return '';
  const part=paths[key];
  const shape=Array.isArray(part)?part.map(p=>'<path d="'+p+'"/>').join(''):'<path d="'+part+'"/><path d="'+part+'" transform="translate(205 0) scale(-1 1)"/>';
  const strength=kind==='primary'?avatar.strength[side]:avatar.strength[side]*.75;
  const outline=avatar.outline?' stroke="'+avatar.outline+'" stroke-opacity="'+(kind==='primary'?'.68':'.42')+'" stroke-width="2.2" stroke-linejoin="round"':'';
  return '<g data-zone="'+key+'" data-kind="'+kind+'" fill-opacity="'+strength+'"'+outline+'>'+shape+'</g>';
 };
 return '<svg class="stride-bike-pilot-art" aria-hidden="true" viewBox="0 0 205 500"><defs>'+grad+'<mask id="'+mask+'" x="0" y="0" width="205" height="500" maskUnits="userSpaceOnUse" style="mask-type:alpha">'+image+'/></mask></defs>'+image+brightness+'/><g mask="url(#'+mask+')" fill="'+color+'">'+entry.secondaires.map(k=>make(k,'secondary')).join('')+entry.principales.map(k=>make(k,'primary')).join('')+'</g></svg>';
}
