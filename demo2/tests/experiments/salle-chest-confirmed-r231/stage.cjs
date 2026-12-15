'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [, , src, dest]=process.argv;
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/'))
 throw Error('Run only against a copy under candidate/');
let html=fs.readFileSync(src,'utf8');
if(crypto.createHash('sha256').update(html).digest('hex')!=='b4a6427a48ab41a40e5a48864461c7470f4da6431c06eeea42caaf3adb623236')throw Error('Use exactly r231');
const impl=fs.readFileSync(path.join(__dirname,'chest-confirmed-incline.js'),'utf8');
const replace=(before,after)=>{if(html.split(before).length!==2)throw Error('Missing/ambiguous stage hook '+before);html=html.replace(before,after);};
replace('function strideTwoSessionGluteBalance(',impl+'\nfunction strideTwoSessionGluteBalance(');
replace("return strideIntroCandidate(p)?strideGymIntro.key:strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?'full-paired':'';","return strideConfirmedChestGymContext(p,Date.now())?STRIDE_CHEST_GYM_FALLBACK:strideIntroCandidate(p)?strideGymIntro.key:strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?'full-paired':'';");
replace("['balanced-five','full-paired',strideGymIntro?.key].includes(strategyAtLaunch)","['balanced-five','full-paired',strideGymIntro?.key,STRIDE_CHEST_GYM_FALLBACK].includes(strategyAtLaunch)");
replace('for(const row of strideGlutesAlternative||strideLowerRows){',"const strideChestConfirmed=strideConfirmedInclineFallback(p,kind,mins,now,opts,factor,tired,ext,ready,event,strideLowerRows,pool,allocateStrideLower);\nif(strideChestConfirmed)warnings.push(\"La presse horizontale est déclarée absente ici. Pour garder le travail des pectoraux, le Coach prévoit le développé incliné guidé confirmé dans cette salle, sans ajout de séries ni reprise de charge d’un autre poste.\");\nfor(const row of strideChestConfirmed||strideGlutesAlternative||strideLowerRows){");
fs.writeFileSync(dest,html);
