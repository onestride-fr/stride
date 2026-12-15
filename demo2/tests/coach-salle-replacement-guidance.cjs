'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const h=fs.readFileSync(process.argv[2]||require.resolve('../index.html'),'utf8');
const read=name=>h.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
const context={strideEquivalentFormat:(k,n)=>k==='row'&&n==='lowrow',strideDosePerSide:()=>false,strideKnownUnilateral:()=>false,isTimed:()=>false,E:{lowrow:['','','8–12']},doseCost:(n,r)=>n*3};
const {strideNormalTechniqueCue:cue,strideReplacementDose:replace}=vm.runInNewContext(['strideNormalTechniqueCue','strideSeriesMinutes','strideReplacementDose'].map(read).join('\n')+'\n;({strideNormalTechniqueCue,strideReplacementDose})',context);
const plain={sets:3,reps:'8–12',rest:90,minutes:9};
const call=d=>{const before=JSON.stringify(d),r=replace('row','lowrow',d,1);a.equal(JSON.stringify(d),before);return JSON.parse(JSON.stringify(r));};
const expected={sets:2,reps:'8–12',rest:90,minutes:6};
a.deepEqual(call({...plain,techniqueGuidance:true,intensity:cue('row'),onceKg:37,strideConfirmedVenueVariant:'test-origin'}),expected);
a.deepEqual(call({...plain,techniqueGuidance:true,intensity:cue()}),expected,'c784 generic text on already-saved workouts');
for(const intensity of ['RPE : garde deux répétitions en réserve.','Récupération douce : garde une charge légère.','Garde une charge maîtrisée.']){
 a.deepEqual(call({...plain,techniqueGuidance:true,intensity}),{...expected,intensity});
}
const ordinary={...plain,intensity:cue('row')};
a.deepEqual(call(ordinary),{...expected,intensity:ordinary.intensity},'do not strip unflagged historical text');
for(const role of ['force','technique']){
 const clean=call({...plain,strideForceRole:role,intensity:'Force : séries courtes déjà prescrites.'});
 a.deepEqual(call({...plain,techniqueGuidance:true,strideForceRole:role,intensity:cue('row')}),clean,'the old Force fallback remains identical');
 a(clean.replacementBaseline);
}
a.equal(replace('row','row',{...plain,techniqueGuidance:true,intensity:cue('row')},1),null);
a.equal(replace('row','lowrow',plain,3),null);
console.log('PASS: exercise substitution removes only flagged original cue and flag; original unchanged, RPE/recovery, Force fallback and remaining dose preserved.');
