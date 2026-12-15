'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [, , src, dest]=process.argv;
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/'))
 throw Error('Run only against a copy under candidate/');
let html=fs.readFileSync(src,'utf8');
if(crypto.createHash('sha256').update(html).digest('hex')!=='44551bb4d66751fa5ac92506abe69edb7b15c60fbcc90633293396f5655f1be0')throw Error('Use exactly r232');
const impl=fs.readFileSync(path.join(__dirname,'hamstring-curl-absent.js'),'utf8');
const replace=(before,after)=>{if(html.split(before).length!==2)throw Error('Missing/ambiguous stage hook '+before);html=html.replace(before,after);};
replace('function strideTwoSessionGluteBalance(',impl+'\nfunction strideTwoSessionGluteBalance(');
replace('for(const row of strideGlutesAlternative||strideLowerRows){',"const strideHamMissing=strideMissingHamstringStation(p,kind,mins,now,opts,factor,tired,ext,ready,event,strideLowerRows,pool,allocateStrideLower);\nif(strideHamMissing)warnings.push(\"Les postes de leg curl sont déclarés absents. Le Coach garde ta presse à cuisses et reprend un mouvement de hanche que tu as déjà réalisé en salle pour travailler l’arrière des cuisses. Il ne remplace pas la flexion du genou.\");\nfor(const row of strideHamMissing?.rows||strideGlutesAlternative||strideLowerRows){");
fs.writeFileSync(dest,html);
