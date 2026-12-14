'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const site=process.argv[2];const html=fs.readFileSync(path.join(site,'index.html'),'utf8');
const parts=html.split('function strideComplementaryPhase(k)')[1]?.split('function skip(reason)')[0];
assert(parts);
const context={contextRows:[]};
vm.createContext(context);
vm.runInContext('function journalExercises(){return contextRows;} function strideComplementaryPhase(k)'+parts,context,{timeout:1000});
for(const k of ['strideWarm','strideCool'])assert(context.strideComplementaryPhase(k));
for(const k of ['strideMarch','strideSquat','mobilityShoulder','bike','strideVid_1'])assert(!context.strideComplementaryPhase(k));
const event={k:'strideCool',reason:'optional_phase'},full={plan:['strideWarm','strideSquat','strideCool'],skipEvents:[event],logs:[]};
context.contextRows=[{k:'strideSquat',status:'complete'}];
assert(context.strideOptionalWorkVerified(full));assert(context.strideOptionalWorkVerified({...full,skipEvents:[],logs:[event]}));
for(const status of ['partial','skipped','unknown']){
 context.contextRows=[{k:'strideSquat',status}];assert(!context.strideOptionalWorkVerified(full));
}
context.contextRows=[];
assert(!context.strideOptionalWorkVerified(full));
assert(!context.strideOptionalWorkVerified({...full,plan:['strideWarm','strideCool']}));
assert(context.strideOptionalWorkVerified({...full,skipEvents:[]}));
assert.match(html,/function strideSkipComplementaryPhase[\s\S]*?captureInterruptedTimer\(a,'optional_phase',[^)]*\)/);
assert.match(html,/a\.i>=a\.plan\.length&&strideOptionalWorkVerified\(a\)&&!\(a\.skips/);
assert.match(html,/optional_phase:'Phase facultative passée'/);
console.log('Phases complémentaires : 18 contrôles de périmètre, journal et non-régression des exercices principaux.');
