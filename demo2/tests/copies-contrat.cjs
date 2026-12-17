'use strict';
// Exercise the public screens against the actual profile store. No injected writer.
const assert=require('node:assert/strict'),fs=require('node:fs');
module.exports=async({p,ev,op,upload,plan,session,settle})=>{
 const disk=()=>ev("JSON.stringify([localStorage.getItem(profileKey),localStorage.getItem('onestride.manual.templates.v1:qb')])");
 const original=await disk(),prior=await ev('d.manualPlans');
 const file=async(selector,data)=>p.setInputFiles(selector,{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 const reject=async data=>{
  const msg=p.waitForEvent('dialog');await upload(data);
  assert.match((await msg).message(),/incompatible/);assert.equal(await disk(),original);
 };
 await reject({...plan,weeks:[[0]]});
 await reject({...plan,weeks:[[0],[2]]});
 await reject({...plan,history:[]});
 await reject({...session,kind:'stride-profiles-backup-v1'});
 // A library with a second local venue requires an explicit selection.
 await ev("gyms.QB={present:['row'],absent:['press']};void 0");
 await upload(plan);await p.selectOption('#copyGym','QB');await op('bind-room');
 await p.waitForSelector('#creations [role=alert]');
 await op('accept-copy');assert.equal(await disk(),original);
 await op('adapt-copy');await p.locator('[data-week="0"] [data-op=slot-edit]').click();
 await op('replace');await p.locator('#creations [type=submit]').click();await settle();
 await op('back');assert.equal(await disk(),original);assert.equal(await ev('d.gym'),'QA');
 await ev('gyms.QB.archived=true;void 0');
 // If the latest selection is invalid, an older pending read cannot open an editor.
 await ev(`window.fileText=File.prototype.text;
 File.prototype.text=function(){File.prototype.text=fileText;return new Promise(resolve=>window.finishRead=()=>resolve(fileText.call(this)))};void 0`);
 await upload(session);await p.waitForFunction('!!window.finishRead');
 await reject({...session,health:[]});
 await ev('finishRead()');await p.waitForTimeout(100);
 assert.equal(await p.locator('#manualName').count(),0);assert.equal(await disk(),original);
 console.log('Choix de salle, matériel incompatible, alternative puis annulation, lecture tardive ignorée OK');
 const repeated={...plan,weeks:[[0],[0],[1]]};
 await upload(repeated);assert.equal(await p.locator('#copyWeeks li').count(),3);
 await op('adapt-copy');await op('back');assert.equal(await disk(),original);
 await upload(repeated);await p.fill('#load-0-0','12.5');await op('adapt-copy');
 await p.locator('[data-week="1"] [data-op=slot-edit]').click();
 await p.fill('[data-key=kg]','19');await p.locator('#creations [type=submit]').click();await settle();
 assert.equal(await disk(),original);
 await op('save-plan');const plans=await ev('d.manualPlans');
 assert.equal(plans.length,3);assert.deepEqual(plans.slice(0,2),prior);
 const added=plans[2];assert(added.received);assert.equal(added.version,1);
 assert.deepEqual(added.weeks.slice(0,2).map(([id])=>added.registry.models.find(m=>m.id===id).draft.exercises[0].series[0].kg),[12.5,19]);
 const get=async selector=>{
  const download=p.waitForEvent('download');await p.click(selector);
  return JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));
 };
 const outbound=await get('[data-op=copy][data-type=program][data-i="2"]');
 assert.deepEqual(outbound.weeks,[[0],[1],[2]]);
 assert.doesNotMatch(JSON.stringify(outbound),/kg|12\.5|19|history|date|owner|received|schedule|goal|phase|name|health/i);
 console.log('Copie v1 répétée, refus hors contrat, annulation, adaptation indépendante, réexport public expurgé OK');
 const before=await disk();
 await p.getByText('Sauvegarde privée',{exact:true}).click();
 const backup=await get('[data-op=private-save]');
 assert.equal(backup.items.length,1);assert.equal(backup.items[0].data.manualPlans.length,3);
 assert.equal(backup.items[0].data.manualLibrary.models.length,2);
 for(const invalid of [outbound,{...backup,items:[...backup.items,{name:'QA',data:{}}]}]){
  const msg=p.waitForEvent('dialog',{predicate:m=>m.type()==='alert'});
  await file('#privateFile',invalid);assert.match((await msg).message(),/incompatible/);
  await settle();assert.equal(await disk(),before);
 }
 const old=await ev('profiles.items');
 const done=p.waitForEvent('dialog',{predicate:m=>m.type()==='alert'});
 await file('#privateFile',backup);assert.match((await done).message(),/terminée/);
 await p.waitForSelector('#creations',{state:'detached'});
 const after=await ev('profiles');
 assert.equal(after.current,'qb');assert.deepEqual(after.items.qa,old.qa);assert.deepEqual(after.items.qb,old.qb);
 const ids=Object.keys(after.items).filter(k=>!old[k]);assert.equal(ids.length,1);
 const restored=after.items[ids[0]].data;
 assert.equal(restored.manualLibrary.owner,ids[0]);assert(restored.manualPlans.every(m=>m.registry.owner===ids[0]));
 assert.deepEqual(restored.manualLibrary.models,backup.items[0].data.manualLibrary.models);
 assert.deepEqual(restored.history,old.qb.data.history);assert.deepEqual(restored.program,old.qb.data.program);
 console.log('Contrat commun v1, refus croisé, lot privé partiellement invalide sans écriture, ajout atomique et propriétaires réaffectés OK');
};
