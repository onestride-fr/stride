'use strict';
// Audit committed evidence only. A passing audit never changes admission.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const rows=f=>fs.readFileSync(path.join(__dirname,f),'utf8').trim().split('\n').map(s=>JSON.parse(s));
const log=rows('chromium.jsonl'),contract=log.find(x=>x.contract);
assert.equal(log.at(-1).admission,'HOLD');
assert.equal(log[0].html,'545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe');
assert.equal(contract.contract,'f3d5c67078747ceb110912ec2d200b033b0566e5');
assert.equal(contract.decoderSHA256,'2fd5324eb83bd8bdd92c9d13bce1c4c0bfb9e3e26de8b013bfc92ea5fcef5495');
assert.equal(contract.race.filter(x=>x==='CONFLICT').length,1);
assert(contract.decoderRoundTrip&&contract.exactProfilesExceptFavoriteAndExtra&&contract.replayWithoutWrite);
assert.deepEqual(log.filter(x=>x.offlineShell).map(x=>x.offlineShell),[1,4,4,6,4,6,4,5,6].map(n=>[n,n,false,false]));
for(const reason of ['OWNER','ATTEMPT','CONFLICT','STALE_JS','LEGACY_CONFLICT','SOURCE_CHANGED','JOURNAL_DIVERGED','OWNER_DIVERGED','LIBRARY_DIVERGED'])
 assert(log.some(x=>x.rejected===reason),reason);
assert(log.some(x=>x.abort==='ConstraintError'&&x.unchanged&&x.restPreserved));
assert(log.some(x=>x.injectedRefusal==='QuotaExceededError'&&x.emptyHead&&x.legacyUnchanged));
assert(log.some(x=>x.malformedRejected===13));
assert.equal(log.filter(x=>x.verifiedAfterFallback).length,3);
for(const [name,activeLogs,activeJournal] of [['rest',0,2],['bonus',null,3],['pair',12,2]]){
 const x=log.find(r=>r.name===name);
 assert(x.previousJournalIntact&&x.unchangedAfterLegacyWrite&&x.readOnly);
 assert.equal(x.activeLogs,activeLogs);
 assert.equal(x.activeJournal,activeJournal);
 if(name!=='pair')assert.equal(x.neighbor,'unchanged');
}
assert.deepEqual(log.find(x=>x.pair).pair,[['dbshoulder','A',1,8],['hammercurl','B',1,6]]);
assert.deepEqual(rows('manual.jsonl')[0],{manualShell:[4,5,6],result:[['A',8],['B',6]],admission:'HOLD'});
const git=(...args)=>execFileSync('git',args,{cwd:__dirname,encoding:'utf8'}).trim();
assert.equal(git('rev-parse','HEAD:demo2'),git('rev-parse','b78ebd8060009a8d0b4c5883541e8609816643f7:demo2'));
console.log('QA only · 9 offline transitions · Codex 2 decoder · 3 legacy incidents · HOLD');
