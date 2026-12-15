const fs=require("node:fs"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const [file,limitArg,mode]=process.argv.slice(2),limit=Number(limitArg);
assert(Number.isInteger(limit)&&limit>=0&&limit<=128);
assert(["baseline","bounded"].includes(mode));
let h=fs.readFileSync(file,"utf8");
assert.equal(crypto.createHash("sha256").update(h).digest("hex"),"3a6aa8cfc5faaaff786bde4e85c7d43813b089dd3db66a35d33fd704ea8fb374");
const edit=(a,b)=>{assert.equal(h.split(a).length,2,a);h=h.replace(a,b);};
if(mode==="bounded"){
 edit("function solve(ctx,mins,slots,ranks){","function fullSolve(ctx,mins,slots,ranks){");
 edit("   if(!chosen.some(Boolean))return;","   if(!chosen.some(Boolean))return;\n   if(score([...ss,...base.results.slice(F)])<=0){work.zeroScoreLeaves++;return;}");
 edit("const c=window.qaCostCurrent;",'const c=window.qaCostCurrent; if(work){if(work.forecasts>=work.limit)throw cutoff;work.forecasts++;}');
 edit(" evaluate.cancel=()=>{ticket=null;};", " const cutoff=Symbol('isolated-joint-bound');\n let work=null;\n function solve(ctx,mins,slots,ranks){\n  if(!work){const current={limit:"+limit+",forecasts:0,zeroScoreLeaves:0,cut:false};work=current;try{return fullSolve(ctx,mins,slots,ranks)}catch(err){if(err!==cutoff)throw err;current.cut=true;return {reason:'work_limit'}}finally{window.qaWork=current;work=null;window.qaCostCurrent=null}}\n  return fullSolve(ctx,mins,slots,ranks);\n }\n evaluate.cancel=()=>{ticket=null;};");
}
const m=" evaluate.cancel=()=>{ticket=null;};";
edit(m," window.qaMatrix={solve,simulate};\n"+m);
fs.writeFileSync(file,h);