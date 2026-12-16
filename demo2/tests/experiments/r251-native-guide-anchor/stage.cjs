'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=process.argv[2],h=fs.readFileSync(file,'utf8');
const load=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
 .replace(/^'use strict';\s*/, '').replace(/^const \{createAnchorReceipt\}=require.*\n/m,'').replace(/^module\.exports=.*$/m,'');
const script=[`const {createAnchorReceipt}=(()=>{${load('receipt.cjs')}\nreturn {createAnchorReceipt};})();`,`const {createNativeBridge}=(()=>{${load('native-bridge.cjs')}\nreturn {createNativeBridge};})();`,fs.readFileSync(path.join(__dirname,'hooks.js'),'utf8')].join('\n');
new (require('node:vm').Script)(script);
const mark='bootProfile();syncGyms();';assert.equal(h.split(mark).length,2);
fs.writeFileSync(file,h.replace(mark,()=>"\nif(location.hostname==='127.0.0.1'){(()=>{\n"+script+"\n})();}\n"+mark));
