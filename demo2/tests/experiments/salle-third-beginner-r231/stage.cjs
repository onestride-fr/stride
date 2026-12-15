'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [, , src, dest]=process.argv;
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/'))
 throw Error('Run only against a copy under candidate/');
let html=fs.readFileSync(src,'utf8');
if(!['bc62332b4d0ba3b1edcd9c07a91c97afca15bce978742d2ba370e1c6e01bd99c','44551bb4d66751fa5ac92506abe69edb7b15c60fbcc90633293396f5655f1be0','8a8c27da495ac24533f3b43f04f8e323e78d33bd51925668ba7a86f0f6e29334','b4a6427a48ab41a40e5a48864461c7470f4da6431c06eeea42caaf3adb623236'].includes(crypto.createHash('sha256').update(html).digest('hex')))throw Error('Use exact r231 or r232 raw source or exact public build');
const impl=fs.readFileSync(path.join(__dirname,'beginner-third-a.js'),'utf8');
const chest=fs.readFileSync(path.join(__dirname,'chest-confirmed-incline.js'),'utf8');
const replace=(before,after)=>{if(html.split(before).length!==2)throw Error('Missing/ambiguous stage hook '+before);html=html.replace(before,after);};
replace('function strideTwoSessionGluteBalance(',impl+'\n'+chest+'\nfunction strideTwoSessionGluteBalance(');
replace("return strideIntroCandidate(p)?strideGymIntro.key:strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?'full-paired':'';","return strideBeginnerWeekComplementScope(p,Date.now())?STRIDE_BEGINNER_WEEK_COMPLEMENT:strideConfirmedChestGymContext(p,Date.now())?STRIDE_CHEST_GYM_FALLBACK:strideIntroCandidate(p)?strideGymIntro.key:strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?'full-paired':'';");
replace("['balanced-five','full-paired',strideGymIntro?.key].includes(strategyAtLaunch)","['balanced-five','full-paired',strideGymIntro?.key,STRIDE_BEGINNER_WEEK_COMPLEMENT,STRIDE_CHEST_GYM_FALLBACK].includes(strategyAtLaunch)");
replace('for(const row of strideGlutesAlternative||strideLowerRows){',"const strideBeginnerComplement=strideThirdAComplement(p,kind,mins,now,opts,factor,tired,ext,ready,event,strideLowerRows,pool,allocateStrideLower);\nif(strideBeginnerComplement)warnings.push(opts.futurePreview?\"Le travail des mollets est prévu si tes deux premières séances sont terminées et que le curl de la première a bien été fait. Le Coach vérifiera avant le lancement.\":\"Cette séance ajoute un mouvement pour les mollets à la place du curl déjà prévu sur la première, sans changer tes exercices repères ni ajouter de séries.\");\nconst strideChestConfirmed=strideConfirmedInclineFallback(p,kind,mins,now,opts,factor,tired,ext,ready,event,strideLowerRows,pool,allocateStrideLower);\nif(strideChestConfirmed)warnings.push(\"La presse horizontale est déclarée absente ici. Pour garder le travail des pectoraux, le Coach prévoit le développé incliné guidé confirmé dans cette salle, sans ajout de séries ni reprise de charge d’un autre poste.\");\nfor(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideLowerRows){");
const notePoint="+strideEquipmentPreviewNote(spec)+(spec.homeForecastDay?";
const noteMarkup=[ 
 "+(spec.valid?(spec.warnings||[]).filter(w=>w.startsWith('Le travail des mollets est prévu si')||w.startsWith('Cette séance ajoute un mouvement pour les mollets')||w.startsWith('La presse horizontale est déclarée absente ici.')).map(w=>'<p data-stride-week-complement>'+esc(w)+'</p>').join(''):'')",
 notePoint
].join('');
replace(notePoint,noteMarkup);
fs.writeFileSync(dest,html);
