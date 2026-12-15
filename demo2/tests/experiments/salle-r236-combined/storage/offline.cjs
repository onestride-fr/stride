'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(process.argv[2]||'/tmp/azura-release/pages-before');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'), pilot=fs.readFileSync(path.join(root,'backup-google.js'),'utf8');
const core=require(path.join(root,'backup-core.js'));
const version=fs.readFileSync(path.join(root,'BUILD_REVISION'),'utf8').trim();
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const noPilotLoads=[...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(m=>m[1]).filter(x=>/backup-(?:core|google|preview|ui)/.test(x));
assert.deepEqual(noPilotLoads,[],'Document does load one of the tested pilot scripts');
const now=Date.UTC(2026,11,18,18,45), origin='Salle fictive origine', destination='Salle fictive reprise';
const marker='lying-curl-v1';
const dose={sets:3,reps:'10–15',rest:90,minutes:9,intensity:'Charge maîtrisée',strideConfirmedVenueVariant:marker,strideVariantVenueReset:true};
const logged={k:'lyingham',status:'complete',feel:'normal',setNumber:1,reps:10,kg:17,date:now-60000,gym:origin};
const profile={name:'Profil fictif',data:{birthDate:'1988-01-01',level:'regular',gym:origin,strideGymConfirmed:true,history:[],settings:{},health:[],photos:[],active:{
 start:now-15*60000,plan:['lyingham','hip','calf'],originalPlan:['lyingham','hip','calf'],i:0,s:1,gym:origin,originalGym:origin,skips:[],sets:3,coachRevision:126,
 originalPrescription:{lyingham:dose},prescription:{lyingham:dose},logs:[logged],programId:'fixture',sessionNumber:4
}}};
const late=structuredClone(profile.data.active);late.closureKind='interrupted';late.partial=true;late.stoppedAt=now-30000;late.end=now-30000;
const withPartial=structuredClone(profile);withPartial.data.history.push(late);
function span(source,start,end){
 const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
 assert(a>=0&&b>a,'Expected exact source boundaries: '+start);
 return source.slice(a,b);
}
function memoryStorage(initial={},fail=null){
 const values=new Map(Object.entries(initial));return {
  getItem:k=>values.has(k)?values.get(k):null,
  setItem(k,v){if(fail?.(k,v))throw Object.assign(Error('offline synthetic quota reject'),{name:'QuotaExceededError'});values.set(k,String(v));},
  removeItem:k=>values.delete(k),dump:()=>Object.fromEntries(values)
 };
}
async function run(){
 const migrations=vm.runInNewContext(span(html,'const strideStorageKey=','function strideBackupKindAllowed')+';({migrate:strideMigrateStorage,to:strideStorageKey,from:legacyStorageKey});');
 const full=JSON.stringify({current:'fixture',items:{fixture:withPartial}});
 const legacy=migrations.from+'-profiles',modern=migrations.to+'-profiles',oldFlat=JSON.stringify(profile.data);
 const normal=memoryStorage({[legacy]:full,[migrations.from]:oldFlat});
 assert.equal(migrations.migrate(normal),migrations.to);
 assert.equal(normal.getItem(modern),full);
 assert.equal(normal.getItem(migrations.to),oldFlat);
 assert.equal(JSON.parse(normal.getItem(modern)).items.fixture.data.history[0].originalPrescription.lyingham.strideConfirmedVenueVariant,marker);
 assert.equal(JSON.parse(normal.getItem(migrations.to)).active.prescription.lyingham.strideVariantVenueReset,true);
 const after=normal.dump();assert.equal(migrations.migrate(normal),migrations.to);assert.deepEqual(normal.dump(),after);
 const conflict=memoryStorage({[legacy]:full,[modern]:'{"items":{}}'});migrations.migrate(conflict);
 assert.equal(conflict.getItem(modern),'{"items":{}}');assert.equal(conflict.getItem(legacy),full);
 const limited=memoryStorage({[legacy]:full,[migrations.from]:oldFlat},k=>k===modern);
 assert.equal(migrations.migrate(limited),migrations.from);
 assert.equal(limited.getItem(migrations.to),null);assert.equal(limited.getItem(legacy),full);

 const plain=core.snapshot(withPartial,now);
 assert.equal(plain.data.strideBackupRecovery.state.originalPrescription.lyingham.strideConfirmedVenueVariant,undefined);
 assert.equal(plain.data.strideBackupRecovery.state.prescription.lyingham.strideVariantVenueReset,undefined);
 assert.equal(plain.data.strideBackupRecovery.state.logs[0].kg,17);
 assert.equal(plain.data.history[0].originalPrescription,undefined);
 assert.equal(plain.data.history[0].closureKind,undefined);
 assert.equal(plain.data.history[0].logs[0].kg,17);
 const restored=core.restore(plain);
 assert.equal(restored.data.active,null,'Restore must park the draft');
 const fromDraft=core.unpackWorkout(restored.data.strideBackupRecovery,now+60000);
 assert.equal(fromDraft.prescription.lyingham.strideConfirmedVenueVariant,undefined);
 assert.equal(fromDraft.s,1);assert.equal(fromDraft.gym,origin);assert.equal(fromDraft.logs[0].kg,17);
 let sends=0;
 const rpc=core.client({base:'https://synthetic.invalid',key:'not-a-key',fetcher:async(url,request)=>{
  assert.equal(new URL(url).hostname,'synthetic.invalid');
  assert.equal(request.method,'PATCH');
  sends++;
  const b=JSON.parse(request.body);
  assert.equal(b.snapshot.data.strideBackupRecovery.state.prescription.lyingham.strideConfirmedVenueVariant,undefined);
  assert.equal(b.snapshot.data.strideBackupRecovery.state.logs[0].kg,17);
  return {ok:true,json:async()=>[{profile_id:'10101010-1010-4010-8010-101010101010',revision:4}]};
 }});
 await rpc.write('10101010-1010-4010-8010-101010101010',withPartial,3,'not-a-token');
 assert.equal(sends,1);

 const d=restored.data;
 d.gym=destination; // native gym selection is permitted while a cloud draft is parked
 let prompt='',saved=0,onPage='';
 const pick=span(html,'function strideIsMemorySet(z,k)','// A missing dosage in the history')
 +span(html,'function strideDosePerSide(dose)','function strideRepsForDisplay')
 +span(html,'function strideStationMemoryVenue(a,k)','function strideOtherStationRecallMarkup')
 +span(html,'function stridePrefillWorkSet(a,k)','function stridePrefillLastSet');
 const activate=span(pilot,' function resumeWorkout(id=profiles.current)',' async function startPassword');
 const ctx={
   console,d,core,profiles:{current:'fixture'},
   coachScreenAllows:()=>true,readinessState:()=>({level:'normal'}),safeAvailable:k=>['lyingham','hip','calf'].includes(k),
   strideIsAssistanceEntry:()=>false,strideSetMemory:()=>null,gymName:()=>destination,
   confirm:x=>{prompt=x;return true;},document:{getElementById:()=>null},save:()=>{saved++},show:p=>{onPage=p}
 };
 vm.runInNewContext(activate+pick+';resumeWorkout();',ctx);
 assert.equal(saved,1);assert.equal(onPage,'train');assert.equal(d.active.gym,origin);assert.equal(d.gym,destination);
 assert.equal(d.active.prescription.lyingham.strideConfirmedVenueVariant,undefined);
 assert.equal(d.active.plan[d.active.i],'lyingham');
 const recalled=vm.runInNewContext(pick+';stridePrefillWorkSet(d.active,d.active.plan[d.active.i]).kg;',ctx);
 assert.equal(recalled,17);
 assert(!/équipment|matériel|charge/i.test(prompt));
 console.log(JSON.stringify({version,htmlSha256:hash(html),backupCoreSha256:hash(fs.readFileSync(path.join(root,'backup-core.js'))),pilotSha256:hash(pilot),ordinaryDocPilotLoads:noPilotLoads,
 migrations:{exactLegacyCopy:true,idempotent:true,existingModernPreserved:true,simulatedQuotaFallbackRestoredLegacy:true,activeResetPreserved:true,historicalMarkerPreserved:true},
 dormantPilot:{activatedByPublicDemo:false,transport:'mock only',writes:sends,
 markerSurvivesActive:false,resetSurvivesActive:false,historyPrescriptionSurvives:false,historyClosureSurvives:false,logRetains17:true,
 exactResumeBody:'executed with DOM/inventory stubs',restoredDose:d.active.prescription.lyingham,selectedGym:d.gym,reportedActiveGym:d.active.gym,actualPrefill:recalled,prompt}},null,2));
}
run().catch(e=>{console.error(e);process.exitCode=1;});

