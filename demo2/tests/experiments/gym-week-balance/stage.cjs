'use strict';
// Apply both non-overlapping weekly balance selectors to the same allocator.
const fs=require('node:fs'),path=require('node:path');
const [src,dest]=process.argv.slice(2);
if(!src||!dest||path.resolve(src)===path.resolve(dest)||!path.resolve(dest).includes('/candidate/')) throw Error('Use an isolated candidate path');
const lower=path.join(__dirname,'../salle-lower-complement/stage.cjs');
const glutes=path.join(__dirname,'../salle-glutes-short-r229/stage.cjs');
const work=fs.mkdtempSync(path.join(path.dirname(dest),'.balance-')), lp=path.join(work,'lower'), gp=path.join(work,'glutes');
try{
 for(const [stage,out] of [[lower,lp],[glutes,gp]])require('node:child_process').execFileSync(process.execPath,[stage,src,out]);
 const l=fs.readFileSync(lp,'utf8'),g=fs.readFileSync(gp,'utf8');
 function section(text,from,to){const a=text.indexOf(from),b=text.indexOf(to,a);if(a<0||b<=a||text.indexOf(from,a+from.length)!==-1)throw Error('Missing or ambiguous '+from);return text.slice(a,b);}
 const gluteImpl=section(g,'function strideTwoSessionGluteBalance(','function coachPrescription(');
 const gluteBranch=section(g,'const strideGlutesAlternative=','for(const row of strideGlutesAlternative');
 const loop='for(const row of strideLowerRows){', mark='function coachPrescription(mins,p,now=Date.now(),opts={}){';
 if(l.split(loop).length!==2||l.split(mark).length!==2)throw Error('Mismatched allocator');
 fs.writeFileSync(dest,l.replace(mark,gluteImpl+mark).replace(loop,
  gluteBranch.replace('strideGlutesBase,pool,strideGlutesAllocate','strideLowerRows,pool,allocateStrideLower')+
  'for(const row of strideGlutesAlternative||strideLowerRows){'));
}finally{fs.rmSync(work,{force:true,recursive:true});}
