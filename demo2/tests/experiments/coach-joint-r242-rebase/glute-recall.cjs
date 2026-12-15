const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto"),file=process.argv[2],only=process.argv[3];
assert(["stock","trial"].includes(only));
let h=fs.readFileSync(file,"utf8");
assert.equal(crypto.createHash("sha256").update(h).digest("hex"),"3a6aa8cfc5faaaff786bde4e85c7d43813b089dd3db66a35d33fd704ea8fb374");
const replace=(a,b)=>{assert.equal(h.split(a).length,2,a);h=h.replace(a,b);};
replace('window.strideWeekQaOptIn!==true||kind==="ordinary"','true||kind==="ordinary"');
const b=' evaluate.cancel=()=>{ticket=null;};';
replace(b,' window.qaGlute={simulate,calc,advance:virtualAdvance,chronology:realizedWeekMatches};\n'+b);
if(only==="trial"){
 const a='const allocateStrideLower=order=>strideSeriesBudget(p,order,now,{...strideLowerOptions,jointSlotReserve:order.includes(opts.jointSlotReserve?.k)?opts.jointSlotReserve:null});';
 replace(a,'const allocateStrideLower=order=>{const r=opts.jointSlotReserve,k=r?.k;const extra=r?.gluteRecall&&p.focus==="glutes"&&(p.secondary||[]).includes("upper")&&["press","row","lat","lowrow"].includes(k)&&exercisePresent(k)&&safeAvailable(k)&&!isTimed(k);const expanded=extra&&!order.includes(k)?[...order,k]:order;return strideSeriesBudget(p,expanded,now,{...strideLowerOptions,jointSlotReserve:expanded.includes(k)?r:null});};');
}
fs.writeFileSync(file,h);