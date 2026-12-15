'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [, , src, dest]=process.argv;
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/'))
 throw Error('Run only against a copy under candidate/');
let html=fs.readFileSync(src,'utf8');
if(crypto.createHash('sha256').update(html).digest('hex')!=='fc623cf4822bb3f1694052dc0f20758d6fb6dfde88674be1d20a83feeb2af91a')throw Error('Use exactly r233');
const impl=fs.readFileSync(path.join(__dirname,'goblet-stage-complement.js'),'utf8');
const replace=(before,after)=>{if(html.split(before).length!==2)throw Error('Missing/ambiguous stage hook '+before);html=html.replace(before,after);};
replace('function strideTwoSessionGluteBalance(',impl+'\nfunction strideTwoSessionGluteBalance(');
replace('for(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideLowerRows){',"const strideSquatStage=!strideBeginnerComplement&&!strideChestConfirmed&&!strideGlutesAlternative?strideSquatStageComplement(p,kind,mins,now,opts,factor,tired,ext,ready,event,strideLowerRows,pool,allocateStrideLower):null;\nif(strideSquatStage)warnings.push(\"Cette phase garde ta presse à cuisses comme repère et ajoute le goblet squat que tu connais à la place de l’extension de jambes, sans augmenter la durée ni les séries.\");\nfor(const row of strideSquatStage||strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideLowerRows){");
fs.writeFileSync(dest,html);
