'use strict';
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),{test}=require('node:test');
const assert=require('node:assert/strict');
const {forceRoleAdvice}=require('./role-advice.cjs');
const {fixture}=require('./role-advice.test.cjs');
test('Comparaison avec le point de décision de la Démo r221, phases 4/8/12',()=>{
 const raw=fs.readFileSync(process.env.STRIDE_DEMO_HTML||__dirname+'/public/index.html');
 assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),'bd98fd939d5e8b5768fc3d5c019d98ce3535d1f493969367828209628b15b22d');
 const html=raw.toString(),start=html.indexOf('function strideProgressionDecision('),end=html.indexOf('function strideAssistanceCue(',start);
 assert(start>=0&&end>start);
 const context=vm.createContext({isTimed:()=>false,safeAvailable:()=>true,recentPainPatterns:()=>new Set(),movementPatterns:{press:'horizontal'},hardFatigue:()=>false,readinessState:()=>({factor:1})});
 vm.runInContext(html.slice(start,end),context);
 assert.equal(typeof context.strideProgressionDecision,'function');
 for(const weeks of [4,8,12]) for(const role of ['force','technique']){
  const f=fixture(role,weeks-1),old=context.strideProgressionDecision(f.key,f.dose,f.now,f.gym,f.program,[]);
  assert.equal(old.state,'reference');
  assert.equal(forceRoleAdvice(f).state,'reps');
  // Simulated harder last session in the other role prevents advice in either role.
  f.history[3].feedback.fatigue='high';
  assert.equal(forceRoleAdvice(f).state,'recover');
 }
});
