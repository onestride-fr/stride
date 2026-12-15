const fs=require('fs'),assert=require('assert/strict'),file=process.argv[2];
let h=fs.readFileSync(file,'utf8');
const replace=(a,b)=>{assert.equal(h.split(a).length,2,a);h=h.replace(a,b);};
replace('const allocateStrideLower=order=>strideSeriesBudget(p,order,now,{...strideLowerOptions,jointSlotReserve:order.includes(opts.jointSlotReserve?.k)?opts.jointSlotReserve:null});',
'const allocateStrideLower=order=>{ const packet=opts.jointGlutePacket; if(!packet)return strideSeriesBudget(p,order,now,{...strideLowerOptions,jointSlotReserve:order.includes(opts.jointSlotReserve?.k)?opts.jointSlotReserve:null}); const rows=packet.ids.filter(k=>!isTimed(k)&&safeAvailable(k)&&exercisePresent(k)); if(rows.length!==packet.ids.length)return []; return strideSeriesBudget(p,rows,now,{...strideLowerOptions,jointGlutePacket:packet}); };');
replace('const fits=(row,extra)=>(!opts.jointSlotReserve||rows.reduce((n,r)=>n+r.n,0)+extra<=opts.jointSlotReserve.maxSets)&&Object.entries(row.credits)',
'const fits=(row,extra)=>(!opts.jointSlotReserve||rows.reduce((n,r)=>n+r.n,0)+extra<=opts.jointSlotReserve.maxSets)&&(!opts.jointGlutePacket||row.n+extra<=opts.jointGlutePacket.doses[row.k])&&Object.entries(row.credits)');
replace(' const main=rows.filter(x=>!x.optional);',' const main=rows.filter(x=>!x.optional);\n if(opts.jointGlutePacket){for(const x of main){const n=opts.jointGlutePacket.doses[x.k];if(n&&n<=x.desired&&fits(x,n))assign(x,n);}}');
replace('window.qaGlute={simulate,calc,advance:virtualAdvance,chronology:realizedWeekMatches};','window.qaGlute={simulate,calc,advance:virtualAdvance,chronology:realizedWeekMatches,packet(ctx,mins,at,packet){const before=d;try{d=ctx;return coachPrescription(mins,ctx.program,at,{jointGlutePacket:packet});}finally{d=before;}}};');
fs.writeFileSync(file,h);