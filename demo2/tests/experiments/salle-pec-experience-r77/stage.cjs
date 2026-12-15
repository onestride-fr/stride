'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [, , src, dest]=process.argv;
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/'))
 throw Error('Run only against a copy under candidate/');
let html=fs.readFileSync(src,'utf8');
if(crypto.createHash('sha256').update(html).digest('hex')!=='56056010c3cb25d8cde9fb83c0ccd10105bdf588fb8611ffea06e88a1ff03c1b')throw Error('Use the exact isolated pectorals/r77 experiment');
const impl=fs.readFileSync(path.join(__dirname,'experience-ui.js'),'utf8');
const replace=(before,after)=>{if(html.split(before).length!==2)throw Error('Missing/ambiguous stage hook '+before);html=html.replace(before,after);};
replace('function stridePecMachineContext(p,now){',impl+'\nfunction stridePecMachineContext(p,now){');
replace("(d.level==='beginner'||d.level==='regular'&&['new','returning'].includes(d.strideResistanceExperience))","['beginner','regular'].includes(d.level)&&['new','returning'].includes(strideResistanceValue(d.strideResistanceExperience))");
replace("+strideOfficialSeriesField()+'<label>Photo de profil", "+strideOfficialSeriesField()+strideResistanceExperienceField()+'<label>Photo de profil");
const validator="if(!x||typeof x!=='object'||Array.isArray(x)||!Array.isArray(x.history)||!Array.isArray(x.health))throw Error('Données de profil invalides');";
replace(validator,validator+"\n if(Object.hasOwn(x,'strideResistanceExperience')&&strideResistanceValue(x.strideResistanceExperience)==='unknown'){const {strideResistanceExperience:ignored,...clean}=x;return clean}");
fs.writeFileSync(dest,html);
