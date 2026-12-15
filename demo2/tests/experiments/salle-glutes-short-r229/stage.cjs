'use strict';
const fs=require('node:fs'),path=require('node:path');
const [, , src, dest]=process.argv;
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/'))
 throw Error('Run only against a copy under candidate/');
let html=fs.readFileSync(src,'utf8');
if(!html.includes("const strideCoachRevision='0.3.123';"))throw Error('Use the verified Demo r229 source');
const impl=fs.readFileSync(path.join(__dirname,'glute-two.js'),'utf8'), mark='function coachPrescription(mins,p,now=Date.now(),opts={}){';
if(html.split(mark).length!==2)throw Error('Unexpected prescription anchor');
const start=html.indexOf('for(const row of strideSeriesBudget(p,pool,now,{counts,recent,factor',html.indexOf(mark)),end=html.indexOf('})){',start);
if(start<0||end<0)throw Error('Unknown allocator anchor');
const arg=html.slice(start+'for(const row of strideSeriesBudget(p,pool,now,'.length,end+1);
const patch='const strideGlutesArgs='+arg+';\nconst strideGlutesAllocate=order=>strideSeriesBudget(p,order,now,strideGlutesArgs);\nconst strideGlutesBase=strideGlutesAllocate(pool);\nconst strideGlutesAlternative=strideTwoSessionGluteBalance(p,kind,mins,now,opts,factor,tired,ext,ready,event,strideGlutesBase,pool,strideGlutesAllocate);\nif(strideGlutesAlternative)warnings.push("Le hip thrust reste ton repère. Sur cette deuxième séance, une presse à cuisses complète le travail des jambes quand la poussée du haut est déjà prévue ou réalisée sur la première.");\nfor(const row of strideGlutesAlternative||strideGlutesBase){';
html=(html.slice(0,start)+patch+html.slice(end+4)).replace(mark,impl+'\n'+mark);
fs.writeFileSync(dest,html);
