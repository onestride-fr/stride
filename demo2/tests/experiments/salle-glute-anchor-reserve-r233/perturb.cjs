// Synthetic witness intervention: move one already illustrated movement into
// the specific FIRST Regular B only; execute that changed B normally.
const fs=require('node:fs'),assert=require('node:assert/strict');
const [input,out,mode]=process.argv.slice(2),s=fs.readFileSync(input,'utf8');
const needle='let strideLowerRows=allocateStrideLower(pool);';
assert.equal(s.split(needle).length,2);
fs.writeFileSync(out,s.replace(needle,needle+`
if(p.id==='cycle'&&p.completed===1&&kind==='fullB'&&p.frequency===2&&p.focus==='glutes'&&exercisePresent('abduct')&&safeAvailable('abduct')){
 const rows=allocateStrideLower(pool.map(k=>k==='press'?'abduct':k));
 const raw=rows.find(r=>r.k==='abduct');
 if(raw)strideLowerRows=rows.map(r=>{
 if(r!==raw||!${JSON.stringify(mode==='reserve-next')})return r;
 const target='glutes';
 const planned=rows.filter(x=>x!==raw).reduce((n,x)=>n+x.sets*(muscleCredits(x.k)[target]||0),0);
 const nextAnchors=2*((muscleCredits('hip')[target]||0)+(muscleCredits('leg')[target]||0));
 const left=goalCap(p,target)-(counts[target]||0)-planned-nextAnchors;
 const fitted=Math.min(raw.sets,Math.floor(left/(muscleCredits('abduct')[target]||1)+1e-8));
 return {...r,sets:Math.max(0,fitted),minutes:strideSeriesMinutes(Math.max(0,fitted),r.rest,r.reps)};
 }).filter(r=>r.sets>=2);
}`),{flag:'wx'});
