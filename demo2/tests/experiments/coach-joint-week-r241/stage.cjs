const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [dir]=process.argv.slice(2),file=dir+'/index.html';
let h=fs.readFileSync(file,'utf8');
assert.equal(crypto.createHash('sha256').update(h).digest('hex'),'070f45279f24dc6e174b43fada7764648f7e50f099eede8d9ed8be2ed9709969');
const edit=(a,b)=>{assert.equal(h.split(a).length,2,a);h=h.replace(a,b);};
const old='const allocateStrideLower=order=>strideSeriesBudget(p,order,now,strideLowerOptions);';
edit(old, 'const allocateStrideLower=order=>strideSeriesBudget(p,order,now,{...strideLowerOptions,jointSlotReserve:order.includes(opts.jointSlotReserve?.k)?opts.jointSlotReserve:null});');
const fits='const fits=(row,extra)=>Object.entries(row.credits)';
edit(fits,'const fits=(row,extra)=>(!opts.jointSlotReserve||rows.reduce((n,r)=>n+r.n,0)+extra<=opts.jointSlotReserve.maxSets)&&Object.entries(row.credits)');
const line=' const main=rows.filter(x=>!x.optional);';
edit(line,line+`\n const reserve=opts.jointSlotReserve&&main.find(x=>x.k===opts.jointSlotReserve.k&&x.desired>=2);
 if(reserve&&maxExercises>0){
  for(const x of main){const min=opts.jointSlotReserve.locks[x.k];if(min&&min<=x.desired&&fits(x,min))assign(x,min)}
  if(fits(reserve,2))assign(reserve,2);
 }`);
fs.writeFileSync(file,h);
