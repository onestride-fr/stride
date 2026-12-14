'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),js=fs.readFileSync(path.resolve(root,'onestride-local-sharing.js'),'utf8');
const range=js.match(/function strideDemoSharedHealthIssue\([\s\S]*?\n\}\nfunction strideDemoSharedCheck\([\s\S]*?\n\}/)?.[0];
assert(range);
let state={level:'normal'},screen=true,underage=false,allowed=true;
const context={d:{coachScreen:'none'},E:{press:['Développé test']},strideOncePlanning:null,strideDemoCheckVideo:null,
 coachScreenAllows:()=>screen,readinessState:()=>state,strideJunior:()=>underage,strideMax:()=>30,
 strideRegisterVideo:()=>{},safeAvailable:()=>allowed};
const check=vm.runInNewContext(range+';strideDemoSharedCheck',context);
const plan={plan:['press'],duration:20,effort:'normal'};
assert.equal(check(plan),'');
screen=false;assert.match(check(plan),/suspend/);screen=true;
state={level:'stop',reasons:['Consigne de santé simulée.']};assert.equal(check(plan),state.reasons[0]);
state={level:'stop'};assert.match(check(plan),/pas de nouvelle séance/);
state={level:'normal'};underage=true;assert.match(check({...plan,effort:'strong'}),/limites de ton profil/);
assert.match(check({...plan,duration:31}),/limites de ton profil/);
allowed=false;assert.match(check(plan),/Développé test/);
assert.deepEqual(context.strideOncePlanning,null);
assert.deepEqual(context.strideDemoCheckVideo,null);
assert.match(js,/function strideDemoPreviewShare[^]*?const error=strideDemoSharedCheck\(spec\)/);
assert.match(js,/function strideDemoStartShare[^]*?error=strideDemoSharedCheck\(spec\)/);
console.log('Coach partage : 7 scénarios santé et matériel, vérification commune au lancement et à l’aperçu.');
