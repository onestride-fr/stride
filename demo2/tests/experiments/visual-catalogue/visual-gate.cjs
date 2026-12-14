'use strict';
// Prototype for release-scoped illustrated exercise activation.
// Legacy keys are intentionally unaffected. No Lab/API reads at runtime.
const AVATARS=new Set(['emerald','amethyst','sapphire','rose','gold','amber','ruby','obsidian','opal','spectrolite'].flatMap(x=>[x+'-h',x+'-f']));
const THEMES=Object.freeze({
 green:'emerald',purple:'amethyst',blue:'sapphire',pink:'rose',yellow:'gold',
 orange:'amber',red:'ruby',obsidienne:'obsidian',opale:'opal',spectrolite:'spectrolite'
});
function avatarFor(theme,character){
 if(typeof theme!=='string'||!Object.hasOwn(THEMES,theme)||!['female','male'].includes(character))return null;
 return THEMES[theme]+(character==='female'?'-f':'-h');
}
const KEY=/^[a-zA-Z0-9][a-zA-Z0-9-]{0,59}$/;
const HEX=/^[a-f0-9]{64}$/;
const safeLocal=x=>typeof x==='string'&&/^exercise-avatar-assets\/[a-z0-9-]+\/[a-zA-Z0-9-]+-r[1-9][0-9]*\.webp$/.test(x);
const exactInt=(x,low,high)=>Number.isInteger(x)&&x>=low&&x<=high;
function visualsOf(row, avatar, key){
 if(!row||row.status!=='ok'||row.avatar!==avatar||row.exercise!==key||!exactInt(row.revision,1,100000))return null;
 const images=row.images;
 if(!Array.isArray(images)||!images.length||images.length>4)return null;
 const seen=new Set(), roles=new Set();
 for(const x of images){
  const suffix={primary:'',opposite:'-side-b',centre:'-centre',sideA:'-side-a'}[x?.role];
  const expectedPath='exercise-avatar-assets/'+avatar+'/'+key+suffix+'-r'+row.revision+'.webp';
  if(!x||!['primary','opposite','centre','sideA'].includes(x.role)||roles.has(x.role)||
     !safeLocal(x.path)||x.path!==expectedPath||seen.has(x.path)||
     !HEX.test(x.sha256||'')||
     !exactInt(x.height,300,4096)||!exactInt(x.columns,1,4)||x.width!==x.height*x.columns||
     (x.role!=='primary'&&x.columns!==1))return null;
  seen.add(x.path);roles.add(x.role);
 }
 if(!roles.has('primary')||(roles.has('centre')||roles.has('sideA'))&&!roles.has('opposite'))return null;
 if(roles.has('opposite')&&images.find(x=>x.role==='primary').columns<2)return null;
 return images;
}
function createGate({edition,build,legacy,candidates,manifest,inspect}={}){
 const old=new Set((Array.isArray(legacy)?legacy:[]).filter(x=>KEY.test(x)));
 const expected=new Map(), ready=new Map();
 let invalidConfig=false;
 for(const x of Array.isArray(candidates)?candidates:[]){
  if(!x||!KEY.test(x.exercise||'')||old.has(x.exercise)||expected.has(x.exercise)){invalidConfig=true;continue;}
  const revisions=new Map();
  if(x.revisions&&typeof x.revisions==='object'&&!Array.isArray(x.revisions)){
   for(const [a,rev] of Object.entries(x.revisions))if(AVATARS.has(a)&&exactInt(rev,1,100000))revisions.set(a,rev);
  }
  expected.set(x.exercise,{enabled:x.enabled===true,revisions});
 }
 if(!invalidConfig&&manifest?.edition===edition&&manifest?.build===build&&edition==='demo'&&
    typeof build==='string'&&/^r[1-9][0-9]*$/.test(build)&&typeof inspect==='function'){
  const byKey=new Map(), duplicate=new Set();
  for(const row of Array.isArray(manifest.approved)?manifest.approved:[]){
   const rule=expected.get(row?.exercise);
   if(!row||!AVATARS.has(row.avatar)||!rule?.enabled||rule.revisions.get(row.avatar)!==row.revision)continue;
   const pair=row.avatar+':'+row.exercise;
   if(byKey.has(pair)){duplicate.add(pair);continue;}byKey.set(pair,row);
  }
  for(const [pair,row] of byKey){
   if(duplicate.has(pair))continue;
   const images=visualsOf(row,row.avatar,row.exercise);
   if(!images)continue;
   let valid=true;
   for(const image of images){
    let shipped;try{shipped=inspect(image.path)}catch{}
    if(!shipped||shipped.sha256!==image.sha256||shipped.width!==image.width||shipped.height!==image.height){valid=false;break}
   }
   if(valid)ready.set(pair,Object.freeze(images.map(x=>Object.freeze({...x}))));
  }
 }
 function allow(key,{avatar,path,sportEligible}={}){
  if(!['preview','launch','substitute'].includes(path)||sportEligible!==true||!KEY.test(key||''))return false;
  return old.has(key)||(expected.get(key)?.enabled===true&&ready.has(avatar+':'+key));
 }
 function historic(state){return state;}
 return Object.freeze({allow,historic,assets:(avatar,key)=>ready.get(avatar+':'+key)??null});
}
module.exports={createGate,visualsOf,avatarFor,THEMES,AVATARS};
