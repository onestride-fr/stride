const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const file=path.join(process.argv[2],'index.html'),s=fs.readFileSync(file,'utf8');
const oracle=fs.readFileSync(path.join(__dirname,process.argv[3]||'oracle.js'),'utf8').split('const diag=')[0];
// Diagnostic entry only. No wrapper around normal Coach or start: the trajectory compares
// a read-only alternative to the exact ordinary native start with a genuine journal.
const needle='bootProfile();syncGyms();';
assert.equal(s.split(needle).length,2);
fs.writeFileSync(file,s.replace(needle,`window.qaWeekCompare=(mins,slots)=>{
 const diag={formats:0,attempts:0,reservations:0,directGain:0,rejectSlot:0,rejectTail:0,validWeekly:0},misses=[];
 ${oracle}
 const result=solve(d,mins,slots,['row','lowrow','lat','press','incline','hip','leg','ham']);
 const pack=ss=>ss?.map(s=>({plan:s.plan,details:s.details,sets:dose(s),mins:mins-s.remaining}));
 return {reason:result.reason||null,stock:pack(result.base)||null,candidate:pack(result.win?.all)||null,chosen:result.win?.chosen||null,diagnostic:diag};
};\n`+needle));
