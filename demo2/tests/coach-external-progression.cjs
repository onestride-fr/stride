'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.resolve(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8');
const range=html.match(/function strideExternalLocallyLoaded\([\s\S]*?\n\}/)?.[0];assert(range);
const f=vm.runInNewContext(range+';strideExternalLocallyLoaded');
const now=Date.UTC(2026,11,14,8), e={type:'cycling',effort:'hard',minutes:50,date:now-3600000};
for(const m of ['quads','hamstrings','glutes','calves','adductors'])assert(f([m],now,[e]));
for(const m of ['back','core','chest','shoulders','biceps','triceps'])assert(!f([m],now,[e]));
assert(f(['core'],now,[{...e,type:'ski'}]));
assert(f(['core'],now,[{...e,type:'team'}]));
assert(f(['quads'],now,[{...e,type:'hiking'}]));
assert(!f(['quads'],now,[{...e,type:'general'}]));
assert(!f(['back'],now,[e,{...e,type:'racket',effort:'moderate'}]));
assert(f(['quads'],now,[{...e,minutes:15,date:now-24*3600000}]));
for(const x of [{minutes:14},{minutes:601},{date:now+1},{date:now-24*3600000-1},{effort:'easy'},{effort:'moderate'}]){
 assert(!f(['quads'],now,[{...e,...x}]));
}
assert(!f(['quads'],now,null));
assert.match(html,/holdForSport\?\{state:'hold_external'\}[^\n]+state:'reps'/);
assert.match(html,/strideHasModernCoachRules\(d.active.coachRevision,102\)\?externalSportEvents/);
console.log('Coach progression après sport : 26 garde-fous sur groupe sollicité, effort déclaré et compatibilité.');
