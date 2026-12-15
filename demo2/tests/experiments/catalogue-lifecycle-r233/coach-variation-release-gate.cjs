'use strict';
// Run against a full staged Demo, not on production and not against real profiles.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {spawnSync}=require('node:child_process');
const {createHash}=require('node:crypto');
const site=path.resolve(process.argv[2]||'.');
const expected=process.argv[3];
const file=p=>path.join(site,p);
const sha=createHash('sha256').update(fs.readFileSync(file('index.html'))).digest('hex');
if(expected)assert.equal(sha,expected,'Wrong exact HTML under test');
const sequence=[
  ['media','coach-approved-art'],['replacement','coach-equivalence'],
  ['ppl eligibility','coach-ppl-gaps'],['ppl coverage','coach-ppl-coverage'],
  ['optional closure','coach-complementary-phase'],
  ['lower anchors','coach-lower-emphases'],['upper anchors','coach-upper-strategy'],
  ['target and time barriers','coach-gym-target-week'],
  ['house is isolated','coach-home-lunge'],
  ['resistance experience','coach-resistance-experience'],
  ['duration including sides','coach-time'],['limitations','coach-health-conditional'],
  ['history continuity','coach-progression-attempt'],['weekly work','coach-volume']
];
const suites=sequence.map(([gate,base])=>{
  const script=file('tests/'+base+'.cjs');
  const result=spawnSync(process.execPath,[script,site],{
    cwd:site,encoding:'utf8',timeout:30000,maxBuffer:1024*1024,
    env:{...process.env}
  });
  const clean=(result.stdout||'').trim();
  return {gate,suite:base,passed:result.status===0&&!result.error,proof:clean.split(/\r?\n/).slice(-1)[0]||null,...(result.status!==0?{diagnostic:(result.stderr||String(result.error||'')).slice(0,2000)}:{})};
});
const passed=suites.filter(x=>x.passed).length;
console.log(JSON.stringify({version:fs.readFileSync(file('VERSION'),'utf8').trim(),revision:fs.readFileSync(file('BUILD_REVISION'),'utf8').trim(),htmlSha256:sha,passed,total:suites.length,suites},null,2));
process.exitCode=passed===suites.length?0:1;
