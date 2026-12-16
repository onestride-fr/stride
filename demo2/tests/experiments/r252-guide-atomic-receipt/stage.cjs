'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=process.argv[2];let h=fs.readFileSync(file,'utf8');
function one(a,b){assert.equal(h.split(a).length,2,a);h=h.replace(a,()=>b)}
const load=name=>fs.readFileSync(path.join(__dirname,name),'utf8')
 .replace(/^'use strict';\s*/, '').replace(/^const \{createAnchorReceipt\}=require.*\n/m,'').replace(/^module\.exports=.*$/m,'');
const script=[`const {createGuideReceiptReader}=(()=>{${load('reader.cjs')}\nreturn {createGuideReceiptReader};})();`,`const {createAnchorReceipt}=(()=>{${load('receipt.cjs')}\nreturn {createAnchorReceipt};})();`,`const {createNativeBridge}=(()=>{${load('native-bridge.cjs')}\nreturn {createNativeBridge};})();`,fs.readFileSync(path.join(__dirname,'hooks.js'),'utf8')].join('\n');
new (require('node:vm').Script)(script);
one(" let feedback={difficulty:document.getElementById('fd').value", " const guideTxn=window.qaGuideTxn?.stageJournal?.()||null;\n let feedback={difficulty:document.getElementById('fd').value");
one("d.history.push(archived);d.active=null;if(a.once?.incomingId)", "const guideReceipt=guideTxn?window.qaGuideTxn.stageProof(guideTxn,archived):null;if(guideReceipt)archived.strideQaGuideEvidenceV1=guideReceipt;\nd.history.push(archived);d.active=null;if(a.once?.incomingId)");
one("return;}save();document.getElementById('feedbackdialog').remove();if(advanced", "return;}if(guideTxn){if(!window.qaGuideTxn.commitNative(guideTxn,archived,guideReceipt))return;}else save();document.getElementById('feedbackdialog').remove();if(advanced");
const mark='bootProfile();syncGyms();';assert.equal(h.split(mark).length,2);
fs.writeFileSync(file,h.replace(mark,()=>"\nif(location.hostname==='127.0.0.1'){(()=>{\n"+script+"\n})();}\n"+mark));
