const fs=require('node:fs'),assert=require('node:assert/strict');
const file=process.argv[2];let h=fs.readFileSync(file,'utf8');
const m=' evaluate.cancel=()=>{ticket=null;};';assert.equal(h.split(m).length,2);
h=h.replace(m,' window.qaMatrix={solve,simulate};\n'+m);
fs.writeFileSync(file,h);
