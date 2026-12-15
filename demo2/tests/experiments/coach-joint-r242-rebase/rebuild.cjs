const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto"),cp=require("node:child_process"),assert=require("node:assert/strict");
const dir=path.resolve(process.argv[2]),qa=path.join(__dirname,"qa"),file=path.join(dir,"index.html");
const digest=f=>crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex");
assert.equal(digest(file),"f2f893a7a21b184adea1484fe9c2ddcb955b3e145309f0036726fdeed47db184","only exact r242");
function stage(stageName,fileName,expected){
 const source=path.join(qa,"coach-joint-"+stageName+"-r241",fileName),raw=fs.readFileSync(source,"utf8");
 if(expected)assert.equal(raw.split(expected).length,2);
 const output=path.join(path.dirname(source),"r242-"+fileName);
 fs.writeFileSync(output,expected?raw.replace(expected,digest(file)):raw);
 cp.execFileSync(process.execPath,[output,dir],{stdio:"inherit"});
}
stage("week","stage.cjs","070f45279f24dc6e174b43fada7764648f7e50f099eede8d9ed8be2ed9709969");
stage("admission","admit.cjs");
stage("ticket","handoff.cjs","53a2a860fd3a078ea0996c1ca1527c78611a59ac3b530ce30694dd6486fe3634");
assert.equal(digest(file),"06f4a675909e1bee4a8585c428d11a151932815d56f7d56c18ccf6c8547a1124");