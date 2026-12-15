'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const range=html.match(/function strideSessionMuscleStory\([\s\S]*?\n\}/)?.[0];
assert(range);
const map={press:{chest:1,shoulders:.5,triceps:.5},pec:{chest:1},shoulder:{shoulders:1,triceps:.5},tri:{triceps:1},
 leg:{quads:1,glutes:.5},ham:{hamstrings:1},lat:{back:1,biceps:.5},bike:{quads:1}};
const story=vm.runInNewContext(range+';strideSessionMuscleStory',{
 isTimed:k=>k==='bike',muscleFor:k=>Object.keys(map[k]||{})[0],muscleCredits:k=>map[k]||{}
});
const tests=[
 [['press'],['chest','shoulders','triceps'],['pectoraux'],['épaules','triceps'],[]],
 [['pec'],['chest','shoulders','triceps'],['pectoraux'],[],['épaules','triceps']],
 [['shoulder','press','tri'],['chest','shoulders','triceps'],['pectoraux','épaules','triceps'],[],[]],
 [['bike','leg'],['quads','hamstrings','glutes','calves'],['quadriceps'],['fessiers'],['arrière des cuisses','mollets']],
 [['bike'],['quads','hamstrings','glutes','calves'],[],[],['quadriceps','arrière des cuisses','fessiers','mollets']],
 [['leg','ham'],['quads','hamstrings','glutes','calves'],['quadriceps'],['fessiers'],['arrière des cuisses','mollets'],['ham']],
 [['lat','shoulder'],['back','biceps'],['dos','épaules'],['biceps'],[]],
 [['invalid','lat'],['back','biceps'],['dos'],['biceps'],[]]
];
for(const [plan,expected,direct,support,notPlanned,zero=[]] of tests){
 const result=story({plan,details:Object.fromEntries(plan.map(k=>[k,{sets:zero.includes(k)?0:2}]))},expected);
 assert.deepEqual(JSON.parse(JSON.stringify(result)),{direct,support,notPlanned});
}
assert.match(html,/const story=strideSessionMuscleStory\(spec,expected\)/);
console.log('Coach explication : 8 plans synthétiques, couverture directe, indirecte et absente.');
