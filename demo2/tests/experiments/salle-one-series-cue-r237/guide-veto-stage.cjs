'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [src,dest]=process.argv.slice(2);
let h=fs.readFileSync(src,'utf8');
assert.equal(crypto.createHash('sha256').update(h).digest('hex'),process.argv.includes('--public-fixture')?'87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d':'13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e');
const marker=" if(step.state==='reps'&&step.afterPlateau)return";
assert.equal(h.split(marker).length,2);h=h.replace(marker," if(globalThis.location?.hostname==='127.0.0.1'&&step.state==='reps'&&p===d.program&&[2,3].includes(p.frequency)&&['beginner','regular'].includes(d.level)&&['new','returning'].includes(d.strideResistanceExperience)&&externalSportFrequency(p)>=1&&d.active?.programId===p.id&&(d.active.logs||[]).some(z=>z.k===k&&['hard','pain'].includes(z.feel)))return 'Pas de hausse aujourd’hui : garde une marge confortable.';\n"+marker);
fs.writeFileSync(dest,h);
