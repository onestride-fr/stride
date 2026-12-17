const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),
 crypto=require('node:crypto'),zlib=require('node:zlib');
const source=process.env.QA_BUNDLE_BASE64?zlib.gunzipSync(Buffer.from(process.env.QA_BUNDLE_BASE64,'base64')):
 zlib.gunzipSync(fs.readFileSync(process.argv[2]));
const sha=crypto.createHash('sha256').update(source).digest('hex');
assert.equal(sha,'b22ff09e2c6799b766a359b52db3e1a4b65b12f4884c11faa48c0a8346c89a93');
const src=source.toString('utf8');
const range=(left,right)=>{const a=src.indexOf(left),b=src.indexOf(right,a+left.length);assert(a>=0&&b>a);return src.slice(a,b+1);};
const loader='const ve=(factory)=>()=>{const module={exports:{}};factory(module.exports,module);return module.exports};';
const snapshotCode=range('var In=ve(',');var Nn=ve(');
const transport=range('var Rn=ve(',');var In=ve(');
const syncStart=src.lastIndexOf('var ',src.indexOf('function Na('));
const syncEnd=src.indexOf('var qn=',syncStart);
assert(syncStart>0&&syncEnd>syncStart);
const syncCode=src.slice(syncStart,syncEnd);
const syncVar=/^var (\w+)=ve/.exec(syncCode)[1];
const context={TextEncoder,fetch(){throw Error('Network disabled for audit')},Date,Buffer};
const run=(code,exp)=>vm.runInNewContext(loader+code+';'+exp,{...context});
const engine=run(snapshotCode,'In()'), store=run(transport,'Rn()'), sync=run(syncCode,syncVar+'()');
const instrument=snapshotCode.replace('throw Error("La sauvegarde est trop volumineuse.")',
 'throw Object.assign(Error("La sauvegarde est trop volumineuse."),{bytes:Sa(JSON.stringify(l)).length})');
