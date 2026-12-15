'use strict';
const fs=require('node:fs'),path=require('node:path');
const [, , src, dest]=process.argv;
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/'))
 throw Error('Run only against a copy under candidate/');
let html=fs.readFileSync(src,'utf8');
if(require('node:crypto').createHash('sha256').update(html).digest('hex')!=='956732835a847c6314f739ca53d29cd82413252e5f935f550b5ade4654e4b6dc')throw Error('Use exact pinned rehearsal r77');
const impl=fs.readFileSync(path.join(__dirname,'pec-machine.js'),'utf8'), mark='function coachPrescription(mins,p,now=Date.now(),opts={}){';
if(html.split(mark).length!==2)throw Error('Unexpected prescription anchor');
const start=html.indexOf('for(const row of strideSeriesBudget(p,pool,now,{counts,recent,factor',html.indexOf(mark)),end=html.indexOf('})){',start);
if(start<0||end<0)throw Error('Unknown allocator anchor');
const arg=html.slice(start+'for(const row of strideSeriesBudget(p,pool,now,'.length,end+1);
const patch='const stridePecArgs='+arg+';\nconst stridePecAllocate=order=>strideSeriesBudget(p,order,now,stridePecArgs);\nconst stridePecBase=stridePecAllocate(pool);\nconst stridePecAlternative=stridePecMachineChange(p,kind,mins,now,opts,factor,tired,ext,ready,event,stridePecBase,pool,stridePecAllocate);\nif(stridePecAlternative)warnings.push("Pectoraux : développé incliné guidé sur cette séance. Le développé horizontal reste le repère de la première séance ; aucune charge ni série supplémentaire n’est imposée.");\nfor(const row of stridePecAlternative||stridePecBase){';
html=(html.slice(0,start)+patch+html.slice(end+4)).replace(mark,impl+'\n'+mark);
const withOnce=(before,after)=>{if(html.split(before).length!==2)throw Error('Invalid marker anchor');html=html.replace(before,after);};
withOnce("if(strideRecommendBalancedFive(p))return 'balanced-five';","if(stridePecMachineContext(p,Date.now()))return STRIDE_PEC_MACHINE_WEEK;\n if(strideRecommendBalancedFive(p))return 'balanced-five';");
withOnce("['balanced-five','full-paired','full-paired-foundation','full-paired-foundation-outside'].includes(strategyAtLaunch)","['balanced-five','full-paired','full-paired-foundation','full-paired-foundation-outside',STRIDE_PEC_MACHINE_WEEK].includes(strategyAtLaunch)");
fs.writeFileSync(dest,html);
