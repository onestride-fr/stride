'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8'),js=fs.readFileSync(path.resolve(root,'stride-gym-expansion.js'),'utf8');
assert.equal((html.match(/strideInstallGymBarbellHinge\(\)/g)||[]).length,1);
assert.doesNotMatch(html,/strideInstallGymExpansion\(\);/);
const d={level:'advanced'},E={},movementPatterns={},techniqueGuides={},equipmentDeps={},gyms={test:{absent:[]}};
let age=36,home=false,media=true,present=['rdl'],bar=true,blocked=[];
const c={d,E,movementPatterns,techniqueGuides,equipmentDeps,gyms,
 available:k=>k==='kbdead',equivalents:()=>['rdl','kbdead'],gymName:()=> 'test',
 strideAvatarAtlasEntry:()=>media?{images:[1,2]}:undefined,
 strideAtHome:()=>home,strideJunior:()=>age!==null&&age<18,strideAge:()=>age,
 equipmentAvailable:()=>bar,exercisePresent:k=>present.includes(k),safeAvailable:k=>!blocked.includes(k)&&c.available(k)};
vm.runInNewContext(js,c);
media=false;c.strideInstallGymBarbellHinge();assert.deepEqual(E,{});
media=true;c.strideInstallGymBarbellHinge();assert.deepEqual(Object.keys(E),['rdl']);
assert.equal(movementPatterns.rdl,'hinge');assert.deepEqual([...equipmentDeps.rdl],['barbell']);
const range=html.match(/function stridePPLTemplate\([\s\S]*?\n\}/)?.[0];assert(range);
const f=vm.runInNewContext(range+';stridePPLTemplate',c);
const plan=(level=d.level,focus='muscle',secondary=[])=>[...f('lowerSplit',secondary,level,focus)];
assert.deepEqual(plan().slice(0,5),['leg','ham','hip','calf','rdl']);
assert(!plan('regular').includes('rdl'));assert(!plan('advanced','muscle',['core']).includes('rdl'));assert(!plan('advanced','strength').includes('rdl'));assert(!plan('advanced','muscle',['glutes']).includes('rdl'));
present=['rdl','kbdead'];assert(plan().includes('kbdead'));assert(!plan().includes('rdl'));
present=['rdl'];blocked=['rdl'];assert(!plan().includes('rdl'));blocked=[];
bar=false;assert(!plan().includes('rdl'));bar=true;
gyms.test.absent=['rdl'];assert(!plan().includes('rdl'));gyms.test.absent=[];
d.excluded=['rdl'];assert(!plan().includes('rdl'));d.excluded=[];
home=true;assert(!plan().includes('rdl'));home=false;
age=null;assert(!plan().includes('rdl'));age=17;assert(!plan().includes('rdl'));age=36;
present=[];assert(!plan().includes('rdl'));assert.deepEqual([...c.equivalents('kbdead')],['kbdead']);
console.log('Coach PPL barre confirmée : 21 contrôles d’isolation, matériel, niveau et couverture.');
