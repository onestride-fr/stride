'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8'),
 health=require(path.resolve(root,'stride-coach-safety.js')),functions=['replaceExercise','resumeDeferred'];
const find=n=>s.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[^\\n]*'))?.[0];
const slice=s.slice(s.indexOf('function strideStopForHealthNote'),s.indexOf('/* V0.44.0',s.indexOf('function strideStopForHealthNote')));
assert(slice.includes('function strideInterruptedForHealth'));
const helper=n=>s.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))?.[0];
const replacementSource=['strideKnownUnilateral','strideSeriesMinutes','strideReplacementDose','strideDosePerSide','strideInstallReplacement'].map(helper).join('\n');
const tests=[
 ['Mon épaule me fait mal',true],['jpeux pas plier le genou',true],['J’ai mal au genou',true],
 ['Je ne peux plus plier le genou',true],['Je n’ai pas de douleur, je veux varier',false],
 ['Je n’ai plus mal',false],['J’avais mal au genou il y a plusieurs années',false],
 ['Je préfère varier, c’est trop dur',false],['Courbatures ordinaires',false],
 ['Ma cheville est gonflée depuis hier',true],['Je préfère varier. '+'x'.repeat(220)+'. J’ai mal au genou',true],
 ['Je n’ai pas de douleur. Mais mon épaule me fait mal',true],['Je viens de me faire mal',true],
 ['J’ai mal dormi',false],['J’ai des fourmillements',true],['Le kiné m’a dit d’arrêter le sport',true]
];
for(const [phrase,stop] of tests){
 for(const path of ['replace','skip']){
  const a={plan:['press','row'],logs:[{reps:8,kg:15}],skipEvents:[],deferred:[],skips:[],i:0,s:1,rest:7,cardioTimer:{unused:true},prescription:{press:{sets:3,reps:'8'}}};
  let saved=0,renders=0,alerts=0,choices=0,timer=[];
  const ctx={doseCost:(n,r)=>Math.ceil(1.5+n*.75+n*r/60),d:{active:a},E:{incline:['','', '8']},strideEquivalentFormat:()=>true,isTimed:()=>false,prompt:()=>phrase,alert:()=>alerts++,captureInterruptedTimer:(_,why)=>timer.push(why),equivalents:()=>{choices++;return ['incline']},save:()=>saved++,render:()=>renders++,strideCoachHealth:health.inspect,strideCoachHealthNotice:t=>health.inspect(t).blocked?'Signal à vérifier.':''};
  vm.createContext(ctx);
  // resumeDeferred and skip share one physical source line.
  vm.runInContext(functions.map(find).join('\n')+'\n'+replacementSource+'\n'+slice,ctx);
  vm.runInContext(path==='replace'?'replaceExercise(false)':'skip("abandon")',ctx);
  assert.equal(!!a.partial,stop,phrase+' / '+path);
  assert.deepEqual(a.logs,[{reps:8,kg:15}]);
  assert.equal(saved,1);assert.equal(renders,1);assert.equal(alerts,stop?1:0);
  assert.deepEqual(a.plan,stop?['press','row']:path==='replace'?['incline','row']:['row']);
  if(stop){
   assert.deepEqual(timer,['pain']);assert.equal(choices,0);assert.equal(a.s,1);assert.equal(a.rest,0);assert(!('cardioTimer' in a));
   assert.equal(ctx.d.painExcluded[0],'press');assert.equal(a.skipEvents[0].reason,'pain');assert(a.skipEvents[0].note.length<=200);
  }
  ctx.legacy={skipEvents:[{reason:path==='replace'?'replacement':'abandon',note:phrase}]};
  const json=JSON.stringify(ctx.legacy);
  assert.equal(vm.runInContext('strideInterruptedForHealth(legacy)',ctx),stop,phrase);
  assert.equal(JSON.stringify(ctx.legacy),json);
 }
}
assert.match(s,/function strideCanResume\(h\)\{[^\n]+!strideInterruptedForHealth\(h\)/);
assert.match(s,/function resumeStopped\(\)\{[^\n]+strideInterruptedForHealth\(a\)/);
console.log('Coach mouvement : 16 formulations × 2 actions, deux parcours de reprise liés, notes anciennes inchangées.');