assert.notEqual(instrument,snapshotCode);
const meas=run(instrument,'In()');
const fixture=process.env.QA_FIXTURE?eval('('+process.env.QA_FIXTURE+')'):require('./fixture.cjs');
const now=Date.UTC(2026,0,1,18);
function bytes(e,p){try{return {accepted:true,bytes:Buffer.byteLength(JSON.stringify(e.snapshot(p,now)))}}catch(err){
 assert.match(err.message,/trop volumineuse/);return {accepted:false,bytes:err.bytes};
}}
(async()=>{
 const rb=fixture(6);rb.data.active.start=now-120000;rb.data.active.rest=now+45000;
 const full=engine.restore(engine.snapshot(rb,now));
 const basic=engine.restore(engine.snapshot({...rb,fullBackup:false},now));
 assert.deepEqual(JSON.parse(JSON.stringify(full.data.health)),rb.data.health);
 assert.equal(full.data.history[0].logs.find(x=>x.k==='assistpull').loadKind,'assistance');
 assert.equal(full.data.history[0].skipEvents[0].reason,'replacement');
 assert.equal(full.data.externalSports[0].id,'qa-activity');
 assert.equal(full.data.program.strideWeekdays.join(','),'1,3,5');
 assert.equal(full.data.strideResistanceExperience,undefined);
 assert.equal(full.data.stridePreferredWeekdays,undefined);
 assert.equal(full.data.active,null);
 assert.equal(full.data.strideBackupRecovery.restMs,45000);
 assert.equal(full.data.strideBackupRecovery.state.pendingSets.assistpull,2);
 assert.equal(full.data.strideBackupRecovery.state.prescription.press.cycleTarget,undefined);
 assert.equal(basic.data.history[0].logs.find(x=>x.k==='assistpull').loadKind,undefined);
 assert.equal(basic.data.history[0].logs[0].setNumber,undefined);
 assert.equal(basic.data.history[0].skipEvents,undefined);
 assert.equal(basic.data.history[0].feedback,undefined);
 assert.equal(basic.data.health.length,0);
 for(const out of [full,basic,engine.snapshot(rb,now),engine.snapshot({...rb,fullBackup:false},now)]){
  assert(!JSON.stringify(out).includes('data:image/'));assert(!JSON.stringify(out).includes('ZmFrZS1waG90by1maXh0dXJl'));
 }
 assert.throws(()=>engine.restore({format:'stride-official-1',name:rb.name,data:{...rb.data,history:'invalide'}}),/incompatible/);
 const boundary=fixture(0,0); boundary.data.goalText='é';
 const initial=bytes(engine,boundary).bytes; assert(initial<220000);
 boundary.data.goalText+='x'.repeat(220000-initial);
 assert.equal(bytes(engine,boundary).bytes,220000);
 boundary.data.goalText+='x';assert.throws(()=>engine.snapshot(boundary,now),/volumineuse/);
 assert.equal(bytes(meas,boundary).bytes,220001);
 const sizes={};
 for(const n of [0,24,52,104,156,312,468]){
  const p=fixture(n);sizes[n]={full:bytes(meas,p),basic:bytes(meas,{...p,fullBackup:false})};
 }
 let lo=0,hi=468;
 while(hi-lo>1){let m=Math.floor((lo+hi)/2);if(bytes(meas,fixture(m)).accepted)lo=m;else hi=m}
 const over=fixture(468), account='33333333-3333-4333-8333-333333333333';
 const session={user:{id:account},access_token:'test-fictif'};
 let calls=0;
 const remote=store.makeOfficialProfileStore({
  base:'https://vaosrcohhrootixqugoi.supabase.co',key:'sb_publishable_fictif',sample:p=>engine.snapshot(p,now),restore:engine.restore,
  fetcher:async()=>{calls++;throw Error('Mock network unreachable')}
 });
 await assert.rejects(remote.write(session,over,9),/volumineuse/);assert.equal(calls,0);
 await assert.rejects(remote.write(session,rb,9),/Mock network unreachable/);assert.equal(calls,1);
 const states=[], profile={...over,accountId:account,backupRevision:9};
 const syncFactory=sync.makeProfileSync;
 assert.equal(typeof syncFactory,'function');
 const profileApi={get:id=>id==='qa-linked'?profile:null,active:()=> 'qa-linked'};
 const offlineSync=syncFactory({getSession:async()=>session,profiles:profileApi,transport:remote,notify:(...x)=>states.push(x)});
 offlineSync.markKnown('qa-linked',account,9);
 await assert.rejects(offlineSync.push('qa-linked'),/volumineuse/);
 assert.equal(JSON.stringify(states),JSON.stringify([['qa-linked','not-saved']]));
 assert.equal(calls,1);
 assert.equal(profile.backupRevision,9);
 const good=fixture(6); Object.assign(good,{accountId:account,backupRevision:9});
 const transient=syncFactory({getSession:async()=>session,profiles:{...profileApi,get:()=>good},transport:remote,notify:(...x)=>states.push(x)});
 transient.markKnown('qa-linked',account,9);
 await assert.rejects(transient.push('qa-linked'),/Mock network unreachable/);
 assert.equal(JSON.stringify(states.at(-1)),JSON.stringify(['qa-linked','not-saved']));
 assert.equal(good.backupRevision,9);
 assert.equal(calls,2);
 if(process.argv[3]){
  const prep=fs.readFileSync(process.argv[3],'utf8');
  const start=prep.indexOf(' status(id,state){'),end=prep.indexOf(' emailReturn(title,line)',start);
  assert(start>=0&&end>start);
  const fn=prep.slice(start,end).trim().replace(/,$/,'');
  const node={textContent:'',attrs:{},setAttribute(k,v){this.attrs[k]=v},append(){}};
  const document={getElementById:()=>null,createElement:n=>n==='p'?node:{type:'',textContent:'',addEventListener(){}}};
  const ui=vm.runInNewContext('({'+fn+'})',{document,profiles:{current:'qa-linked',items:{'qa-linked':good}},app:{before(){}}});
  ui.status('qa-linked','not-saved');
  assert.match(node.textContent,/Sauvegarde non confirmée/);
  assert.equal(node.attrs.role,'status');
 }
 console.log(JSON.stringify({sha,limit:220000,sizes,fullLastAccepted:lo,fullFirstRejected:hi,fullRestored:full.data.history.length,
  status:'breakdown: full loses recent top-level preferences and active prescription extras; basic omits health/skipEvents/log load kind/sequence/feedback',
  photosExcluded:true,noFetchOnCap:true,mockedStatus:states.map(x=>x[1])},null,2));
})().catch(err=>{console.error(err);process.exitCode=1});
