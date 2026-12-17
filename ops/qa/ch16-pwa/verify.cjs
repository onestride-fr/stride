'use strict';
// Offline evidence audit. Exit 2 = reproduced blockers. Exit 1 = invalid evidence.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {refs}=require('./contract.cjs');
const dir=__dirname;
const git=(...args)=>execFileSync('git',args,{cwd:dir,encoding:'utf8'}).trim();
const read=f=>fs.readFileSync(path.join(dir,f),'utf8').trim();
const rows=f=>read(f).split('\n').map(s=>JSON.parse(s));
const tree=ref=>git('rev-parse',ref+':demo2');
assert.equal(tree('HEAD'),tree(refs.candidate));
assert.equal(tree(refs.main),'223da09c2ade566ad12cf4a301fc9bbbbc0beeea');
assert.equal(read('parcours-121894ca.jsonl'),git('show',refs.candidate+':ops/qa/coach-16-r264/natural.jsonl'));
const previous=rows('parcours-121894ca.jsonl').filter(x=>x.scenario);
assert.equal(previous.length,27);
assert(previous.every(x=>x.closed&&x.unique&&x.history===3&&x.advance===1-x.once));
for(const file of ['source.jsonl','demo.jsonl']){
 const log=rows(file);
 const [main,candidate]=log;
 assert.equal(main.ref,refs.main);
 assert.equal(candidate.ref,refs.candidate);
 if(file==='demo.jsonl')assert.equal(main.html,'545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe');
 assert.notEqual(main.worker,candidate.worker);
 assert.deepEqual(log.filter(x=>x.scenario).map(x=>x.scenario),['cut','rest','bonus','stale','write','clean']);
 const changes=log.filter(x=>x.controllerChanged);
 assert.equal(changes.length,12);
 for(const x of changes){
  assert.deepEqual(x.network,[false,false]);
  assert([main,candidate].some(v=>x.active===v.cache&&x.offlineDocument===v.html));
 }
 assert(log.some(x=>x.installFailed==='redundant'&&x.offlineFallback===main.html));
 assert(log.some(x=>x.retry&&x.identicalDraftAndHistory));
 assert.equal(log.filter(x=>x.sameDocument_controllerChange_reader_online).length,3);
 assert(log.some(x=>x.inserted&&x.interruptionResumed&&x.reset===0&&x.resurrected===1&&x.staleSetCount===4));
 assert(log.some(x=>x.bonus?.entriesClosed===3&&x.bonus.entriesAfter===2&&x.bonus.activeAgain));
 assert(log.some(x=>x.oldRestAfterB?.lost&&x.oldRestAfterB.b.side==='B'));
 assert(log.some(x=>x.afterLegacyWrite&&x.isB===false));
 assert(log.some(x=>x.sequence?.length===6));
 assert(log.some(x=>x.journalVisible&&x.entries===3));
 assert.equal(log.at(-1).admission,'HOLD');
 console.log(file,changes.length,'activations vérifiées, HOLD');
}
console.log('27 parcours hérités vérifiés, arbre Démo inchangé',tree('HEAD'));
process.exitCode=2;
