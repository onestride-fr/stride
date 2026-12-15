'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [, , src, dest]=process.argv;
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/'))
 throw Error('Run only against a copy under candidate/');
let html=fs.readFileSync(src,'utf8');
if(crypto.createHash('sha256').update(html).digest('hex')!=='aa2b523d44b2dbd81c89aa56a2a02c472583dd8dd7dec804df04fa921c234693')throw Error('Use exactly r230');
const impl=fs.readFileSync(path.join(__dirname,'beginner-third-a.js'),'utf8');
const replace=(before,after)=>{if(html.split(before).length!==2)throw Error('Missing/ambiguous stage hook '+before);html=html.replace(before,after);};
replace('function strideTwoSessionGluteBalance(',impl+'\nfunction strideTwoSessionGluteBalance(');
replace("return strideIntroCandidate(p)?strideGymIntro.key:strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?'full-paired':'';","return strideBeginnerWeekComplementScope(p,Date.now())?STRIDE_BEGINNER_WEEK_COMPLEMENT:strideIntroCandidate(p)?strideGymIntro.key:strideRecommendBalancedFive(p)?'balanced-five':strideRecommendFullPaired(p)?'full-paired':'';");
replace("['balanced-five','full-paired',strideGymIntro?.key].includes(strategyAtLaunch)","['balanced-five','full-paired',strideGymIntro?.key,STRIDE_BEGINNER_WEEK_COMPLEMENT].includes(strategyAtLaunch)");
replace('for(const row of strideGlutesAlternative||strideLowerRows){',"const strideBeginnerComplement=strideThirdAComplement(p,kind,mins,now,opts,factor,tired,ext,ready,event,strideLowerRows,pool,allocateStrideLower);\nif(strideBeginnerComplement)warnings.push(\"Cette séance ajoute un mouvement pour les mollets à la place du curl déjà prévu sur la première, sans changer tes exercices repères ni ajouter de séries.\");\nfor(const row of strideBeginnerComplement||strideGlutesAlternative||strideLowerRows){");
fs.writeFileSync(dest,html);
