'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const s=fs.readFileSync(path.resolve(root,'index.html'),'utf8'),code=s.match(/const strideEquivalentTimedFamily=[\s\S]*?(?=function equivalents)/)?.[0];
assert(code);
const timed=new Set(['bike','cardio','ergellip','walkmill','strideMarch','ergrow','ergski','ergair','strideCorePlay','strideCircuit','strideWarm','strideCool','mobilityShoulder','strideVid_abc']);
const ctx={isTimed:k=>timed.has(k),strideTimedSeries:k=>['plank','sideplank'].includes(k),movementPatterns:{press:'pushH',dbpress:'pushH',dead:'core',plank:'core',sideplank:'core',row:'pullH'}};
vm.createContext(ctx);vm.runInContext(code,ctx);
const cases=[
 ['bike','ergellip',true],['cardio','bike',true],['walkmill','strideMarch',true],['walkmill','bike',false],
 ['bike','ergrow',false],['bike','ergski',false],['bike','ergair',false],['strideCorePlay','strideWarm',false],
 ['strideCorePlay','strideCircuit',false],['strideWarm','strideCool',false],['mobilityShoulder','strideWarm',false],['strideVid_abc','bike',false],
 ['plank','dead',false],['plank','sideplank',false],['press','dbpress',true],['press','row',false],['__proto__','abc',false]
];
for(const [a,b,expect] of cases){
 ctx.from=a;ctx.to=b;
 assert.equal(vm.runInContext('strideEquivalentFormat(from,to)',ctx),expect,a+' → '+b);
 assert.equal(vm.runInContext('strideEquivalentFormat(to,from)',ctx),expect,b+' → '+a);
}
assert.match(s,/function equivalents[\s\S]*?safeAvailable\(x\)&&strideEquivalentFormat\(k,x\)/);
assert.match(s,/function replaceExercise[^\n]+if\(!next&&!absent&&!unknown\)/);
console.log('Coach remplacement : 17 paires vérifiées dans les deux sens, filtre unique de format et de sécurité.');
